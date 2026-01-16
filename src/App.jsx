import React, { useState, useEffect } from 'react';
import './App.css';
import ResearchWizard from './components/ResearchWizard';
import AgentExecution from './components/AgentExecution';
import ArtifactPreview from './components/ArtifactPreview';
import SessionHistory from './components/SessionHistory';

function App() {
  const [step, setStep] = useState('wizard');
  const [researchConfig, setResearchConfig] = useState(null);
  const [artifact, setArtifact] = useState(null);
  const [sessions, setSessions] = useState([]);
  const [showHistory, setShowHistory] = useState(false);

  // Load sessions from localStorage on mount
  useEffect(() => {
    try {
      const savedSessions = localStorage.getItem('research-sessions');
      if (savedSessions) {
        const parsed = JSON.parse(savedSessions);
        // Ensure all sessions have unique IDs
        const uniqueSessions = parsed.map((session, index) => ({
          ...session,
          id: session.id || `legacy-${Date.now()}-${index}`
        }));
        setSessions(uniqueSessions);
      }
    } catch (error) {
      console.error('Error loading sessions:', error);
      localStorage.removeItem('research-sessions');
    }
  }, []);

  // Save sessions to localStorage whenever they change
  useEffect(() => {
    if (sessions.length > 0) {
      try {
        localStorage.setItem('research-sessions', JSON.stringify(sessions));
      } catch (error) {
        console.error('Error saving sessions:', error);
      }
    }
  }, [sessions]);

  const handleStartResearch = (config) => {
    setResearchConfig(config);
    setStep('executing');
  };

  const handleResearchComplete = (result) => {
    setArtifact(result);
    setStep('complete');

    // Create session with guaranteed unique ID
    const newSession = {
      id: crypto.randomUUID(),
      config: researchConfig,
      artifact: result,
      timestamp: new Date().toISOString()
    };

    // Add to sessions, ensuring no duplicates
    setSessions(prev => {
      // Check if this exact session already exists (shouldn't happen, but safeguard)
      const exists = prev.some(s => s.id === newSession.id);
      if (exists) {
        console.warn('Duplicate session detected, skipping');
        return prev;
      }
      return [newSession, ...prev];
    });
  };

  const handleReset = () => {
    setStep('wizard');
    setResearchConfig(null);
    setArtifact(null);
  };

  const handleLoadSession = (session) => {
    setResearchConfig(session.config);
    setArtifact(session.artifact);
    setStep('complete');
    setShowHistory(false);
  };

  const handleDeleteSession = (sessionId) => {
    setSessions(prev => prev.filter(s => s.id !== sessionId));
  };

  const handleClearAllSessions = () => {
    if (window.confirm('Delete all saved research sessions?')) {
      setSessions([]);
      localStorage.removeItem('research-sessions');
    }
  };

  return (
    <div className="app">
      <div className="app-background">
        <div className="gradient-orb orb-1"></div>
        <div className="gradient-orb orb-2"></div>
        <div className="gradient-orb orb-3"></div>
      </div>

      <header className="app-header">
        <div className="logo">
          <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
            <rect x="4" y="4" width="24" height="24" rx="6" fill="url(#logo-gradient)" />
            <path d="M12 16L15 19L20 13" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
            <defs>
              <linearGradient id="logo-gradient" x1="4" y1="4" x2="28" y2="28">
                <stop stopColor="#667eea" />
                <stop offset="1" stopColor="#764ba2" />
              </linearGradient>
            </defs>
          </svg>
          <h1>Research Agent</h1>
        </div>
        <div className="header-actions">
          {sessions.length > 0 && (
            <button
              className="history-btn glass-btn"
              onClick={() => setShowHistory(!showHistory)}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10" />
                <polyline points="12 6 12 12 16 14" />
              </svg>
              History ({sessions.length})
            </button>
          )}
          {step !== 'wizard' && (
            <button className="reset-btn glass-btn" onClick={handleReset}>
              New Research
            </button>
          )}
        </div>
      </header>

      <main className="app-main">
        {showHistory && (
          <SessionHistory
            sessions={sessions}
            onLoadSession={handleLoadSession}
            onDeleteSession={handleDeleteSession}
            onClearAll={handleClearAllSessions}
            onClose={() => setShowHistory(false)}
          />
        )}

        {!showHistory && (
          <>
            {step === 'wizard' && (
              <ResearchWizard onStart={handleStartResearch} />
            )}

            {step === 'executing' && (
              <AgentExecution
                config={researchConfig}
                onComplete={handleResearchComplete}
              />
            )}

            {step === 'complete' && artifact && (
              <ArtifactPreview
                artifact={artifact}
                onNewResearch={handleReset}
              />
            )}
          </>
        )}
      </main>
    </div>
  );
}

export default App;