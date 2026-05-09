import React from 'react'

export default function BulletFeedback({ rewrites }) {
  return (
    <div className="bullet-feedback">
      {rewrites.map((item, index) => (
        <div key={index} className="bullet-card">
          <div className="bullet-original">
            <span className="bullet-label">Original</span>
            <p>{item.original}</p>
          </div>
          <div className="bullet-arrow">↓</div>
          <div className="bullet-rewritten">
            <span className="bullet-label">Rewritten</span>
            <p>{item.rewritten}</p>
          </div>
          <div className="bullet-reason">
            <strong>Why:</strong> {item.reason}
          </div>
        </div>
      ))}
    </div>
  )
}