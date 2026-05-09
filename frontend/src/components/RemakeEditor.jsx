import React, { useState } from 'react'
import { remakeResume, downloadRemadePdf } from '../api/analyze'

const sarcasticRemakeMessages = [
  'Teaching your resume some manners...',
  'Coercing your achievements into shape...',
  'Making your bullets actually impressive...',
  'Applying professional polish...'
]

// Resume format templates
const TEMPLATES = [
  {
    id: 'ats_optimized',
    name: 'ATS-Optimized',
    description: 'Maximum keyword density for applicant tracking systems',
    icon: '📋'
  },
  {
    id: 'chronological',
    name: 'Chronological',
    description: 'Standard work history - most recent first',
    icon: '📅'
  },
  {
    id: 'functional',
    name: 'Functional',
    description: 'Skills-focused - group by skill areas',
    icon: '🎯'
  },
  {
    id: 'combination',
    name: 'Combination',
    description: 'Hybrid - skills summary + work history',
    icon: '⚡'
  },
  {
    id: 'executive',
    name: 'Executive',
    description: 'Senior-level with achievement emphasis',
    icon: '👔'
  }
]

// PDF style templates
const PDF_STYLES = [
  { id: 'modern', name: 'Modern', color: '#f97316' },
  { id: 'classic', name: 'Classic', color: '#374151' },
  { id: 'creative', name: 'Creative', color: '#8b5cf6' },
  { id: 'minimal', name: 'Minimal', color: '#000000' },
  { id: 'corporate', name: 'Corporate', color: '#005293' }
]

export default function RemakeEditor({ originalResume, jobDescription, persona, analysis, onApply, extractedResumeText }) {
  const [remadeResume, setRemadeResume] = useState('')
  const [editedResume, setEditedResume] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)
  const [mode, setMode] = useState('view') // 'view' | 'edit'
  const [selectedTemplate, setSelectedTemplate] = useState('ats_optimized')
  const [selectedPdfStyle, setSelectedPdfStyle] = useState('modern')

  // Use extracted text if available (for PDF uploads), otherwise use original
  const resumeToUse = extractedResumeText || originalResume

  const handleRemake = async () => {
    setLoading(true)
    setError('')

    try {
      const result = await remakeResume({
        resumeText: resumeToUse,
        jobDescription,
        persona,
        analysis,
        template: selectedTemplate
      })
      setRemadeResume(result.remade_resume)
      setEditedResume(result.remade_resume)
    } catch (err) {
      setError(err.response?.data?.detail || 'Remake failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleDownloadPdf = async () => {
    setLoading(true)
    setError('')

    try {
      await downloadRemadePdf({
        resumeText: resumeToUse,
        jobDescription,
        persona,
        analysis,
        template: selectedTemplate,
        pdfStyle: selectedPdfStyle
      })
    } catch (err) {
      setError(err.response?.data?.detail || 'PDF download failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleCopy = () => {
    navigator.clipboard.writeText(editedResume)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleApply = () => {
    onApply(editedResume)
  }

  const handleReset = () => {
    setEditedResume(remadeResume)
    setMode('view')
  }

  return (
    <div className="remake-editor">
      {!remadeResume && !loading && (
        <div className="remake-intro">
          <h3>Remake Your Resume</h3>
          <p>
            The AI has analyzed your resume and identified areas for improvement.
            Choose a template below to generate a professionally formatted resume.
          </p>

          {/* Template Selection */}
          <div className="template-section">
            <h4>Resume Format</h4>
            <p className="template-hint">Choose how your resume will be structured</p>
            <div className="template-grid">
              {TEMPLATES.map((template) => (
                <button
                  key={template.id}
                  className={`template-card ${selectedTemplate === template.id ? 'selected' : ''}`}
                  onClick={() => setSelectedTemplate(template.id)}
                >
                  <span className="template-icon">{template.icon}</span>
                  <div className="template-info">
                    <span className="template-name">{template.name}</span>
                    <span className="template-desc">{template.description}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* PDF Style Selection */}
          <div className="template-section">
            <h4>PDF Style</h4>
            <p className="template-hint">Choose the visual style for your PDF</p>
            <div className="pdf-style-grid">
              {PDF_STYLES.map((style) => (
                <button
                  key={style.id}
                  className={`pdf-style-card ${selectedPdfStyle === style.id ? 'selected' : ''}`}
                  onClick={() => setSelectedPdfStyle(style.id)}
                >
                  <span
                    className="pdf-style-dot"
                    style={{ backgroundColor: style.color }}
                  ></span>
                  <span className="pdf-style-name">{style.name}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="remake-buttons">
            <button className="remake-btn" onClick={handleRemake}>
              Generate {TEMPLATES.find(t => t.id === selectedTemplate)?.name || ''} Resume
            </button>
          </div>
          <p className="remake-subtitle">
            Get a professionally rewritten resume with improved ATS score
          </p>
        </div>
      )}

      {loading && (
        <div className="remake-loading">
          <div className="loading-spinner"></div>
          <p>{sarcasticRemakeMessages[Math.floor(Math.random() * sarcasticRemakeMessages.length)]}</p>
        </div>
      )}

      {error && (
        <div className="remake-error">{error}</div>
      )}

      {remadeResume && !loading && (
        <div className="remake-result">
          <div className="remake-header">
            <div>
              <h3>AI-Remade Resume</h3>
              <p className="remake-template-info">
                Format: <strong>{TEMPLATES.find(t => t.id === selectedTemplate)?.name}</strong> •
                Style: <strong>{PDF_STYLES.find(s => s.id === selectedPdfStyle)?.name}</strong>
              </p>
            </div>
            <div className="remake-actions">
              <button className="regenerate-btn" onClick={handleRemake} title="Regenerate with current settings">
                Regenerate
              </button>
              <button className="pdf-btn" onClick={handleDownloadPdf}>
                Download PDF
              </button>
              <button className="copy-btn" onClick={handleCopy}>
                {copied ? 'Copied!' : 'Copy Text'}
              </button>
              {mode === 'view' ? (
                <button className="edit-btn" onClick={() => setMode('edit')}>
                  Edit
                </button>
              ) : (
                <>
                  <button className="reset-btn" onClick={handleReset}>
                    Reset
                  </button>
                  <button className="apply-btn" onClick={handleApply}>
                    Apply & Re-analyze
                  </button>
                </>
              )}
            </div>
          </div>

          <div className="remake-comparison">
            <div className="resume-original">
              <h4>Original</h4>
              <pre>{resumeToUse}</pre>
            </div>

            <div className="resume-remade">
              {mode === 'view' ? (
                <>
                  <h4>AI Remade (ATS Optimized)</h4>
                  <pre>{remadeResume}</pre>
                </>
              ) : (
                <>
                  <h4>Edit Your Resume</h4>
                  <textarea
                    value={editedResume}
                    onChange={(e) => setEditedResume(e.target.value)}
                    placeholder="Edit your resume here..."
                  />
                </>
              )}
            </div>
          </div>

          <p className="remake-note">
            {mode === 'view'
              ? "Review the AI-remade version. Click 'Download PDF' for a professionally formatted PDF, or 'Edit' to make manual changes."
              : "Make your edits above. Click 'Apply & Re-analyze' to use this version."}
          </p>
        </div>
      )}

      <style>{`
        .remake-editor {
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }

        .remake-intro {
          background: #0f0f12;
          padding: 2rem;
          border-radius: 0.75rem;
          text-align: center;
        }

        .remake-intro h3 {
          color: #fafafa;
          font-size: 1.25rem;
          margin-bottom: 0.75rem;
        }

        .remake-intro p {
          color: #a1a1aa;
          line-height: 1.6;
          margin-bottom: 1.5rem;
          max-width: 600px;
          margin-left: auto;
          margin-right: auto;
        }

        .template-section {
          background: #0f0f12;
          padding: 1.25rem;
          border-radius: 0.75rem;
          margin-bottom: 1.5rem;
        }

        .template-section h4 {
          color: #fafafa;
          font-size: 1rem;
          margin-bottom: 0.25rem;
        }

        .template-hint {
          color: #71717a;
          font-size: 0.85rem;
          margin-bottom: 1rem;
        }

        .template-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
          gap: 0.75rem;
        }

        .template-card {
          display: flex;
          align-items: flex-start;
          gap: 0.75rem;
          padding: 1rem;
          background: #18181b;
          border: 2px solid #27272a;
          border-radius: 0.5rem;
          cursor: pointer;
          text-align: left;
          transition: all 0.2s;
        }

        .template-card:hover {
          border-color: #3f3f46;
        }

        .template-card.selected {
          border-color: #8b5cf6;
          background: #1c1410;
        }

        .template-icon {
          font-size: 1.5rem;
          flex-shrink: 0;
        }

        .template-info {
          display: flex;
          flex-direction: column;
          gap: 0.25rem;
        }

        .template-name {
          color: #fafafa;
          font-weight: 600;
          font-size: 0.9rem;
        }

        .template-desc {
          color: #71717a;
          font-size: 0.75rem;
          line-height: 1.4;
        }

        .pdf-style-grid {
          display: flex;
          gap: 0.5rem;
          flex-wrap: wrap;
        }

        .pdf-style-card {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          padding: 0.5rem 0.75rem;
          background: #18181b;
          border: 2px solid #27272a;
          border-radius: 0.375rem;
          cursor: pointer;
          transition: all 0.2s;
        }

        .pdf-style-card:hover {
          border-color: #3f3f46;
        }

        .pdf-style-card.selected {
          border-color: #f97316;
          background: #1c1410;
        }

        .pdf-style-dot {
          width: 12px;
          height: 12px;
          border-radius: 50%;
        }

        .pdf-style-name {
          color: #fafafa;
          font-size: 0.85rem;
        }

        .remake-buttons {
          display: flex;
          gap: 1rem;
          justify-content: center;
          flex-wrap: wrap;
        }

        .remake-btn {
          padding: 0.75rem 1.5rem;
          background: linear-gradient(135deg, #8b5cf6, #7c3aed);
          border: none;
          border-radius: 0.5rem;
          color: white;
          font-size: 1rem;
          font-weight: 600;
          cursor: pointer;
          transition: transform 0.2s, box-shadow 0.2s;
        }

        .remake-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 20px rgba(139, 92, 246, 0.3);
        }

        .remake-subtitle {
          color: #71717a;
          font-size: 0.85rem;
          margin-top: 1rem;
        }

        .remake-loading {
          background: #0f0f12;
          padding: 3rem;
          border-radius: 0.75rem;
          text-align: center;
        }

        .loading-spinner {
          width: 40px;
          height: 40px;
          border: 3px solid #27272a;
          border-top-color: #8b5cf6;
          border-radius: 50%;
          margin: 0 auto 1rem;
          animation: spin 1s linear infinite;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        .remake-loading p {
          color: #a1a1aa;
        }

        .remake-error {
          padding: 0.75rem 1rem;
          background: #450a0a;
          border: 1px solid #7f1d1d;
          border-radius: 0.5rem;
          color: #fca5a5;
        }

        .remake-result {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .remake-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 1rem;
        }

        .remake-header h3 {
          color: #fafafa;
          font-size: 1.1rem;
          margin-bottom: 0.25rem;
        }

        .remake-template-info {
          color: #71717a;
          font-size: 0.85rem;
          margin: 0;
        }

        .remake-template-info strong {
          color: #a1a1aa;
        }

        .remake-actions {
          display: flex;
          gap: 0.5rem;
          flex-wrap: wrap;
        }

        .copy-btn {
          padding: 0.4rem 0.75rem;
          background: #27272a;
          border: none;
          border-radius: 0.375rem;
          color: #a1a1aa;
          font-size: 0.8rem;
          cursor: pointer;
        }

        .copy-btn:hover {
          background: #3f3f46;
        }

        .regenerate-btn {
          padding: 0.4rem 0.75rem;
          background: #27272a;
          border: none;
          border-radius: 0.375rem;
          color: #a1a1aa;
          font-size: 0.8rem;
          cursor: pointer;
        }

        .regenerate-btn:hover {
          background: #3f3f46;
          color: #fafafa;
        }

        .pdf-btn {
          padding: 0.4rem 0.75rem;
          background: linear-gradient(135deg, #f97316, #ea580c);
          border: none;
          border-radius: 0.375rem;
          color: white;
          font-size: 0.8rem;
          font-weight: 600;
          cursor: pointer;
        }

        .pdf-btn:hover {
          background: linear-gradient(135deg, #ea580c, #c2410c);
        }

        .edit-btn {
          padding: 0.4rem 0.75rem;
          background: #27272a;
          border: none;
          border-radius: 0.375rem;
          color: #a1a1aa;
          font-size: 0.8rem;
          cursor: pointer;
        }

        .edit-btn:hover {
          background: #3f3f46;
          color: #fafafa;
        }

        .reset-btn {
          padding: 0.4rem 0.75rem;
          background: #27272a;
          border: none;
          border-radius: 0.375rem;
          color: #a1a1aa;
          font-size: 0.8rem;
          cursor: pointer;
        }

        .reset-btn:hover {
          background: #3f3f46;
        }

        .apply-btn {
          padding: 0.4rem 0.75rem;
          background: #22c55e;
          border: none;
          border-radius: 0.375rem;
          color: white;
          font-size: 0.8rem;
          font-weight: 600;
          cursor: pointer;
        }

        .apply-btn:hover {
          background: #16a34a;
        }

        .remake-comparison {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 1rem;
        }

        @media (max-width: 768px) {
          .remake-comparison {
            grid-template-columns: 1fr;
          }
        }

        .resume-original, .resume-remade {
          background: #0f0f12;
          border-radius: 0.75rem;
          overflow: hidden;
        }

        .resume-original h4, .resume-remade h4 {
          padding: 0.75rem 1rem;
          background: #18181b;
          color: #71717a;
          font-size: 0.85rem;
          font-weight: 600;
          border-bottom: 1px solid #27272a;
        }

        .resume-original pre {
          padding: 1rem;
          color: #a1a1aa;
          font-size: 0.85rem;
          line-height: 1.5;
          white-space: pre-wrap;
          word-wrap: break-word;
          max-height: 400px;
          overflow-y: auto;
          margin: 0;
        }

        .resume-remade pre {
          padding: 1rem;
          color: #d4d4d8;
          font-size: 0.85rem;
          line-height: 1.5;
          white-space: pre-wrap;
          word-wrap: break-word;
          max-height: 400px;
          overflow-y: auto;
          margin: 0;
        }

        .resume-remade textarea {
          width: 100%;
          min-height: 400px;
          padding: 1rem;
          background: #0f0f12;
          border: none;
          color: #d4d4d8;
          font-size: 0.85rem;
          font-family: inherit;
          line-height: 1.5;
          resize: vertical;
        }

        .resume-remade textarea:focus {
          outline: none;
        }

        .remake-note {
          text-align: center;
          color: #71717a;
          font-size: 0.9rem;
        }
      `}</style>
    </div>
  )
}