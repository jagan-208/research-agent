import os
import json
import asyncio
import operator
import sys
import logging

# Configure professional logger for agent outputs
logging.basicConfig(
    filename='agent_output.txt',
    level=logging.INFO,
    format='%(asctime)s | %(levelname)s | %(message)s',
    datefmt='%Y-%m-%d %H:%M:%S'
)
logger = logging.getLogger("AgentActivityLogger")

# Fix for Playwright NotImplementedError on Windows with AsyncWebCrawler
if sys.platform.startswith("win"):
    asyncio.set_event_loop_policy(asyncio.WindowsProactorEventLoopPolicy())

from typing import TypedDict, Annotated, List, Optional

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from pydantic import BaseModel, Field

# LangGraph & Logic Imports
from langgraph.graph import StateGraph, START, END
from ddgs import DDGS
from crawl4ai import AsyncWebCrawler
import feedparser

# Local model import
from modelv3 import llm_hit

# --- 1. SCHEMAS & STATE ---

class AgentState(TypedDict):
    user_query: str
    company_name: str
    screener_search_term: str
    urls_to_scrape: Annotated[List[str], operator.add] 
    scraped_content: str
    final_report: str

class QueryRequest(BaseModel):
    query: str
    is_follow_up: bool = False
    previous_report: Optional[str] = None
    scraped_content: Optional[str] = None
    company: Optional[str] = None

class QueryResponse(BaseModel):
    company: str
    report: str
    sources: List[str]
    scraped_content: Optional[str] = None

# --- 2. NODE DEFINITIONS ---

async def extractor_node(state: AgentState):
    query = state["user_query"]
    prompt = f"""Extract the company from this query: {query}
    company_name: The exact name or ticker of the company mentioned.
    screener_search_term : The company name followed by 'site:screener.in'
    Provide the output as a json. Remove ```json from the output.
    """
    result = llm_hit(prompt)
    data = json.loads(result)
    
    logger.info(f"[Extractor Agent] Task Completed. Extracted Company: '{data['company_name']}', Search Term: '{data['screener_search_term']}'")
    
    return {
        "company_name": data['company_name'],
        "screener_search_term": data['screener_search_term']
    }

async def screener_node(state: AgentState):
    search_term = state["screener_search_term"]
    try:
        results = DDGS().text(search_term, max_results=1)
        url = results[0]['href'] if results else None
        
        logger.info(f"[Screener Agent] Task Completed. URL found: {url}")
        
        return {"urls_to_scrape": [url] if url else []}
    except Exception as e:
        logger.error(f"[Screener Agent] Task Failed. Error: {str(e)}")
        return {"urls_to_scrape": []}

async def rss_node(state: AgentState):
    company = state["company_name"].lower()
    rss_feeds = [
        "https://economictimes.indiatimes.com/markets/rssfeeds/2146842.cms",
        "https://www.livemint.com/rss/markets",
        "https://www.livemint.com/rss/companies"
    ]
    found_urls = []
    for feed in rss_feeds:
        parsed = feedparser.parse(feed)
        for entry in parsed.entries:
            if company in entry.title.lower() or company in entry.summary.lower():
                found_urls.append(entry.link)
                break 
    
    logger.info(f"[RSS Agent] Task Completed. Found {len(found_urls)} relevant RSS feed URLs: {found_urls}")
    return {"urls_to_scrape": found_urls}

async def scraper_node(state: AgentState):
    urls = [url for url in state["urls_to_scrape"] if url]
    if not urls:
        return {"scraped_content": "No data sources found."}

    def sync_crawl(urls_to_crawl):
        import asyncio
        from crawl4ai import AsyncWebCrawler
        
        # Create a new event loop for this thread (which will be ProactorEventLoop on Windows)
        loop = asyncio.new_event_loop()
        asyncio.set_event_loop(loop)
        
        async def run_crawls():
            combined = ""
            async with AsyncWebCrawler(verbose=False) as crawler:
                tasks = [crawler.arun(url=url) for url in urls_to_crawl]
                results = await asyncio.gather(*tasks)
                for i, result in enumerate(results):
                    if result.success:
                        combined += f"\n\n### Source: {urls_to_crawl[i]}\n{result.markdown[:5000]}...\n" 
            return combined

        return loop.run_until_complete(run_crawls())

    combined_content = await asyncio.to_thread(sync_crawl, urls)
    
    logger.info(f"[Scraper Agent] Task Completed. Successfully scraped {len(urls)} URLs. Content length: {len(combined_content)} characters.")
    return {"scraped_content": combined_content}

async def synthesizer_node(state: AgentState):
    prompt = f"""
    You are an expert financial analyst. Answer the user's query based ONLY on the provided scraped data.
    User Query: {state['user_query']}
    --- DATA SOURCES ---
    {state['scraped_content']}
    Format your response clearly with HTML tags (h2, p, ul, li, strong). 
    Do not use markdown formatting or markdown code blocks like ```html. Output pure HTML only.
    If data is missing, say so.
    
    CRITICAL INSTRUCTION: If the user's query is asking about news, you MUST provide a deep, long, and comprehensive explanation of the news events. Furthermore, you must explicitly include a section titled "Important Points to Remember" highlighting the key takeaways.
    """
    response = llm_hit(prompt)
    
    # Strip potential markdown code blocks returned by the LLM
    clean_response = response.replace("```html", "").replace("```", "").strip()
    
    logger.info(f"[Synthesizer Agent] Task Completed. Final report generated successfully. Report length: {len(clean_response)} characters.")
    return {"final_report": clean_response}

# --- 3. GRAPH CONSTRUCTION ---

workflow = StateGraph(AgentState)
workflow.add_node("extractor", extractor_node)
workflow.add_node("screener_search", screener_node)
workflow.add_node("rss_search", rss_node)
workflow.add_node("scraper", scraper_node)
workflow.add_node("synthesizer", synthesizer_node)

workflow.add_edge(START, "extractor")
workflow.add_edge("extractor", "screener_search")
workflow.add_edge("extractor", "rss_search")
workflow.add_edge("screener_search", "scraper")
workflow.add_edge("rss_search", "scraper")
workflow.add_edge("scraper", "synthesizer")
workflow.add_edge("synthesizer", END)

research_agent = workflow.compile()

# --- 4. FASTAPI APP ---

app = FastAPI(title="AI Equity Research Terminal API")

# Enable CORS for frontend development
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- 5. STATIC FILES & FRONTEND SERVING ---

# Define the path to the frontend build directory
# Current file is in research_agent/backend/main.py
# Frontend dist is in research_agent/frontend/dist
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
FRONTEND_DIR = os.path.join(os.path.dirname(BASE_DIR), "frontend", "dist")

if os.path.exists(FRONTEND_DIR):
    app.mount("/assets", StaticFiles(directory=os.path.join(FRONTEND_DIR, "assets")), name="assets")

    @app.get("/{full_path:path}")
    async def serve_frontend(full_path: str):
        # Serve index.html for any route that doesn't match an API endpoint
        # This allows React Router to handle client-side routing
        file_path = os.path.join(FRONTEND_DIR, full_path)
        if full_path != "" and os.path.exists(file_path):
            return FileResponse(file_path)
        return FileResponse(os.path.join(FRONTEND_DIR, "index.html"))
else:
    print(f"Warning: Frontend directory not found at {FRONTEND_DIR}. Static files will not be served.")

@app.get("/health")
async def health_check():
    return {"status": "ok"}

@app.post("/research", response_model=QueryResponse)
async def run_research(request: QueryRequest):
    try:
        if request.is_follow_up:
            # Bypass the graph, just hit synthesizer directly
            prompt = f"""
            You are an expert financial analyst. Answer the user's follow-up query based on the previously scraped data and previous report.
            
            Previous Report Summary: {request.previous_report}
            
            User's Follow-up Query: {request.query}
            
            --- DATA SOURCES ---
            {request.scraped_content}
            
            Format your response clearly with HTML tags (h2, p, ul, li, strong). 
            Do not use markdown formatting or markdown code blocks like ```html. Output pure HTML only.
            
            CRITICAL INSTRUCTION: If the user's query is asking about news, you MUST provide a deep, long, and comprehensive explanation of the news events. Furthermore, you must explicitly include a section titled "Important Points to Remember" highlighting the key takeaways.
            """
            response = llm_hit(prompt)
            clean_response = response.replace("```html", "").replace("```", "").strip()
            
            logger.info(f"[Follow-up Agent] Task Completed. Follow-up response generated successfully. Response length: {len(clean_response)} characters.")
            
            return QueryResponse(
                company=request.company or "Unknown",
                report=clean_response,
                sources=[], # Will be merged on frontend
                scraped_content=request.scraped_content
            )
        else:
            # Run the LangGraph workflow
            initial_state = {"user_query": request.query, "urls_to_scrape": []}
            final_state = await research_agent.ainvoke(initial_state)
            
            return QueryResponse(
                company=final_state.get("company_name", "Unknown"),
                report=final_state.get("final_report", "No report generated."),
                sources=list(set(filter(None, final_state.get("urls_to_scrape", [])))),
                scraped_content=final_state.get("scraped_content", "")
            )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
