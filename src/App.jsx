import { useState, useEffect, useRef } from 'react'
import './App.css'

const EMPTY_FORM = {
  date: '',
  gym: '',
  climbType: 'Boulder',
  grade: '',
  attempts: 1,
  completed: true,
  notes: '',
}

function App() {
  const [sessions, setSessions] = useState(() => {
    const saved = localStorage.getItem('climbing-sessions')
    return saved ? JSON.parse(saved) : []
  })
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const fileInputRef = useRef(null)

  useEffect(() => {
    localStorage.setItem('climbing-sessions', JSON.stringify(sessions))
  }, [sessions])

  function handleChange(e) {
    const { name, value, type, checked } = e.target
    setForm(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }))
  }

  function openAddForm() {
    setForm(EMPTY_FORM)
    setEditingId(null)
    setShowForm(true)
  }

  function openEditForm(session) {
    setForm(session)
    setEditingId(session.id)
    setShowForm(true)
  }

  function handleDelete(id) {
    setSessions(prev => prev.filter(s => s.id !== id))
  }

  function handleSubmit(e) {
    e.preventDefault()
    if (editingId === null) {
      setSessions(prev => [{ ...form, id: Date.now() }, ...prev])
    } else {
      setSessions(prev =>
        prev.map(s => (s.id === editingId ? { ...form, id: editingId } : s))
      )
    }
    setShowForm(false)
    setEditingId(null)
  }

  function handleCancel() {
    setShowForm(false)
    setEditingId(null)
  }

  function handleImportClick() {
    fileInputRef.current.click()
  }

  function handleFileChange(e) {
    const file = e.target.files[0]
    const input = e.target
    if (!file) return

    const reader = new FileReader()

    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target.result)

        if (!Array.isArray(parsed)) {
          alert('Invalid file: expected a list of climbing sessions.')
          return
        }

        const isValid = parsed.every(
          item => item !== null && typeof item === 'object' && 'date' in item && 'gym' in item
        )

        if (!isValid) {
          alert('Invalid file: some sessions are missing required fields (date, gym).')
          return
        }

        const message = sessions.length > 0
          ? `Replace your ${sessions.length} existing session${sessions.length === 1 ? '' : 's'} with ${parsed.length} from this file?`
          : `Import ${parsed.length} session${parsed.length === 1 ? '' : 's'} from this file?`

        if (window.confirm(message)) {
          setSessions(parsed)
        }
      } catch {
        alert('Could not read the file. Make sure it is a valid climbing log backup.')
      }

      input.value = ''
    }

    reader.readAsText(file)
  }

  function exportToJSON() {
    const date = new Date().toISOString().split('T')[0]
    const blob = new Blob([JSON.stringify(sessions, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `climbing-log-backup-${date}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="app">
      <input
        type="file"
        accept=".json"
        ref={fileInputRef}
        onChange={handleFileChange}
        style={{ display: 'none' }}
      />

      <header className="app-header">
        <h1>Climbing Log</h1>
        {!showForm && (
          <div className="header-actions">
            <button className="btn-secondary" onClick={handleImportClick}>Import</button>
            {sessions.length > 0 && (
              <button className="btn-secondary" onClick={exportToJSON}>Export</button>
            )}
            <button onClick={openAddForm}>+ Add Session</button>
          </div>
        )}
      </header>

      {showForm && (
        <form onSubmit={handleSubmit} className="session-form">
          <label>
            Date
            <input
              type="date"
              name="date"
              value={form.date}
              onChange={handleChange}
              required
            />
          </label>

          <label>
            Gym
            <input
              type="text"
              name="gym"
              value={form.gym}
              onChange={handleChange}
              placeholder="e.g. Boulder World"
              required
            />
          </label>

          <label>
            Climb Type
            <select name="climbType" value={form.climbType} onChange={handleChange}>
              <option>Boulder</option>
              <option>Top Rope</option>
              <option>Lead</option>
            </select>
          </label>

          <label>
            Grade
            <input
              type="text"
              name="grade"
              value={form.grade}
              onChange={handleChange}
              placeholder="e.g. V3 or 5.10a"
            />
          </label>

          <label>
            Attempts
            <input
              type="number"
              name="attempts"
              value={form.attempts}
              onChange={handleChange}
              min="1"
            />
          </label>

          <label className="checkbox-label">
            <input
              type="checkbox"
              name="completed"
              checked={form.completed}
              onChange={handleChange}
            />
            Completed
          </label>

          <label>
            Notes
            <textarea
              name="notes"
              value={form.notes}
              onChange={handleChange}
              placeholder="How did it go?"
            />
          </label>

          <div className="form-actions">
            <button type="submit">{editingId ? 'Save Changes' : 'Add Session'}</button>
            <button type="button" className="btn-secondary" onClick={handleCancel}>
              Cancel
            </button>
          </div>
        </form>
      )}

      {sessions.length === 0 && !showForm && (
        <p className="empty-state">No sessions yet. Tap "+ Add Session" to log your first climb.</p>
      )}

      <ul className="session-list">
        {sessions.map(session => (
          <li key={session.id} className="session-card">
            <div className="session-header">
              <span className="session-date">{session.date}</span>
              <span className="session-type">{session.climbType}</span>
            </div>
            <div className="session-gym">{session.gym}</div>
            <div className="session-details">
              {session.grade && <span>Grade: {session.grade}</span>}
              <span>Attempts: {session.attempts}</span>
              <span>{session.completed ? '✓ Completed' : '✗ Not completed'}</span>
            </div>
            {session.notes && <p className="session-notes">{session.notes}</p>}
            <div className="card-actions">
              <button className="btn-secondary" onClick={() => openEditForm(session)}>Edit</button>
              <button className="btn-danger" onClick={() => handleDelete(session.id)}>Delete</button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default App
