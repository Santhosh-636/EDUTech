import React from 'react'

export function AttentionBadge({ score, live = false, size = 'md' }) {
  const value = typeof score === 'number' ? score : null
  let color = 'bg-slate-600'
  if (value !== null) {
    if (value >= 75) color = 'bg-[var(--success)]'
    else if (value >= 50) color = 'bg-[var(--warn)]'
    else color = 'bg-[var(--danger)]'
  }

  const padding = size === 'sm' ? 'px-2 py-0.5 text-[10px]' : 'px-3 py-1 text-xs'

  return (
    <div
      className={`inline-flex items-center gap-2 rounded-full bg-slate-900/70 ${padding}`}
      aria-label={`Attention score ${value ?? 'unknown'}`}
    >
      <span className={`h-2 w-2 rounded-full ${color}`} />
      <span>{value != null ? `${value.toFixed(0)}%` : '\u2014'}</span>
      {live && (
        <span className="text-[9px] text-[var(--muted)]">Live</span>
      )}
    </div>
  )
}
