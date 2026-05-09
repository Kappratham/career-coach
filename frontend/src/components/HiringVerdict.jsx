import React from 'react'

const personaConfig = {
  startup_founder: { name: 'Startup Founder', icon: '🚀', color: '#f97316' },
  faang_recruiter: { name: 'FAANG Recruiter', icon: '🔍', color: '#3b82f6' },
  indian_it_manager: { name: 'Indian IT Manager', icon: '💼', color: '#10b981' }
}

export default function HiringVerdict({ persona, verdict }) {
  const config = personaConfig[persona] || personaConfig.startup_founder

  return (
    <div className="hiring-verdict" style={{ borderColor: config.color }}>
      <div className="verdict-header">
        <span className="verdict-icon">{config.icon}</span>
        <span className="verdict-title" style={{ color: config.color }}>
          {config.name}'s Verdict
        </span>
      </div>
      <p className="verdict-text">{verdict}</p>
    </div>
  )
}