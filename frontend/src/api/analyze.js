import axios from 'axios'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'multipart/form-data',
  },
})

const jsonApi = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

export async function analyzeResume(formData) {
  const response = await api.post('/analyze', formData)
  return response.data
}

export async function remakeResume({ resumeText, jobDescription, persona, analysis, template = "ats_optimized" }) {
  const response = await jsonApi.post('/remake', {
    resume_text: resumeText,
    job_description: jobDescription,
    persona,
    analysis,
    template,
  })
  return response.data
}

export async function downloadRemadePdf({ resumeText, jobDescription, persona, analysis, template = "ats_optimized", pdfStyle = "modern" }) {
  const response = await jsonApi.post('/remake/pdf', {
    resume_text: resumeText,
    job_description: jobDescription,
    persona,
    analysis,
    template,
    pdf_style: pdfStyle,
  }, {
    responseType: 'blob',
  })

  // Create download link
  const url = window.URL.createObjectURL(new Blob([response.data]))
  const link = document.createElement('a')
  link.href = url
  link.setAttribute('download', 'remade_resume.pdf')
  document.body.appendChild(link)
  link.click()
  link.remove()
  window.URL.revokeObjectURL(url)
}