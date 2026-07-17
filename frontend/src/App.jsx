import { useState } from 'react';
import Header from './components/Header';
import LandingPage from './components/LandingPage';
import ProcessingPage from './components/ProcessingPage';
import ResultsPage from './components/ResultsPage';
import LoginPage from './components/LoginPage';
import SignupPage from './components/SignupPage';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authView, setAuthView] = useState('login'); // 'login' | 'signup'
  const [signupSuccess, setSignupSuccess] = useState('');
  const [viewState, setViewState] = useState('landing'); // 'landing', 'chat'
  const [history, setHistory] = useState([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isFollowUpState, setIsFollowUpState] = useState(false);
  const [error, setError] = useState(null);

  const handleAnalyze = async (searchQuery, isFollowUp = false) => {
    if (!searchQuery.trim()) return;
    
    setIsFollowUpState(isFollowUp);
    setIsProcessing(true);
    setViewState('chat');
    setError(null);
    
    // Add user message immediately
    setHistory(prev => [...prev, { role: 'user', content: searchQuery }]);

    try {
      const payload = { query: searchQuery };
      
      // Pass the last assistant report as context if it's a follow-up
      if (isFollowUp && history.length > 0) {
        const lastAssistant = [...history].reverse().find(msg => msg.role === 'assistant');
        if (lastAssistant) {
          payload.is_follow_up = true;
          payload.previous_report = lastAssistant.report;
          payload.scraped_content = lastAssistant.scraped_content;
          payload.company = lastAssistant.company;
        }
      }

      const response = await fetch('/research', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      
      // If it's a follow-up, keep the original sources if none returned
      if (isFollowUp && history.length > 0) {
        const lastAssistant = [...history].reverse().find(msg => msg.role === 'assistant');
        if (lastAssistant && lastAssistant.sources && (!data.sources || data.sources.length === 0)) {
          data.sources = lastAssistant.sources;
        }
      }
      
      setHistory(prev => [...prev, { role: 'assistant', ...data }]);
    } catch (err) {
      console.error("Analysis failed:", err);
      setError(err.message);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleReset = () => {
    setViewState('landing');
    setHistory([]);
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setAuthView('login');
    setSignupSuccess('');
    setViewState('landing');
    setHistory([]);
  };

  // --- Auth screens ---
  if (!isAuthenticated) {
    if (authView === 'signup') {
      return (
        <SignupPage
          onSignupSuccess={() => {
            setSignupSuccess('Account created successfully! Please sign in.');
            setAuthView('login');
          }}
          onSwitchToLogin={() => {
            setSignupSuccess('');
            setAuthView('login');
          }}
        />
      );
    }

    return (
      <LoginPage
        onLogin={() => setIsAuthenticated(true)}
        onSwitchToSignup={() => {
          setSignupSuccess('');
          setAuthView('signup');
        }}
        successMessage={signupSuccess}
      />
    );
  }

  return (
    <div className="dark flex flex-col min-h-screen bg-background text-body-main">
      <Header onLogoClick={handleReset} onLogout={handleLogout} />
      
      {viewState !== 'landing' ? (
        <div className="flex flex-1 pt-16 h-[calc(100vh-64px)] overflow-hidden">
          <main className="flex-1 bg-surface-dim h-full w-full relative">
            <ResultsPage
              history={history}
              isProcessing={isProcessing}
              isFollowUp={isFollowUpState}
              onAnalyze={handleAnalyze}
              onReset={handleReset}
            />
          </main>
        </div>
      ) : (
        <div className="flex-grow pt-16 flex items-center justify-center p-lg relative overflow-hidden">
          <LandingPage onAnalyze={handleAnalyze} error={error} />
        </div>
      )}
    </div>
  );
}

export default App;
