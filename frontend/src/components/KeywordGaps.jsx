import React from 'react'

export default function KeywordGaps({ gaps }) {
  const categories = [
    { key: 'missing_skills', label: 'Missing Skills', color: '#f87171' },
    { key: 'missing_domain_terms', label: 'Domain Terms', color: '#fb923c' },
    { key: 'missing_soft_language', label: 'Soft Language', color: '#a78bfa' }
  ]

  return (
    <div className="keyword-gaps">
      {categories.map((cat) => (
        <div key={cat.key} className="gap-category">
          <h3 style={{ color: cat.color }}>{cat.label}</h3>
          <div className="gap-chips">
            {gaps[cat.key]?.length > 0 ? (
              gaps[cat.key].map((item, index) => (
                <span key={index} className="gap-chip" style={{ borderColor: cat.color }}>
                  {item}
                </span>
              ))
            ) : (
              <span className="no-gaps">None missing</span>
            )}
          </div>
        </div>
      ))}
    </div>
  )
}