import React from 'react';

export default function ProcessingPage({ query, isFollowUp }) {
  const sessionId = "AGT-" + Math.floor(Math.random() * 9000 + 1000) + "-RX";

  return (
    <div className="w-full h-full flex flex-col items-center py-xl px-lg">
      {/* Header */}
      <div className="mb-xl text-center">
        <h1 className="font-headline-sm text-headline-sm text-on-surface mb-xs">Agentic Pipeline Execution</h1>
        <p className="font-body-mono text-body-mono text-on-surface-variant">Session ID: {sessionId}</p>
        <p className="font-body-main text-body-main text-primary mt-sm italic">"{query}"</p>
      </div>

      {/* LangGraph Workflow Container */}
      <div className="relative w-full max-w-4xl flex flex-col items-center mt-lg">
        {/* Central Vertical Spine */}
        <div className="workflow-line-v top-0 bottom-0 left-1/2 -ml-[0.5px]"></div>
        
        {isFollowUp ? (
          <>
            {/* Step 1: Context Awareness */}
            <div className="relative z-10 bg-surface-container border border-primary/50 shadow-[0_0_12px_rgba(52,211,153,0.1)] rounded-lg p-container-padding flex items-center gap-md w-80 mb-xl">
              <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[14px] text-primary">check</span>
              </div>
              <span className="font-body-mono text-body-mono text-primary">Loaded context & data...</span>
            </div>

            {/* Step 2: Synthesizing Follow-up */}
            <div className="relative z-10 bg-surface-container border border-outline-variant rounded-lg p-container-padding flex flex-col gap-sm w-80 pulse-border">
              <div className="flex items-center gap-sm text-on-surface">
                <span className="material-symbols-outlined text-[16px] animate-spin">progress_activity</span>
                <span className="font-label-caps text-label-caps text-on-surface-variant tracking-wider">REASONING</span>
              </div>
              <span className="font-body-mono text-body-mono text-on-surface">Synthesizing targeted answer...</span>
            </div>
          </>
        ) : (
          <>
            {/* Step 1: Extracting */}
            <div className="relative z-10 bg-surface-container border border-primary/50 shadow-[0_0_12px_rgba(52,211,153,0.1)] rounded-lg p-container-padding flex items-center gap-md w-80 mb-xl">
              <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[14px] text-primary">check</span>
              </div>
              <span className="font-body-mono text-body-mono text-primary">Extracting target company...</span>
            </div>

            {/* Step 2: Parallel Branch Container */}
            <div className="relative z-10 w-full flex justify-between gap-xl mb-xl px-xl">
              {/* Horizontal Top Connector for Branch */}
              <div className="workflow-line-h top-[-20px] left-[25%] right-[25%]"></div>
              {/* Vertical connectors down to nodes */}
              <div className="workflow-line-v top-[-20px] h-[20px] left-[25%] -ml-[0.5px]"></div>
              <div className="workflow-line-v top-[-20px] h-[20px] left-[75%] -ml-[0.5px]"></div>
              
              {/* Node 2A */}
              <div className="bg-surface-container border border-outline-variant rounded-lg p-container-padding flex flex-col gap-sm flex-1 relative pulse-border">
                <div className="flex items-center gap-sm text-on-surface">
                  <span className="material-symbols-outlined text-[16px] animate-spin">progress_activity</span>
                  <span className="font-label-caps text-label-caps text-on-surface-variant tracking-wider">TASK 02A</span>
                </div>
                <span className="font-body-mono text-body-mono text-on-surface">Searching Web Sources</span>
              </div>
              
              {/* Node 2B */}
              <div className="bg-surface-container border border-outline-variant rounded-lg p-container-padding flex flex-col gap-sm flex-1 relative pulse-border">
                <div className="flex items-center gap-sm text-on-surface">
                  <span className="material-symbols-outlined text-[16px] animate-spin">progress_activity</span>
                  <span className="font-label-caps text-label-caps text-on-surface-variant tracking-wider">TASK 02B</span>
                </div>
                <span className="font-body-mono text-body-mono text-on-surface">Scanning News RSS</span>
              </div>
              
              {/* Horizontal Bottom Connector merging back */}
              <div className="workflow-line-h bottom-[-20px] left-[25%] right-[25%]"></div>
              {/* Vertical connectors up from nodes */}
              <div className="workflow-line-v bottom-[-20px] h-[20px] left-[25%] -ml-[0.5px]"></div>
              <div className="workflow-line-v bottom-[-20px] h-[20px] left-[75%] -ml-[0.5px]"></div>
            </div>

            {/* Spacer for branch merging */}
            <div className="h-xl w-full"></div>

            {/* Step 3: Scraping */}
            <div className="relative z-10 bg-surface-container border border-outline-variant rounded-lg p-container-padding flex items-center gap-md w-80 mb-xl opacity-70">
              <div className="w-6 h-6 rounded-full border border-outline-variant flex items-center justify-center shrink-0">
                <div className="w-2 h-2 rounded-full bg-outline-variant"></div>
              </div>
              <span className="font-body-mono text-body-mono text-on-surface-variant">Scraping data...</span>
            </div>

            {/* Step 4: Synthesizing */}
            <div className="relative z-10 bg-surface-container-lowest border border-outline-variant border-dashed rounded-lg p-container-padding flex items-center gap-md w-80 opacity-50">
              <div className="w-6 h-6 rounded-full border border-outline-variant border-dashed flex items-center justify-center shrink-0"></div>
              <span className="font-body-mono text-body-mono text-on-surface-variant">Synthesizing Final Report...</span>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
