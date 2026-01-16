import React, { useState, useEffect, useRef } from 'react';
import './AgentExecution.css';
import { performResearch, generateArtifact } from '../services/anthropic';

function AgentExecution({ config, onComplete }) {
  const [status, setStatus] = useState('initializing');
  const [currentAction, setCurrentAction] = useState('');
  const [logs, setLogs] = useState([]);
  const [progress, setProgress] = useState(0);
  const [thinking, setThinking] = useState('');
  const abortControllerRef = useRef(null);

  useEffect(() => {
    executeResearch();
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  const addLog = (message, type = 'info') => {
    setLogs(prev => [...prev, {
      message,
      type,
      timestamp: new Date().toLocaleTimeString()
    }]);
  };

  const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

  const executeResearch = async () => {
    try {
      abortControllerRef.current = new AbortController();

      // Step 1: Initialize
      setStatus('planning');
      setCurrentAction('Planning research strategy...');
      addLog('Initializing research agent', 'info');
      await sleep(800);
      setProgress(10);

      // Step 2: Call Real Anthropic API
      setStatus('searching');
      setCurrentAction('Conducting deep research with Claude...');
      addLog(`Researching: ${config.topic}`, 'search');
      setProgress(20);

      // Call the real API
      const researchData = await performResearch(config, (action, prog) => {
        setCurrentAction(action);
        setProgress(prog);
        addLog(action, 'info');
      });

      setProgress(70);
      addLog('Research analysis complete', 'success');

      // Step 3: Process uploaded files if any
      if (config.files && config.files.length > 0) {
        setStatus('processing');
        setCurrentAction('Analyzing uploaded documents...');
        for (const file of config.files) {
          addLog(`Processing: ${file.name}`, 'info');
          await sleep(600);
        }
        setProgress(80);
      }

      // Step 4: Generate artifact
      setStatus('generating');
      setCurrentAction(`Creating ${config.artifactType} artifact...`);
      addLog(`Generating ${config.artifactType} document`, 'info');

      const artifact = await generateArtifact(config, researchData);
      setProgress(95);

      // Step 5: Finalize
      setStatus('complete');
      setCurrentAction('Research complete!');
      addLog('Research completed successfully', 'success');
      setProgress(100);

      await sleep(500);
      onComplete(artifact);

    } catch (error) {
      setStatus('error');
      setCurrentAction('An error occurred');
      addLog(`Error: ${error.message}`, 'error');
      console.error('Research execution error:', error);
    }
  };

  return (
    <div className="execution-container">
      <div className="execution-card">
        <div className="execution-header">
          <div className="status-indicator">
            <div className={`status-dot ${status}`}></div>
            <span className="status-text">{status}</span>
          </div>
          <div className="current-action">{currentAction}</div>
        </div>

        <div className="progress-bar-container">
          <div
            className="progress-bar-fill"
            style={{ width: `${progress}%` }}
          ></div>
        </div>

        <div className="execution-body">
          <div className="logs-container">
            {logs.map((log, index) => (
              <div key={index} className={`log-entry ${log.type}`}>
                <span className="log-timestamp">{log.timestamp}</span>
                <span className="log-icon">
                  {log.type === 'success' && '✓'}
                  {log.type === 'error' && '✕'}
                  {log.type === 'search' && '🔍'}
                  {log.type === 'info' && '•'}
                </span>
                <span className="log-message">{log.message}</span>
              </div>
            ))}
          </div>
        </div>

        {thinking && (
          <div className="thinking-indicator">
            <div className="thinking-dots">
              <span></span>
              <span></span>
              <span></span>
            </div>
            <span>{thinking}</span>
          </div>
        )}
      </div>

      <div className="research-context">
        <h3>Research Parameters</h3>
        <div className="context-grid">
          <div className="context-item">
            <span className="context-label">Topic</span>
            <span className="context-value">{config.topic}</span>
          </div>
          <div className="context-item">
            <span className="context-label">Regions</span>
            <span className="context-value">{config.regions.join(', ')}</span>
          </div>
          <div className="context-item">
            <span className="context-label">Output</span>
            <span className="context-value">{config.artifactType}</span>
          </div>
          {config.files.length > 0 && (
            <div className="context-item">
              <span className="context-label">Files</span>
              <span className="context-value">{config.files.length} uploaded</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default AgentExecution;