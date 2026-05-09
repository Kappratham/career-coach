import React from 'react'

export default function JDInput({ value, onChange }) {
  return (
    <div className="jd-input">
      <label>Job Description</label>
      <textarea
        className="jd-textarea"
        placeholder="Paste the job description you want to apply to..."
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  )
}