import os
import json
import asyncio
import operator
import sys
import logging
import re

# Fix Windows encoding — prevents 'charmap' codec errors from Unicode in scraped content
if sys.platform == 'win32':
    sys.stdout.reconfigure(encoding='utf-8', errors='replace')
    sys.stderr.reconfigure(encoding='utf-8', errors='replace')

# Configure professional logger for agent outputs
logging.basicConfig(
    filename='agent_output.txt',
    level=logging.INFO,
    format='%(asctime)s | %(levelname)s | %(message)s',
    datefmt='%Y-%m-%d %H:%M:%S'
)
logger = logging.getLogger("AgentActivityLogger")

# Note: Removed WindowsProactorEventLoopPolicy override as it conflicts with uvicorn.
# Crawl4ai/Playwright handles its own subprocess management internally.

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
import requests
from bs4 import BeautifulSoup

# Local model import
from modelv3 import llm_hit
from auth import signup_user, login_user

def extract_json(text):
    """Helper to extract JSON from potential LLM chatter/markdown."""
    try:
        # Try parsing directly first
        return json.loads(text)
    except json.JSONDecodeError:
        # Try finding JSON within markdown blocks or text
        match = re.search(r'(\{.*\})', text, re.DOTALL)
        if match:
            try:
                return json.loads(match.group(1))
            except json.JSONDecodeError:
                pass
    return None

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
    try:
        result = llm_hit(prompt)
        data = extract_json(result)

        if not data:
            logger.error(f"[Extractor Agent] Failed to parse JSON from LLM output: {result}")
            return {
                "company_name": "Unknown",
                "screener_search_term": f"{query} site:screener.in"
            }

        logger.info(f"[Extractor Agent] Task Completed. Extracted Company: '{data.get('company_name', 'Unknown')}', Search Term: '{data.get('screener_search_term', 'Unknown')}'")

        return {
            "company_name": data.get('company_name', 'Unknown'),
            "screener_search_term": data.get('screener_search_term', 'Unknown')
        }
    except Exception as e:
        logger.error(f"[Extractor Agent] Unexpected error: {str(e)}")
        return {
            "company_name": "Unknown",
            "screener_search_term": f"{query} site:screener.in"
        }

async def screener_node(state: AgentState):
    search_term = state["screener_search_term"]
    company = state["company_name"]

    def _is_valid_screener_url(url):
        """Check if a URL is a valid screener.in company page."""
        return url and "screener.in/company/" in url

    def _try_direct_screener_search(company_name):
        """Fallback: search screener.in directly for the company."""
        try:
            search_url = f"https://www.screener.in/api/company/search/?q={requests.utils.quote(company_name)}"
            resp = requests.get(search_url, timeout=10, headers={"User-Agent": "Mozilla/5.0"})
            if resp.status_code == 200:
                data = resp.json()
                if data and len(data) > 0:
                    # API returns list of dicts with 'url' key
                    first = data[0]
                    slug = first.get("url", "")
                    if slug:
                        return f"https://www.screener.in{slug}"
        except Exception as e:
            logger.warning(f"[Screener Agent] Direct screener.in search failed: {str(e)}")
        return None

    try:
        # Step 1: Try DuckDuckGo search
        results = DDGS().text(search_term, max_results=5)
        url = None
        for r in results:
            if _is_valid_screener_url(r.get('href', '')):
                url = r['href']
                break

        # Step 2: Fallback to direct screener.in API search if DDG didn't return a valid URL
        if not url:
            logger.warning(f"[Screener Agent] No valid screener.in URL found via search. Trying direct screener.in API lookup for '{company}'...")
            url = _try_direct_screener_search(company)

        if url:
            logger.info(f"[Screener Agent] Task Completed. Valid URL found: {url}")
        else:
            logger.warning(f"[Screener Agent] Task Completed. No screener.in URL found for '{company}'.")

        return {"urls_to_scrape": [url] if url else []}
    except Exception as e:
        logger.error(f"[Screener Agent] Task Failed. Error: {str(e)}")
        return {"urls_to_scrape": []}

async def rss_node(state: AgentState):
    company = state["company_name"].lower()
    # Create a list of keywords from the company name for flexible matching
    # e.g., "Jio Finance" -> ["jio", "finance"] so it can match "Jio Financial Services"
    company_keywords = [word for word in company.split() if len(word) > 2]

    rss_feeds = [
        "https://economictimes.indiatimes.com/markets/rssfeeds/2146842.cms",
        "https://www.livemint.com/rss/markets",
        "https://www.livemint.com/rss/companies",
    ]
    found_urls = []
    for feed in rss_feeds:
        try:
            # Use asyncio.to_thread for blocking requests
            def fetch_and_parse(url):
                response = requests.get(url, timeout=10)
                response.raise_for_status()
                soup = BeautifulSoup(response.content, "xml")
                items = soup.find_all("item")
                local_urls = []
                for item in items:
                    title = item.title.text.lower() if item.title else ""
                    description = item.description.text.lower() if item.description else ""
                    link = item.link.text if item.link else ""
                    text_to_search = title + " " + description
                    # Match if the full company name appears, OR if ALL keywords appear
                    if company in text_to_search or (company_keywords and all(kw in text_to_search for kw in company_keywords)):
                        local_urls.append(link)
                return local_urls

            urls = await asyncio.to_thread(fetch_and_parse, feed)
            found_urls.extend(urls)
        except Exception as e:
            logger.error(f"[RSS Agent] Error parsing feed {feed}: {str(e)}")

    logger.info(f"[RSS Agent] Task Completed. Found {len(found_urls)} relevant RSS feed URLs: {found_urls}")
    return {"urls_to_scrape": found_urls}

def _sanitize_text(text):
    """Remove or replace Unicode characters that cause Windows encoding errors."""
    # Encode to ASCII with 'replace' to strip problematic chars, then decode back
    return text.encode('utf-8', errors='replace').decode('utf-8', errors='replace')

async def scraper_node(state: AgentState):
    urls = [url for url in state["urls_to_scrape"] if url]
    if not urls:
        return {"scraped_content": "No data sources found."}

    combined = ""
    scraped_count = 0
    try:
        async with AsyncWebCrawler(verbose=False) as crawler:
            for url in urls:
                try:
                    result = await crawler.arun(url=url)
                    if result.success:
                        # Screener.in pages are long — peer comparison, financials etc.
                        # are deep in the page, so we need more content from them.
                        char_limit = 15000 if "screener.in" in url else 5000
                        content = _sanitize_text(result.markdown[:char_limit])
                        combined += f"\n\n### Source: {url}\n{content}\n"
                        scraped_count += 1
                    else:
                        logger.warning(f"[Scraper Agent] Crawl failed for {url}")
                except Exception as e:
                    logger.error(f"[Scraper Agent] Error crawling {url}: {str(e)}")
                    continue

    except Exception as e:
        logger.error(f"[Scraper Agent] Critical error during scraping: {str(e)}")
        # Return whatever we scraped so far instead of losing everything
        if combined:
            logger.info(f"[Scraper Agent] Returning {scraped_count} partially scraped URLs despite error.")
            return {"scraped_content": combined}
        return {"scraped_content": f"Error during scraping: {str(e)}"}

    logger.info(f"[Scraper Agent] Task Completed. Successfully scraped {scraped_count}/{len(urls)} URLs. Content length: {len(combined)} characters.")
    return {"scraped_content": combined if combined else "No content could be extracted from the found URLs."}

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
    try:
        response = llm_hit(prompt)
        # Strip potential markdown code blocks returned by the LLM
        clean_response = response.replace("```html", "").replace("```", "").strip()

        logger.info(f"[Synthesizer Agent] Task Completed. Final report generated successfully. Report length: {len(clean_response)} characters.")
        return {"final_report": clean_response}
    except Exception as e:
        logger.error(f"[Synthesizer Agent] Unexpected error: {str(e)}")
        return {"final_report": f"An error occurred while synthesizing the report: {str(e)}"}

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

# --- 5. API ENDPOINTS (must be registered BEFORE catch-all frontend route) ---

@app.get("/health")
async def health_check():
    return {"status": "ok"}

# --- AUTH ENDPOINTS ---

class SignupRequest(BaseModel):
    username: str
    email: str
    password: str

class LoginRequest(BaseModel):
    identifier: str  # username or email
    password: str

@app.post("/auth/signup")
async def signup(request: SignupRequest):
    result = signup_user(request.username, request.email, request.password)
    if not result["success"]:
        raise HTTPException(status_code=400, detail=result["message"])
    return {"message": "Account created successfully."}

@app.post("/auth/login")
async def login(request: LoginRequest):
    result = login_user(request.identifier, request.password)
    if not result["success"]:
        raise HTTPException(status_code=401, detail=result["message"])
    return {"message": "Login successful.", "username": result["username"]}

@app.get("/auth/users")
async def get_all_users():
    from auth import _get_connection
    conn = _get_connection()
    try:
        rows = conn.execute(
            "SELECT id, username, email, created_at FROM users ORDER BY created_at DESC"
        ).fetchall()
        users = [dict(row) for row in rows]
        return {"users": users, "count": len(users)}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        conn.close()

@app.delete("/auth/users")
async def delete_all_users():
    """Delete all users from the database."""
    from auth import _get_connection
    conn = _get_connection()
    try:
        conn.execute("DELETE FROM users")
        conn.commit()
        return {"message": "All users deleted successfully."}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        conn.close()

@app.delete("/auth/users/{user_id}")
async def delete_user(user_id: int):
    """Delete a specific user by ID."""
    from auth import _get_connection
    conn = _get_connection()
    try:
        result = conn.execute("DELETE FROM users WHERE id = ?", (user_id,))
        conn.commit()
        if result.rowcount == 0:
            raise HTTPException(status_code=404, detail="User not found.")
        return {"message": f"User {user_id} deleted successfully."}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        conn.close()

# --- RESEARCH ENDPOINT ---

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
            try:
                response = llm_hit(prompt)
            except Exception as e:
                logger.error(f"[Follow-up Agent] LLM call failed: {str(e)}")
                return QueryResponse(
                    company=request.company or "Unknown",
                    report="<p><strong>⚠️ The AI model is currently rate-limited.</strong> Please wait a moment and try your follow-up question again.</p>",
                    sources=[],
                    scraped_content=request.scraped_content
                )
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

# --- 6. STATIC FILES & FRONTEND SERVING (catch-all MUST be last) ---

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

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="127.0.0.1", port=8000, ws="none", http="h11")

