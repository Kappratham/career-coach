import React from 'react'

const personas = [
  {
    id: 'startup_founder',
    name: 'Startup Founder',
    descriptor: 'Checks if you can ship, not just talk',
    tag: 'No-nonsense',
    icon: '🚀'
  },
  {
    id: 'faang_recruiter',
    name: 'FAANG Recruiter',
    descriptor: '6-second scan for metrics & keywords',
    tag: 'Checklist-driven',
    icon: '🔍'
  },
  {
    id: 'indian_it_manager',
    name: 'Indian IT Manager',
    descriptor: 'Hires for stability, not flashy titles',
    tag: 'Practical',
    icon: '💼'
  }
]

export default function PersonaSelector({ selected, onSelect }) {
  return (
    <div className="persona-selector">
      <label>Choose Your Evaluator</label>
      <div className="persona-cards">
        {personas.map((persona) => (
          <button
            key={persona.id}
            className={`persona-card ${selected === persona.id ? 'selected' : ''}`}
            onClick={() => onSelect(persona.id)}
          >
            <span className="persona-icon">{persona.icon}</span>
            <div className="persona-info">
              <h3>{persona.name}</h3>
              <p>{persona.descriptor}</p>
            </div>
            <span className="persona-tag">{persona.tag}</span>
          </button>
        ))}
      </div>
    </div>
  )
}