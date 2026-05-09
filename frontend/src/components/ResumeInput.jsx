import React from 'react'

export default function ResumeInput({ mode, setMode, text, setText, file, setFile }) {
  return (
    <div className="resume-input">
      <div className="input-toggle">
        <button
          className={`toggle-btn ${mode === 'text' ? 'active' : ''}`}
          onClick={() => setMode('text')}
        >
          Paste Text
        </button>
        <button
          className={`toggle-btn ${mode === 'file' ? 'active' : ''}`}
          onClick={() => setMode('file')}
        >
          Upload PDF
        </button>
      </div>

      {mode === 'text' ? (
        <textarea
          className="resume-textarea"
          placeholder="Paste your resume text here..."
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
      ) : (
        <div className="file-upload">
          <input
            type="file"
            accept=".pdf"
            onChange={(e) => setFile(e.target.files[0])}
            id="resume-file"
          />
          <label htmlFor="resume-file" className="file-label">
            {file ? file.name : 'Click to upload PDF'}
          </label>
        </div>
      )}
    </div>
  )
}