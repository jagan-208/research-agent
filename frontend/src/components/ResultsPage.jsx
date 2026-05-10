import React, { useState, useRef, useEffect } from 'react';
import ProcessingPage from './ProcessingPage';

export default function ResultsPage({ history, isProcessing, isFollowUp, onAnalyze }) {
  const [inputValue, setInputValue] = useState('');
  const messagesEndRef = useRef(null);
  
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [history, isProcessing]);

  if (!history || history.length === 0) return null;

  return (
    <div className="flex flex-col h-full">
      {/* Scrollable Message History */}
      <div className="flex-1 overflow-y-auto p-md md:p-lg flex flex-col gap-xl custom-scrollbar">
        {history.map((msg, idx) => {
          if (msg.role === 'user') {
            return (
              <div key={idx} className="flex justify-end w-full">
                <div className="bg-primary/20 text-on-surface border border-primary/30 rounded-2xl rounded-tr-sm px-lg py-md max-w-2xl font-body-main text-body-main">
                  {msg.content}
                </div>
              </div>
            );
          }

          if (msg.role === 'assistant') {
            const { report, sources } = msg;
            return (
              <div key={idx} className="flex justify-start w-full">
                <div className="bg-surface-container text-on-surface border border-outline-variant rounded-2xl rounded-tl-sm px-lg py-md max-w-4xl flex flex-col gap-sm relative overflow-hidden">
                  <div className="flex items-center gap-sm mb-xs">
                    <span className="material-symbols-outlined text-primary text-[20px]">auto_awesome</span>
                    <span className="font-label-caps text-label-caps text-on-surface-variant">AI Financial Analyst</span>
                  </div>
                  
                  {/* The Report Content */}
                  <div 
                    className="prose prose-invert max-w-none font-body-main text-body-main text-on-surface"
                    dangerouslySetInnerHTML={{ __html: report }}
                  />

                  {/* Sources Chips */}
                  {sources && sources.length > 0 && (
                    <div className="mt-md pt-sm border-t border-outline-variant/50">
                      <p className="font-label-caps text-[10px] text-on-surface-variant mb-xs">SOURCES</p>
                      <div className="flex flex-wrap gap-xs">
                        {sources.map((source, index) => {
                          let sourceName = "Web Source";
                          if (source.includes("screener.in")) sourceName = "Screener.in";
                          else if (source.includes("economictimes")) sourceName = "Economic Times";
                          else if (source.includes("livemint")) sourceName = "LiveMint";
                          else if (source.includes("bseindia")) sourceName = "BSE India";

                          return (
                            <a 
                              key={index} 
                              href={source} 
                              target="_blank" 
                              rel="noopener noreferrer"
                              className="bg-surface-container-highest hover:bg-surface-container-high transition-colors text-on-surface-variant px-sm py-[2px] rounded-full font-body-mono text-[11px] border border-outline-variant flex items-center gap-xs"
                            >
                              <span className="material-symbols-outlined text-[12px]">link</span>
                              {sourceName}
                            </a>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          }
          return null;
        })}
        
        {isProcessing && !isFollowUp && (
          <div className="w-full flex justify-center py-lg scale-90 origin-top">
            <ProcessingPage query="" isFollowUp={false} />
          </div>
        )}

        {isProcessing && isFollowUp && (
          <div className="flex justify-start w-full">
            <div className="bg-surface-container text-on-surface border border-outline-variant rounded-2xl rounded-tl-sm px-lg py-md flex items-center gap-sm">
              <span className="material-symbols-outlined text-primary text-[20px] animate-spin">progress_activity</span>
              <span className="font-body-main text-body-main text-on-surface-variant">Thinking...</span>
            </div>
          </div>
        )}
        
        <div ref={messagesEndRef} />
      </div>

      {/* Pinned Bottom Chat Bar */}
      <div className="shrink-0 p-md md:p-lg bg-surface-dim border-t border-outline-variant/30 w-full">
        <form 
          onSubmit={(e) => {
            e.preventDefault();
            if (inputValue.trim()) {
              onAnalyze(inputValue, true);
              setInputValue('');
            }
          }}
          className="w-full max-w-5xl mx-auto panel rounded-xl flex items-center p-container-padding gap-sm search-glow transition-all duration-300 shrink-0 relative overflow-hidden group border border-primary/30"
        >
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-primary-container/10 to-transparent opacity-0 group-focus-within:opacity-100 pointer-events-none transition-opacity"></div>
          <span className="material-symbols-outlined text-primary-container ml-sm z-10 text-[24px]">search</span>
          <input 
            autoComplete="off" 
            className="w-full bg-transparent border-none text-on-surface font-body-mono text-body-mono focus:ring-0 placeholder:text-on-surface-variant/50 placeholder:font-body-main z-10 py-sm focus:outline-none" 
            placeholder="Ask a follow-up question or analyze another company..." 
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            disabled={isProcessing}
          />
          <button 
            type="submit"
            className="bg-primary-container/10 hover:bg-primary-container/20 text-primary-container px-md py-sm rounded-lg font-label-caps text-label-caps transition-colors border border-primary-container/20 z-10 flex items-center gap-xs disabled:opacity-50"
            disabled={!inputValue.trim() || isProcessing}
          >
            <span className="material-symbols-outlined text-[16px]">send</span>
          </button>
        </form>
      </div>
    </div>
  );
}
