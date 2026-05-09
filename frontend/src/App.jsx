import React, { useState } from 'react'
import ResumeInput from './components/ResumeInput'
import JDInput from './components/JDInput'
import PersonaSelector from './components/PersonaSelector'
import ResultPanel from './components/ResultPanel'
import { analyzeResume } from './api/analyze'

const sarcasticMessages = [
  'Judging your life choices...',
  'Your resume is being brutally evaluated...',
  'Counting the buzzwords...',
  'A hiring manager is unimpressed...'
]

export default function App() {
  const [resumeMode, setResumeMode] = useState('text')
  const [resumeText, setResumeText] = useState('')
  const [resumeFile, setResumeFile] = useState(null)
  const [jobDescription, setJobDescription] = useState('')
  const [persona, setPersona] = useState('')
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [loadingMessage, setLoadingMessage] = useState('')
  const [error, setError] = useState('')

  const isValid = () => {
    if (!jobDescription.trim()) return false
    if (!persona) return false
    if (resumeMode === 'text' && !resumeText.trim()) return false
    if (resumeMode === 'file' && !resumeFile) return false
    return true
  }

  const handleAnalyze = async () => {
    if (!isValid()) return

    setLoading(true)
    setError('')
    setLoadingMessage(sarcasticMessages[Math.floor(Math.random() * sarcasticMessages.length)])

    const formData = new FormData()
    formData.append('job_description', jobDescription)
    formData.append('persona', persona)

    if (resumeMode === 'text') {
      formData.append('resume_text', resumeText)
    } else {
      formData.append('resume_file', resumeFile)
    }

    try {
      const data = await analyzeResume(formData)
      setResult(data)
    } catch (err) {
      setError(err.response?.data?.detail || 'Analysis failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleApplyRemade = (remadeResume) => {
    setResumeText(remadeResume)
    setResumeMode('text')
    setResult(null)
  }

  return (
    <div className="app">
      <header className="header">
        <h1>Career Coach</h1>
        <p>Brutally honest resume analysis</p>
      </header>

      <main className="main">
        <div className="input-section">
          <ResumeInput
            mode={resumeMode}
            setMode={setResumeMode}
            text={resumeText}
            setText={setResumeText}
            file={resumeFile}
            setFile={setResumeFile}
          />

          <JDInput value={jobDescription} onChange={setJobDescription} />

          <PersonaSelector selected={persona} onSelect={setPersona} />

          <button
            className="analyze-btn"
            onClick={handleAnalyze}
            disabled={!isValid() || loading}
          >
            {loading ? loadingMessage : 'Analyze Resume'}
          </button>

          {error && <div className="error-message">{error}</div>}
        </div>

        {result && !loading && (
          <ResultPanel
            result={result}
            persona={persona}
            originalResume={resumeMode === 'text' ? resumeText : result.extracted_resume_text || ''}
            extractedResumeText={result.extracted_resume_text}
            jobDescription={jobDescription}
            onApplyRemade={handleApplyRemade}
          />
        )}
      </main>

      <style>{`
        .app {
          min-height: 100vh;
          padding: 2rem;
          max-width: 1200px;
          margin: 0 auto;
        }

        .header {
          text-align: center;
          margin-bottom: 2rem;
        }

        .header h1 {
          font-size: 2.5rem;
          font-weight: 800;
          background: linear-gradient(135deg, #f97316, #ec4899);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          margin-bottom: 0.5rem;
        }

        .header p {
          color: #71717a;
          font-size: 1.1rem;
        }

        .main {
          display: flex;
          flex-direction: column;
          gap: 2rem;
        }

        .input-section {
          background: #18181b;
          border: 1px solid #27272a;
          border-radius: 1rem;
          padding: 1.5rem;
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }

        .resume-input {
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
        }

        .resume-input label, .jd-input label, .persona-selector label {
          font-weight: 600;
          color: #e4e4e7;
          font-size: 0.95rem;
        }

        .input-toggle {
          display: flex;
          gap: 0.5rem;
        }

        .toggle-btn {
          padding: 0.5rem 1rem;
          border: 1px solid #27272a;
          background: #18181b;
          color: #a1a1aa;
          border-radius: 0.5rem;
          cursor: pointer;
          transition: all 0.2s;
        }

        .toggle-btn.active {
          background: #27272a;
          color: #fafafa;
          border-color: #3f3f46;
        }

        .resume-textarea, .jd-textarea {
          width: 100%;
          min-height: 150px;
          padding: 1rem;
          border: 1px solid #27272a;
          border-radius: 0.75rem;
          background: #0f0f12;
          color: #e4e4e7;
          font-size: 0.95rem;
          font-family: inherit;
          resize: vertical;
        }

        .resume-textarea:focus, .jd-textarea:focus {
          outline: none;
          border-color: #52525b;
        }

        .file-upload input {
          display: none;
        }

        .file-label {
          display: block;
          padding: 2rem;
          border: 2px dashed #27272a;
          border-radius: 0.75rem;
          text-align: center;
          cursor: pointer;
          color: #71717a;
          transition: border-color 0.2s;
        }

        .file-label:hover {
          border-color: #3f3f46;
        }

        .persona-cards {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
          gap: 1rem;
        }

        .persona-card {
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          gap: 0.5rem;
          padding: 1.25rem;
          background: #0f0f12;
          border: 2px solid #27272a;
          border-radius: 0.75rem;
          cursor: pointer;
          transition: all 0.2s;
          text-align: left;
        }

        .persona-card:hover {
          border-color: #3f3f46;
        }

        .persona-card.selected {
          border-color: #f97316;
          background: #1c1410;
        }

        .persona-icon {
          font-size: 1.5rem;
        }

        .persona-info h3 {
          color: #fafafa;
          font-size: 1rem;
          margin-bottom: 0.25rem;
        }

        .persona-info p {
          color: #71717a;
          font-size: 0.85rem;
        }

        .persona-tag {
          font-size: 0.75rem;
          padding: 0.25rem 0.5rem;
          background: #27272a;
          border-radius: 9999px;
          color: #a1a1aa;
        }

        .analyze-btn {
          padding: 1rem 2rem;
          background: linear-gradient(135deg, #f97316, #ea580c);
          border: none;
          border-radius: 0.75rem;
          color: white;
          font-size: 1rem;
          font-weight: 600;
          cursor: pointer;
          transition: transform 0.2s, box-shadow 0.2s;
        }

        .analyze-btn:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 8px 20px rgba(249, 115, 22, 0.3);
        }

        .analyze-btn:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .error-message {
          padding: 0.75rem 1rem;
          background: #450a0a;
          border: 1px solid #7f1d1d;
          border-radius: 0.5rem;
          color: #fca5a5;
        }

        /* Result Panel Styles */
        .result-panel {
          background: #18181b;
          border: 1px solid #27272a;
          border-radius: 1rem;
          padding: 1.5rem;
        }

        .result-header {
          display: flex;
          align-items: center;
          gap: 1rem;
          margin-bottom: 1.5rem;
        }

        .score-badge {
          width: 60px;
          height: 60px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1.5rem;
          font-weight: 800;
          color: white;
        }

        .result-header h2 {
          font-size: 1.25rem;
          color: #fafafa;
        }

        .tabs {
          display: flex;
          gap: 0.25rem;
          border-bottom: 1px solid #27272a;
          margin-bottom: 1.5rem;
          overflow-x: auto;
        }

        .tab {
          padding: 0.75rem 1rem;
          background: transparent;
          border: none;
          color: #71717a;
          cursor: pointer;
          font-size: 0.9rem;
          border-bottom: 2px solid transparent;
          transition: all 0.2s;
          white-space: nowrap;
        }

        .tab.active {
          color: #fafafa;
          border-bottom-color: #f97316;
        }

        .tab-content {
          min-height: 300px;
        }

        /* Overview Tab */
        .overview-tab {
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }

        .verdict-section, .summary-section, .actions-section {
          background: #0f0f12;
          padding: 1.25rem;
          border-radius: 0.75rem;
        }

        .summary-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 0.75rem;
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

        .overview-tab h3 {
          color: #fafafa;
          margin-bottom: 0.75rem;
          font-size: 1rem;
        }

        .overview-tab p {
          color: #d4d4d8;
          line-height: 1.6;
        }

        .overview-tab ol {
          padding-left: 1.25rem;
          color: #d4d4d8;
          line-height: 1.8;
        }

        .rewritten-summary {
          white-space: pre-wrap;
        }

        /* Critique Tab */
        .critique-tab {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
          gap: 1rem;
        }

        .critique-block {
          background: #0f0f12;
          padding: 1.25rem;
          border-radius: 0.75rem;
        }

        .critique-block h3 {
          margin-bottom: 0.75rem;
          font-size: 1rem;
        }

        .strengths h3 { color: #22c55e; }
        .weaknesses h3 { color: #eab308; }
        .red-flags h3 { color: #ef4444; }

        .critique-block ul {
          padding-left: 1.25rem;
          color: #d4d4d8;
          line-height: 1.8;
        }

        /* Sections Tab */
        .sections-tab {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .section-block {
          background: #0f0f12;
          padding: 1.25rem;
          border-radius: 0.75rem;
        }

        .section-block h3 {
          color: #f97316;
          margin-bottom: 0.5rem;
          font-size: 0.95rem;
        }

        .section-block p {
          color: #d4d4d8;
          line-height: 1.6;
        }

        /* Bullet Rewrites */
        .bullet-feedback {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .bullet-card {
          background: #0f0f12;
          border-radius: 0.75rem;
          overflow: hidden;
        }

        .bullet-original, .bullet-rewritten {
          padding: 1rem;
        }

        .bullet-label {
          font-size: 0.75rem;
          text-transform: uppercase;
          color: #71717a;
          display: block;
          margin-bottom: 0.5rem;
        }

        .bullet-original p, .bullet-rewritten p {
          color: #d4d4d8;
          line-height: 1.5;
        }

        .bullet-original {
          border-bottom: 1px solid #27272a;
        }

        .bullet-arrow {
          text-align: center;
          color: #52525b;
          font-size: 1.25rem;
        }

        .bullet-reason {
          padding: 0.75rem 1rem;
          background: #1c1410;
          color: #fb923c;
          font-size: 0.9rem;
        }

        /* Keyword Gaps */
        .keyword-gaps {
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }

        .gap-category h3 {
          font-size: 1rem;
          margin-bottom: 0.75rem;
        }

        .gap-chips {
          display: flex;
          flex-wrap: wrap;
          gap: 0.5rem;
        }

        .gap-chip {
          padding: 0.4rem 0.75rem;
          background: #0f0f12;
          border: 1px solid;
          border-radius: 9999px;
          font-size: 0.85rem;
          color: #d4d4d8;
        }

        .no-gaps {
          color: #71717a;
          font-size: 0.9rem;
        }

        /* Hiring Verdict */
        .hiring-verdict {
          background: #0f0f12;
          border: 2px solid;
          border-radius: 0.75rem;
          padding: 1.5rem;
        }

        .verdict-header {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          margin-bottom: 1rem;
        }

        .verdict-icon {
          font-size: 1.5rem;
        }

        .verdict-title {
          font-size: 1.1rem;
          font-weight: 600;
        }

        .verdict-text {
          color: #d4d4d8;
          line-height: 1.7;
        }

        /* Mobile Responsive */
        @media (max-width: 768px) {
          .app {
            padding: 1rem;
          }

          .header h1 {
            font-size: 1.75rem;
          }

          .persona-cards {
            grid-template-columns: 1fr;
          }

          .tabs {
            gap: 0;
          }

          .tab {
            padding: 0.5rem 0.75rem;
            font-size: 0.8rem;
          }

          .result-header {
            flex-direction: column;
            text-align: center;
          }

          .score-badge {
            width: 50px;
            height: 50px;
            font-size: 1.25rem;
          }
        }
      `}</style>
    </div>
  )
}