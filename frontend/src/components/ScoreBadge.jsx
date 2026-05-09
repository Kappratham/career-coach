import React from 'react'

export default function ScoreBadge({ score }) {
  const getColor = () => {
    if (score < 50) return '#ef4444'
    if (score <= 75) return '#eab308'
    return '#22c55e'
  }

  return (
    <div className="score-badge" style={{ backgroundColor: getColor() }}>
      {score}
    </div>
  )
}