import React, { useState } from 'react'

const API_BASE = 'http://localhost:8000'

export default function StudyAssistantPage() {
  const [studentId, setStudentId] = useState('student123')
  const [courseId, setCourseId] = useState('courseABC')
  const [material, setMaterial] = useState('')
  const [question, setQuestion] = useState('')
  const [answer, setAnswer] = useState('')
  const [file, setFile] = useState(null)
  const [isUploading, setIsUploading] = useState(false)

  const ingest = async () => {
    const resp = await fetch(`${API_BASE}/rag/ingest`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        student_id: studentId,
        course_id: courseId,
        content: material,
      }),
    })
    await resp.json()
    alert('Material ingested for RAG context')
  }

  const ask = async () => {
    const resp = await fetch(`${API_BASE}/rag/ask`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        student_id: studentId,
        course_id: courseId,
        question,
      }),
    })
    const data = await resp.json()
    setAnswer(data.answer)
  }

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-semibold text-slate-900">Study Assistant (RAG)</h2>
        <p className="text-xs text-slate-500">
          Generate summaries and answers grounded in your own study material.
        </p>
      </div>
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm space-y-4">
        <div className="flex flex-wrap gap-3 text-sm">
          <label className="flex items-center gap-2">
            <span className="text-slate-600">Student ID</span>
            <input
              className="h-8 rounded-md border border-slate-300 px-2 text-sm focus:border-slate-500 focus:outline-none"
              value={studentId}
              onChange={(e) => setStudentId(e.target.value)}
            />
          </label>
          <label className="flex items-center gap-2">
            <span className="text-slate-600">Course ID</span>
            <input
              className="h-8 rounded-md border border-slate-300 px-2 text-sm focus:border-slate-500 focus:outline-none"
              value={courseId}
              onChange={(e) => setCourseId(e.target.value)}
            />
          </label>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-3">
            <h4 className="text-sm font-semibold text-slate-800">Ingest material</h4>
            <div className="space-y-2 text-xs text-slate-600">
              <p className="font-medium">Paste text</p>
              <textarea
                rows={6}
                className="w-full rounded-md border border-slate-300 p-2 text-sm focus:border-slate-500 focus:outline-none"
                value={material}
                onChange={(e) => setMaterial(e.target.value)}
                placeholder="Paste textbook / notes here..."
              />
              <button
                onClick={ingest}
                className="rounded-md bg-slate-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-slate-800"
              >
                Ingest text
              </button>
            </div>
            <div className="space-y-2 text-xs text-slate-600">
              <p className="font-medium">Or upload PDF / DOCX</p>
              <input
                type="file"
                accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                className="block w-full text-xs text-slate-700"
              />
              <button
                onClick={async () => {
                  if (!file) {
                    alert('Choose a PDF or DOCX file first')
                    return
                  }
                  try {
                    setIsUploading(true)
                    const form = new FormData()
                    form.append('student_id', studentId)
                    form.append('course_id', courseId)
                    form.append('file', file)
                    const resp = await fetch(`${API_BASE}/rag/ingest-file`, {
                      method: 'POST',
                      body: form,
                    })
                    if (!resp.ok) throw new Error('Upload failed')
                    await resp.json()
                    alert('File ingested for RAG context')
                    setFile(null)
                  } catch (err) {
                    console.error(err)
                    alert('Error ingesting file')
                  } finally {
                    setIsUploading(false)
                  }
                }}
                disabled={isUploading}
                className="rounded-md bg-slate-200 px-3 py-1.5 text-xs font-medium text-slate-800 hover:bg-slate-300 disabled:cursor-not-allowed disabled:bg-slate-100"
              >
                {isUploading ? 'Uploading…' : 'Ingest file'}
              </button>
            </div>
          </div>
          <div className="space-y-2">
            <h4 className="text-sm font-semibold text-slate-800">Ask a question</h4>
            <textarea
              rows={6}
              className="w-full rounded-md border border-slate-300 p-2 text-sm focus:border-slate-500 focus:outline-none"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Your question about the material..."
            />
            <button
              onClick={ask}
              className="rounded-md bg-emerald-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-500"
            >
              Ask
            </button>
            {answer && (
              <div className="mt-3 rounded-md bg-slate-50 p-2 text-sm text-slate-800 whitespace-pre-wrap">
                <h4 className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Answer
                </h4>
                <p>{answer}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
