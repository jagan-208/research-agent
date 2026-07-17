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
      <div className="w-full max-w-4xl flex flex-col items-center mt-lg">
        {isFollowUp ? (
          <>
            {/* Step 1: Context Awareness */}
            <StepCard status="done" label="Loaded context & data..." />
            <Connector />
            {/* Step 2: Synthesizing Follow-up */}
            <StepCard status="active" taskLabel="REASONING" label="Synthesizing targeted answer..." />
          </>
        ) : (
          <>
            {/* Step 1: Extracting */}
            <StepCard status="done" label="Extracting target company..." />
            <Connector />

            {/* Step 2: Parallel Branch */}
            <div className="w-full flex flex-col items-center">
              {/* Fork lines */}
              <div className="relative w-80 h-6">
                {/* Horizontal bar */}
                <div className="absolute top-0 left-0 right-0 h-px bg-outline-variant"></div>
                {/* Left vertical drop */}
                <div className="absolute top-0 left-0 w-px h-full bg-outline-variant"></div>
                {/* Right vertical drop */}
                <div className="absolute top-0 right-0 w-px h-full bg-outline-variant"></div>
              </div>

              {/* Parallel nodes */}
              <div className="flex gap-lg w-full max-w-xl justify-center">
                <div className="flex-1 bg-surface-container border border-outline-variant rounded-lg p-container-padding flex flex-col gap-sm pulse-border">
                  <div className="flex items-center gap-sm text-on-surface">
                    <span className="material-symbols-outlined text-[16px] animate-spin">progress_activity</span>
                    <span className="font-label-caps text-label-caps text-on-surface-variant tracking-wider">TASK 02A</span>
                  </div>
                  <span className="font-body-mono text-body-mono text-on-surface">Searching Web Sources</span>
                </div>

                <div className="flex-1 bg-surface-container border border-outline-variant rounded-lg p-container-padding flex flex-col gap-sm pulse-border">
                  <div className="flex items-center gap-sm text-on-surface">
                    <span className="material-symbols-outlined text-[16px] animate-spin">progress_activity</span>
                    <span className="font-label-caps text-label-caps text-on-surface-variant tracking-wider">TASK 02B</span>
                  </div>
                  <span className="font-body-mono text-body-mono text-on-surface">Scanning News RSS</span>
                </div>
              </div>

              {/* Merge lines */}
              <div className="relative w-80 h-6">
                {/* Left vertical rise */}
                <div className="absolute bottom-0 left-0 w-px h-full bg-outline-variant"></div>
                {/* Right vertical rise */}
                <div className="absolute bottom-0 right-0 w-px h-full bg-outline-variant"></div>
                {/* Horizontal bar */}
                <div className="absolute bottom-0 left-0 right-0 h-px bg-outline-variant"></div>
              </div>
            </div>

            <Connector />

            {/* Step 3: Scraping */}
            <StepCard status="pending" label="Scraping data..." />
            <Connector />

            {/* Step 4: Synthesizing */}
            <StepCard status="queued" label="Synthesizing Final Report..." />
          </>
        )}
      </div>
    </div>
  );
}

/* Reusable vertical connector between steps */
function Connector() {
  return (
    <div className="w-px h-8 bg-outline-variant"></div>
  );
}

/* Reusable step card */
function StepCard({ status, label, taskLabel }) {
  const baseClasses = "rounded-lg p-container-padding flex items-center gap-md w-80";

  if (status === 'done') {
    return (
      <div className={`${baseClasses} bg-surface-container border border-primary/50 shadow-[0_0_12px_rgba(52,211,153,0.1)]`}>
        <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center shrink-0">
          <span className="material-symbols-outlined text-[14px] text-primary">check</span>
        </div>
        <span className="font-body-mono text-body-mono text-primary">{label}</span>
      </div>
    );
  }

  if (status === 'active') {
    return (
      <div className={`${baseClasses} flex-col !items-start gap-sm bg-surface-container border border-outline-variant pulse-border`}>
        <div className="flex items-center gap-sm text-on-surface">
          <span className="material-symbols-outlined text-[16px] animate-spin">progress_activity</span>
          <span className="font-label-caps text-label-caps text-on-surface-variant tracking-wider">{taskLabel || 'PROCESSING'}</span>
        </div>
        <span className="font-body-mono text-body-mono text-on-surface">{label}</span>
      </div>
    );
  }

  if (status === 'pending') {
    return (
      <div className={`${baseClasses} bg-surface-container border border-outline-variant opacity-70`}>
        <div className="w-6 h-6 rounded-full border border-outline-variant flex items-center justify-center shrink-0">
          <div className="w-2 h-2 rounded-full bg-outline-variant"></div>
        </div>
        <span className="font-body-mono text-body-mono text-on-surface-variant">{label}</span>
      </div>
    );
  }

  /* queued */
  return (
    <div className={`${baseClasses} bg-surface-container-lowest border border-outline-variant border-dashed opacity-50`}>
      <div className="w-6 h-6 rounded-full border border-outline-variant border-dashed flex items-center justify-center shrink-0"></div>
      <span className="font-body-mono text-body-mono text-on-surface-variant">{label}</span>
    </div>
  );
}
