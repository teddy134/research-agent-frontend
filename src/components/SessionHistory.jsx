import React, { useState } from 'react';
import './SessionHistory.css';

function SessionHistory({ sessions, onLoadSession, onDeleteSession, onClearAll, onClose }) {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredSessions = sessions.filter(session =>
    session.config.topic.toLowerCase().includes(searchQuery.toLowerCase()) ||
    session.config.regions.some(r => r.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const formatDate = (timestamp) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 60) {
      return `${diffMins} minute${diffMins !== 1 ? 's' : ''} ago`;
    } else if (diffHours < 24) {
      return `${diffHours} hour${diffHours !== 1 ? 's' : ''} ago`;
    } else if (diffDays < 7) {
      return `${diffDays} day${diffDays !== 1 ? 's' : ''} ago`;
    } else {
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined
      });
    }
  };

  const getArtifactIcon = (type) => {
    const icons = {
      markdown: '📄',
      docx: '📝',
      pptx: '📊',
      xlsx: '📈',
      pdf: '📋'
    };
    return icons[type] || '📄';
  };

  return (
    <div className="history-overlay">
      <div className="history-modal glass-card">
        <div className="history-header">
          <div>
            <h2>Research History</h2>
            <p className="history-subtitle">{sessions.length} saved session{sessions.length !== 1 ? 's' : ''}</p>
          </div>
          <button className="close-btn glass-btn" onClick={onClose}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        <div className="history-search">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.35-4.35" />
          </svg>
          <input
            type="text"
            placeholder="Search sessions..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="glass-input"
          />
        </div>

        <div className="history-list">
          {filteredSessions.length === 0 ? (
            <div className="empty-state">
              <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="16" x2="12" y2="12" />
                <line x1="12" y1="8" x2="12.01" y2="8" />
              </svg>
              <h3>No sessions found</h3>
              <p>Try adjusting your search or start a new research session</p>
            </div>
          ) : (
            filteredSessions.map(session => (
              <div key={session.id} className="session-card glass-card-hover">
                <div className="session-main" onClick={() => onLoadSession(session)}>
                  <div className="session-icon">
                    {getArtifactIcon(session.artifact.type)}
                  </div>
                  <div className="session-content">
                    <h3 className="session-title">{session.config.topic}</h3>
                    <p className="session-objective">{session.config.objective}</p>
                    <div className="session-meta">
                      <span className="session-regions">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <circle cx="12" cy="12" r="10" />
                          <line x1="2" y1="12" x2="22" y2="12" />
                          <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
                        </svg>
                        {session.config.regions.slice(0, 2).join(', ')}
                        {session.config.regions.length > 2 && ` +${session.config.regions.length - 2}`}
                      </span>
                      <span className="session-format">
                        {session.artifact.type.toUpperCase()}
                      </span>
                      <span className="session-time">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <circle cx="12" cy="12" r="10" />
                          <polyline points="12 6 12 12 16 14" />
                        </svg>
                        {formatDate(session.timestamp)}
                      </span>
                    </div>
                  </div>
                </div>
                <button
                  className="session-delete glass-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    if (window.confirm('Delete this session?')) {
                      onDeleteSession(session.id);
                    }
                  }}
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <polyline points="3 6 5 6 21 6" />
                    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                  </svg>
                </button>
              </div>
            ))
          )}
        </div>

        {sessions.length > 0 && (
          <div className="history-footer">
            <button className="btn btn-secondary" onClick={onClearAll}>
              Clear All History
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default SessionHistory;