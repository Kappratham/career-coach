import React, { useState } from 'react'
import ScoreBadge from './ScoreBadge'
import BulletFeedback from './BulletFeedback'
import KeywordGaps from './KeywordGaps'
import HiringVerdict from './HiringVerdict'
import RemakeEditor from './RemakeEditor'

const tabs = [
  { id: 'overview', label: 'Overview' },
  { id: 'critique', label: 'Critique' },
  { id: 'sections', label: 'Sections' },
  { id: 'rewrites', label: 'Rewrites' },
  { id: 'keywords', label: 'Keywords' },
  { id: 'verdict', label: 'Verdict' },
  { id: 'remake', label: 'Remake' }
]

export default function ResultPanel({ result, persona, originalResume, extractedResumeText, jobDescription, onApplyRemade }) {
  const [activeTab, setActiveTab] = useState('overview')
  const [copied, setCopied] = useState(false)

  const copySummary = () => {
    navigator.clipboard.writeText(result.rewritten_summary)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleApplyRemade = (remadeResume) => {
    if (onApplyRemade) {
      onApplyRemade(remadeResume)
    }
  }

  return (
    <div className="result-panel">
      <div className="result-header">
        <ScoreBadge score={result.match_score} />
        <h2>Analysis Results</h2>
      </div>

      <div className="tabs">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            className={`tab ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="tab-content">
        {activeTab === 'overview' && (
          <div className="overview-tab">
            <div className="verdict-section">
              <h3>Overall Verdict</h3>
              <p>{result.overall_verdict}</p>
            </div>
            <div className="summary-section">
              <div className="summary-header">
                <h3>Rewritten Summary</h3>
                <button className="copy-btn" onClick={copySummary}>
                  {copied ? 'Copied!' : 'Copy'}
                </button>
              </div>
              <p className="rewritten-summary">{result.rewritten_summary}</p>
            </div>
            <div className="actions-section">
              <h3>Top 3 Actions</h3>
              <ol>
                {result.top_3_actions.map((action, i) => (
                  <li key={i}>{action}</li>
                ))}
              </ol>
            </div>
          </div>
        )}

        {activeTab === 'critique' && (
          <div className="critique-tab">
            <div className="critique-block strengths">
              <h3>Strengths</h3>
              <ul>
                {result.critique.strengths.map((s, i) => <li key={i}>{s}</li>)}
              </ul>
            </div>
            <div className="critique-block weaknesses">
              <h3>Weaknesses</h3>
              <ul>
                {result.critique.weaknesses.map((w, i) => <li key={i}>{w}</li>)}
              </ul>
            </div>
            <div className="critique-block red-flags">
              <h3>Red Flags</h3>
              <ul>
                {result.critique.red_flags.map((r, i) => <li key={i}>{r}</li>)}
              </ul>
            </div>
          </div>
        )}

        {activeTab === 'sections' && (
          <div className="sections-tab">
            <div className="section-block">
              <h3>Summary</h3>
              <p>{result.section_feedback.summary}</p>
            </div>
            <div className="section-block">
              <h3>Experience</h3>
              <p>{result.section_feedback.experience}</p>
            </div>
            <div className="section-block">
              <h3>Skills</h3>
              <p>{result.section_feedback.skills}</p>
            </div>
            <div className="section-block">
              <h3>Education</h3>
              <p>{result.section_feedback.education}</p>
            </div>
            <div className="section-block">
              <h3>Projects</h3>
              <p>{result.section_feedback.projects}</p>
            </div>
          </div>
        )}

        {activeTab === 'rewrites' && (
          <BulletFeedback rewrites={result.bullet_rewrites} />
        )}

        {activeTab === 'keywords' && (
          <KeywordGaps gaps={result.keyword_gaps} />
        )}

        {activeTab === 'verdict' && (
          <HiringVerdict persona={persona} verdict={result.hiring_verdict} />
        )}

        {activeTab === 'remake' && (
          <RemakeEditor
            originalResume={originalResume}
            extractedResumeText={extractedResumeText}
            jobDescription={jobDescription}
            persona={persona}
            analysis={result}
            onApply={handleApplyRemade}
          />
        )}
      </div>
    </div>
  )
}