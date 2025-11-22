import React, { useState } from 'react'

const API_BASE = 'http://localhost:8000'

export default function DashboardPage() {
  const [studentId, setStudentId] = useState('student123')
  const [summary, setSummary] = useState(null)

  const loadSummary = async () => {
    const resp = await fetch(`${API_BASE}/dashboard/summary/${studentId}`)
    const data = await resp.json()
    setSummary(data)
  }

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-semibold text-slate-900">Dashboard</h2>
        <p className="text-xs text-slate-500">
          See how consistent the focus has been across sessions.
        </p>
      </div>
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm space-y-3">
        <div className="flex flex-wrap items-end gap-3 text-sm">
          <label className="flex items-center gap-2">
            <span className="text-slate-600">Student ID</span>
            <input
              className="h-8 rounded-md border border-slate-300 px-2 text-sm focus:border-slate-500 focus:outline-none"
              value={studentId}
              onChange={(e) => setStudentId(e.target.value)}
            />
          </label>
          <button
            onClick={loadSummary}
            className="rounded-md bg-slate-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-slate-800"
          >
            Load Summary
          </button>
        </div>
        {summary && (
          <div className="mt-3 grid gap-4 sm:grid-cols-2">
            <div className="rounded-lg bg-slate-50 p-3">
              <p className="text-xs text-slate-500">Total focus minutes</p>
              <p className="mt-1 text-2xl font-semibold text-emerald-600">
                {summary.total_focus_minutes.toFixed(2)}
              </p>
            </div>
            <div className="rounded-lg bg-slate-50 p-3">
              <p className="text-xs text-slate-500">Average attention</p>
              <p className="mt-1 text-2xl font-semibold text-sky-600">
                {(summary.average_attention * 100).toFixed(1)}%
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
