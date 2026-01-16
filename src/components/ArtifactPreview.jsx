import React, { useState } from 'react';
import './ArtifactPreview.css';

function ArtifactPreview({ artifact, onNewResearch }) {
  const [activeTab, setActiveTab] = useState('preview');

  const handleDownload = () => {
    const blob = new Blob([artifact.content], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${artifact.filename}.${artifact.type === 'markdown' ? 'md' : artifact.type}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(artifact.content);
    // Could add a toast notification here
  };

  const renderMarkdownPreview = (content) => {
    // Simple markdown rendering for preview
    return content.split('\n').map((line, index) => {
      if (line.startsWith('# ')) {
        return <h1 key={index}>{line.substring(2)}</h1>;
      } else if (line.startsWith('## ')) {
        return <h2 key={index}>{line.substring(3)}</h2>;
      } else if (line.startsWith('### ')) {
        return <h3 key={index}>{line.substring(4)}</h3>;
      } else if (line.startsWith('- ')) {
        return <li key={index}>{line.substring(2)}</li>;
      } else if (line.trim() === '') {
        return <br key={index} />;
      } else if (line.match(/^\d+\./)) {
        return <li key={index}>{line.substring(line.indexOf('.') + 1)}</li>;
      } else {
        return <p key={index}>{line}</p>;
      }
    });
  };

  return (
    <div className="preview-container">
      <div className="preview-card">
        <div className="preview-header">
          <div className="preview-title">
            <span className="preview-icon">
              {artifact.type === 'markdown' && '📄'}
              {artifact.type === 'docx' && '📝'}
              {artifact.type === 'pptx' && '📊'}
              {artifact.type === 'xlsx' && '📈'}
              {artifact.type === 'pdf' && '📋'}
            </span>
            <div>
              <h2>Research Complete</h2>
              <p>{artifact.metadata.topic}</p>
            </div>
          </div>

          <div className="preview-actions">
            <button className="btn-icon" onClick={handleCopy} title="Copy to clipboard">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
              </svg>
            </button>
            <button className="btn-icon" onClick={handleDownload} title="Download">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="7 10 12 15 17 10" />
                <line x1="12" y1="15" x2="12" y2="3" />
              </svg>
            </button>
          </div>
        </div>

        <div className="preview-tabs">
          <button
            className={`tab ${activeTab === 'preview' ? 'active' : ''}`}
            onClick={() => setActiveTab('preview')}
          >
            Preview
          </button>
          <button
            className={`tab ${activeTab === 'raw' ? 'active' : ''}`}
            onClick={() => setActiveTab('raw')}
          >
            Raw Content
          </button>
          <button
            className={`tab ${activeTab === 'metadata' ? 'active' : ''}`}
            onClick={() => setActiveTab('metadata')}
          >
            Details
          </button>
        </div>

        <div className="preview-content">
          {activeTab === 'preview' && (
            <div className="markdown-preview">
              {renderMarkdownPreview(artifact.content)}
            </div>
          )}

          {activeTab === 'raw' && (
            <pre className="raw-content">
              <code>{artifact.content}</code>
            </pre>
          )}

          {activeTab === 'metadata' && (
            <div className="metadata-view">
              <div className="metadata-item">
                <span className="metadata-label">Topic</span>
                <span className="metadata-value">{artifact.metadata.topic}</span>
              </div>
              <div className="metadata-item">
                <span className="metadata-label">Regions</span>
                <span className="metadata-value">{artifact.metadata.regions.join(', ')}</span>
              </div>
              <div className="metadata-item">
                <span className="metadata-label">Format</span>
                <span className="metadata-value">{artifact.type}</span>
              </div>
              <div className="metadata-item">
                <span className="metadata-label">Generated</span>
                <span className="metadata-value">
                  {new Date(artifact.metadata.generatedAt).toLocaleString()}
                </span>
              </div>
              <div className="metadata-item">
                <span className="metadata-label">Word Count</span>
                <span className="metadata-value">
                  {artifact.content.split(/\s+/).length} words
                </span>
              </div>
            </div>
          )}
        </div>

        <div className="preview-footer">
          <button className="btn btn-secondary" onClick={handleDownload}>
            Download {artifact.type.toUpperCase()}
          </button>
          <button className="btn btn-primary" onClick={onNewResearch}>
            New Research
          </button>
        </div>
      </div>
    </div>
  );
}

export default ArtifactPreview;