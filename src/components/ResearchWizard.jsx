import React, { useState } from 'react';
import './ResearchWizard.css';

const ARTIFACT_TYPES = [
  { id: 'markdown', label: 'Markdown Report', icon: '📄', description: 'Comprehensive text report' },
  { id: 'docx', label: 'Word Document', icon: '📝', description: 'Professional document' },
  { id: 'pptx', label: 'Presentation', icon: '📊', description: 'Slide deck' },
  { id: 'xlsx', label: 'Spreadsheet', icon: '📈', description: 'Data analysis' },
  { id: 'pdf', label: 'PDF Report', icon: '📋', description: 'Print-ready document' }
];

const REGIONS = [
  'Global',
  'North America',
  'EMEA',
  'APAC',
  'Latin America',
  'Canada',
  'United States',
  'United Kingdom',
  'Europe',
  'Asia',
  'Custom'
];

function ResearchWizard({ onStart }) {
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState({
    topic: '',
    objective: '',
    regions: [],
    customRegion: '',
    files: [],
    artifactType: 'markdown',
    additionalNotes: ''
  });

  const [errors, setErrors] = useState({});

  const validateStep = (step) => {
    const newErrors = {};

    if (step === 1) {
      if (!formData.topic.trim()) {
        newErrors.topic = 'Research topic is required';
      }
      if (!formData.objective.trim()) {
        newErrors.objective = 'Research objective is required';
      }
    }

    if (step === 2) {
      if (formData.regions.length === 0) {
        newErrors.regions = 'Please select at least one region';
      }
      if (formData.regions.includes('Custom') && !formData.customRegion.trim()) {
        newErrors.customRegion = 'Please specify custom region';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep(currentStep)) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handleBack = () => {
    setCurrentStep(currentStep - 1);
    setErrors({});
  };

  const handleSubmit = () => {
    if (validateStep(currentStep)) {
      const config = {
        ...formData,
        regions: formData.regions.includes('Custom')
          ? [...formData.regions.filter(r => r !== 'Custom'), formData.customRegion]
          : formData.regions
      };
      onStart(config);
    }
  };

  const handleFileUpload = (e) => {
    const newFiles = Array.from(e.target.files);
    setFormData({
      ...formData,
      files: [...formData.files, ...newFiles]
    });
  };

  const removeFile = (index) => {
    setFormData({
      ...formData,
      files: formData.files.filter((_, i) => i !== index)
    });
  };

  const toggleRegion = (region) => {
    setFormData({
      ...formData,
      regions: formData.regions.includes(region)
        ? formData.regions.filter(r => r !== region)
        : [...formData.regions, region]
    });
  };

  return (
    <div className="wizard-container">
      <div className="wizard-card">
        <div className="wizard-progress">
          {[1, 2, 3, 4].map(step => (
            <div
              key={step}
              className={`progress-step ${currentStep >= step ? 'active' : ''} ${currentStep > step ? 'complete' : ''}`}
            >
              <div className="step-number">{step}</div>
              <div className="step-label">
                {step === 1 && 'Topic'}
                {step === 2 && 'Region'}
                {step === 3 && 'Files'}
                {step === 4 && 'Output'}
              </div>
            </div>
          ))}
        </div>

        <div className="wizard-content">
          {currentStep === 1 && (
            <div className="step-content">
              <h2>What would you like to research?</h2>
              <p className="step-description">
                Describe your research topic and what you aim to discover
              </p>

              <div className="form-group">
                <label>Research Topic *</label>
                <input
                  type="text"
                  placeholder="e.g., Building AI agents with Claude Code"
                  value={formData.topic}
                  onChange={(e) => setFormData({ ...formData, topic: e.target.value })}
                  className={errors.topic ? 'error' : ''}
                />
                {errors.topic && <span className="error-message">{errors.topic}</span>}
              </div>

              <div className="form-group">
                <label>Research Objective *</label>
                <textarea
                  placeholder="What are you trying to learn or achieve with this research?"
                  value={formData.objective}
                  onChange={(e) => setFormData({ ...formData, objective: e.target.value })}
                  rows={4}
                  className={errors.objective ? 'error' : ''}
                />
                {errors.objective && <span className="error-message">{errors.objective}</span>}
              </div>
            </div>
          )}

          {currentStep === 2 && (
            <div className="step-content">
              <h2>Target Regions or Markets</h2>
              <p className="step-description">
                Select the geographic regions or markets for your research
              </p>

              <div className="form-group">
                <label>Regions *</label>
                <div className="region-grid">
                  {REGIONS.map(region => (
                    <button
                      key={region}
                      type="button"
                      className={`region-chip ${formData.regions.includes(region) ? 'selected' : ''}`}
                      onClick={() => toggleRegion(region)}
                    >
                      {region}
                    </button>
                  ))}
                </div>
                {errors.regions && <span className="error-message">{errors.regions}</span>}
              </div>

              {formData.regions.includes('Custom') && (
                <div className="form-group">
                  <label>Custom Region *</label>
                  <input
                    type="text"
                    placeholder="Enter specific region or market"
                    value={formData.customRegion}
                    onChange={(e) => setFormData({ ...formData, customRegion: e.target.value })}
                    className={errors.customRegion ? 'error' : ''}
                  />
                  {errors.customRegion && <span className="error-message">{errors.customRegion}</span>}
                </div>
              )}
            </div>
          )}

          {currentStep === 3 && (
            <div className="step-content">
              <h2>Background Materials</h2>
              <p className="step-description">
                Upload any supporting documents or files (optional)
              </p>

              <div className="form-group">
                <div className="file-upload-area">
                  <input
                    type="file"
                    id="file-upload"
                    multiple
                    onChange={handleFileUpload}
                    style={{ display: 'none' }}
                  />
                  <label htmlFor="file-upload" className="file-upload-label">
                    <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                      <polyline points="17 8 12 3 7 8" />
                      <line x1="12" y1="3" x2="12" y2="15" />
                    </svg>
                    <span>Click to upload or drag and drop</span>
                    <span className="file-upload-hint">PDF, DOCX, TXT, CSV, or images</span>
                  </label>
                </div>

                {formData.files.length > 0 && (
                  <div className="uploaded-files">
                    {formData.files.map((file, index) => (
                      <div key={index} className="file-item">
                        <span className="file-icon">📎</span>
                        <span className="file-name">{file.name}</span>
                        <span className="file-size">{(file.size / 1024).toFixed(1)} KB</span>
                        <button
                          type="button"
                          className="remove-file"
                          onClick={() => removeFile(index)}
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="form-group">
                <label>Additional Notes (optional)</label>
                <textarea
                  placeholder="Any specific requirements or context for the research..."
                  value={formData.additionalNotes}
                  onChange={(e) => setFormData({ ...formData, additionalNotes: e.target.value })}
                  rows={3}
                />
              </div>
            </div>
          )}

          {currentStep === 4 && (
            <div className="step-content">
              <h2>Choose Output Format</h2>
              <p className="step-description">
                Select how you'd like to receive your research findings
              </p>

              <div className="artifact-grid">
                {ARTIFACT_TYPES.map(type => (
                  <button
                    key={type.id}
                    type="button"
                    className={`artifact-card ${formData.artifactType === type.id ? 'selected' : ''}`}
                    onClick={() => setFormData({ ...formData, artifactType: type.id })}
                  >
                    <span className="artifact-icon">{type.icon}</span>
                    <h3>{type.label}</h3>
                    <p>{type.description}</p>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="wizard-actions">
          {currentStep > 1 && (
            <button className="btn btn-secondary" onClick={handleBack}>
              Back
            </button>
          )}
          <div className="spacer"></div>
          {currentStep < 4 ? (
            <button className="btn btn-primary" onClick={handleNext}>
              Continue
            </button>
          ) : (
            <button className="btn btn-primary btn-start" onClick={handleSubmit}>
              Start Research
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default ResearchWizard;