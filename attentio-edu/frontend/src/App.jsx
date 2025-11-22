import { Link, Route, Routes, useLocation } from 'react-router-dom'
import FocusPage from './pages/FocusPage'
import DashboardPage from './pages/DashboardPage'
import StudyAssistantPage from './pages/StudyAssistantPage'

function NavLink({ to, label }) {
  const location = useLocation()
  const active = location.pathname === to
  return (
    <Link
      to={to}
      className={`rounded-md px-3 py-1 text-sm font-medium transition-colors ${
        active
          ? 'bg-slate-900 text-white'
          : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
      }`}
    >
      {label}
    </Link>
  )
}

export default function App() {
  return (
    <div className="min-h-screen bg-slate-50">
      <nav className="flex items-center justify-between border-b bg-white px-6 py-3 shadow-sm">
        <div className="text-lg font-semibold tracking-tight text-slate-900">AttentioEdu</div>
        <div className="flex items-center gap-2">
          <NavLink to="/focus" label="Focus" />
          <NavLink to="/dashboard" label="Dashboard" />
          <NavLink to="/study-assistant" label="Study Assistant" />
        </div>
      </nav>
      <main className="mx-auto max-w-6xl px-4 py-6">
        <Routes>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/focus" element={<FocusPage />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/study-assistant" element={<StudyAssistantPage />} />
        </Routes>
      </main>
    </div>
  )
}
