import React, { useState } from 'react'
import { AttentionBadge } from './AttentionBadge'

export function LeftSidebar({ student, modules, onSelectModule, isLive, sessionScore }) {
  const [collapsed, setCollapsed] = useState(false)

  return (
    <aside
      className={`flex flex-col border-r border-slate-800 bg-[var(--surface)] text-[var(--text)] transition-all duration-200 ${
        collapsed ? 'w-16' : 'w-64'
      }`}
      aria-label="Sidebar"
    >
      <div className="flex items-center justify-between px-3 py-3">
        <button
          className="rounded-md p-1 text-xs text-[var(--muted)] hover:bg-slate-800"
          onClick={() => setCollapsed((c) => !c)}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? '\u203a' : '\u2039'}
        </button>
        {!collapsed && (
          <AttentionBadge score={sessionScore} live={isLive} size="sm" />
        )}
      </div>

      {!collapsed && (
        <div className="flex-1 space-y-4 overflow-y-auto px-3 pb-3 text-sm">
          <section aria-label="Student info">
            <p className="text-[10px] uppercase tracking-wide text-[var(--muted)]">Student</p>
            <div className="mt-1 flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-800 text-xs font-semibold">
                {student?.name?.[0] ?? '?'}
              </div>
              <div>
                <p className="text-xs font-medium">{student?.name ?? '\u2014'}</p>
                <p className="text-[10px] text-[var(--muted)]">ID: {student?.id ?? '\u2014'}</p>
              </div>
            </div>
          </section>

          <section aria-label="Course content">
            <p className="text-[10px] uppercase tracking-wide text-[var(--muted)]">Course Content</p>
            <div className="mt-1 space-y-1">
              {modules?.map((m) => (
                <button
                  key={m.id}
                  onClick={() => onSelectModule?.(m)}
                  className="flex w-full items-center justify-between rounded-lg bg-slate-900/60 px-2 py-1.5 text-left text-xs hover:bg-slate-800"
                >
                  <span>{m.title}</span>
                  {m.completed && (
                    <span className="text-[10px] text-[var(--success)]">\u2713</span>
                  )}
                </button>
              ))}
            </div>
          </section>

          <section aria-label="Progress link">
            <a
              href="/progress"
              className="inline-flex items-center gap-2 rounded-full bg-slate-900/70 px-3 py-1.5 text-xs font-medium text-[var(--accent)] hover:bg-slate-800"
            >
              <span>Progress</span>
              <span className="text-[10px] text-[var(--muted)]">\u2192</span>
            </a>
          </section>
        </div>
      )}
    </aside>
  )
}
