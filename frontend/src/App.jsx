import { useEffect, useMemo, useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { CheckSquare, Plus, Search, LogOut, Trash2, Pencil, X, ListTodo, Clock3, CheckCircle2, AlertCircle } from 'lucide-react'
import api from './api'

const emptyForm = { title: '', description: '', status: 'TODO', priority: 'MEDIUM', dueDate: '', assignedToEmail: '' }
function App() {
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('user') || 'null'))
  const [mode, setMode] = useState('login')
  const [auth, setAuth] = useState({ name: '', email: '', password: '' })
  const [tasks, setTasks] = useState([])
  const [users, setUsers] = useState([])
  const [filter, setFilter] = useState('ALL')
  const [query, setQuery] = useState('')
  const [modal, setModal] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const navigate = useNavigate()

  const logout = () => { localStorage.clear(); setUser(null); setTasks([]); setUsers([]) }
  const load = async () => {
    try {
      const [taskRes, userRes] = await Promise.all([api.get('/tasks'), api.get('/users')])
      setTasks(taskRes.data); setUsers(userRes.data)
    } catch (e) { setError(e.response?.data?.detail || e.response?.data?.message || 'Could not load data. Please sign in again.') }
  }
  useEffect(() => { if (user) load() }, [user])
  const visible = useMemo(() => tasks.filter(t =>
    (filter === 'ALL' || t.status === filter) &&
    `${t.title} ${t.description || ''}`.toLowerCase().includes(query.toLowerCase())
  ), [tasks, filter, query])
  const counts = { total: tasks.length, todo: tasks.filter(t => t.status === 'TODO').length,
    progress: tasks.filter(t => t.status === 'IN_PROGRESS').length, done: tasks.filter(t => t.status === 'DONE').length }

  const authenticate = async e => {
    e.preventDefault(); setError(''); setBusy(true)
    try {
      const endpoint = mode === 'login' ? '/auth/login' : '/auth/register'
      const payload = mode === 'login' ? { email: auth.email, password: auth.password } : auth
      const { data } = await api.post(endpoint, payload)
      localStorage.setItem('token', data.token)
      localStorage.setItem('user', JSON.stringify({ id: data.id, name: data.name, email: data.email }))
      setUser({ id: data.id, name: data.name, email: data.email })
    } catch (e) { setError(e.response?.data?.message || 'Authentication failed. Check your details.') }
    finally { setBusy(false) }
  }
  const openNew = () => { setEditing(null); setForm(emptyForm); setError(''); setModal(true) }
  const openEdit = t => { setEditing(t.id); setForm({ title:t.title, description:t.description || '', status:t.status, priority:t.priority, dueDate:t.dueDate || '', assignedToEmail:t.assignedTo || '' }); setError(''); setModal(true) }
  const saveTask = async e => {
    e.preventDefault(); setError('')
    try {
      const payload = { ...form, dueDate: form.dueDate || null, assignedToEmail: form.assignedToEmail || null }
      if (editing) await api.put(`/tasks/${editing}`, payload)
      else await api.post('/tasks', payload)
      setModal(false); await load()
    } catch (e) { setError(e.response?.data?.message || 'Could not save task.') }
  }
  const deleteTask = async id => {
    if (!window.confirm('Delete this task?')) return
    try { await api.delete(`/tasks/${id}`); await load() }
    catch (e) { setError(e.response?.data?.message || 'Could not delete task.') }
  }

  if (!user) return <main className="auth-page"><section className="auth-card">
    <div className="brand"><span className="brand-icon"><CheckSquare /></span><span>TaskFlow</span></div>
    <p className="eyebrow">YOUR WORKSPACE</p><h1>{mode === 'login' ? 'Welcome back' : 'Create your account'}</h1>
    <p className="muted">{mode === 'login' ? 'Sign in to manage your tasks.' : 'Get organized and work smarter.'}</p>
    <form onSubmit={authenticate} className="form-stack">
      {mode === 'register' && <label>Full name<input required value={auth.name} onChange={e=>setAuth({...auth,name:e.target.value})} placeholder="Your name" /></label>}
      <label>Email address<input required type="email" value={auth.email} onChange={e=>setAuth({...auth,email:e.target.value})} placeholder="you@example.com" /></label>
      <label>Password<input required minLength="6" type="password" value={auth.password} onChange={e=>setAuth({...auth,password:e.target.value})} placeholder="At least 6 characters" /></label>
      {error && <p className="error">{error}</p>}
      <button className="primary full" disabled={busy}>{busy ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Create account'}</button>
    </form>
    <p className="switch">{mode === 'login' ? "Don't have an account?" : 'Already registered?'} <button onClick={()=>{setMode(mode==='login'?'register':'login');setError('')}}>{mode==='login'?'Create one':'Sign in'}</button></p>
  </section></main>

  return <div className="app-shell">
    <aside className="sidebar"><div className="brand"><span className="brand-icon"><CheckSquare /></span><span>TaskFlow</span></div>
      <div className="side-label">WORKSPACE</div><button className="nav-active"><ListTodo size={18}/> My tasks</button>
      <div className="sidebar-bottom"><div className="avatar">{user.name?.[0]?.toUpperCase()}</div><div className="profile"><b>{user.name}</b><small>{user.email}</small></div><button className="icon-btn" title="Sign out" onClick={logout}><LogOut size={18}/></button></div>
    </aside>
    <main className="main">
      <header className="topbar"><div><p className="eyebrow">OVERVIEW</p><h1>My tasks</h1></div><button className="primary" onClick={openNew}><Plus size={18}/> New task</button></header>
      {error && <div className="notice">{error}<button onClick={()=>setError('')}><X size={16}/></button></div>}
      <section className="stats">
        <Stat icon={<ListTodo/>} label="Total tasks" value={counts.total}/>
        <Stat icon={<AlertCircle/>} label="To do" value={counts.todo}/>
        <Stat icon={<Clock3/>} label="In progress" value={counts.progress}/>
        <Stat icon={<CheckCircle2/>} label="Completed" value={counts.done}/>
      </section>
      <section className="toolbar"><div className="filters">{['ALL','TODO','IN_PROGRESS','DONE'].map(s=><button key={s} className={filter===s?'filter active':'filter'} onClick={()=>setFilter(s)}>{s==='ALL'?'All tasks':s==='TODO'?'To do':s==='IN_PROGRESS'?'In progress':'Completed'}</button>)}</div>
        <div className="search"><Search size={17}/><input placeholder="Search tasks..." value={query} onChange={e=>setQuery(e.target.value)}/></div></section>
      <section className="task-list">{visible.length ? visible.map(t=><article className="task-card" key={t.id}>
        <div className="task-main"><div className="task-title-row"><h3>{t.title}</h3><span className={`priority ${t.priority.toLowerCase()}`}>{t.priority}</span></div>
          <p>{t.description || 'No description provided.'}</p><div className="task-meta"><span className={`status ${t.status.toLowerCase()}`}>{t.status.replace('_',' ')}</span>{t.dueDate && <span>Due {t.dueDate}</span>}{t.assignedTo && <span>Assigned to {t.assignedTo}</span>}</div></div>
        <div className="task-actions"><button className="icon-btn" title="Edit task" onClick={()=>openEdit(t)}><Pencil size={17}/></button>{t.createdBy===user.name && <button className="icon-btn danger" title="Delete task" onClick={()=>deleteTask(t.id)}><Trash2 size={17}/></button>}</div>
      </article>) : <div className="empty"><CheckSquare size={36}/><h3>No tasks found</h3><p>Create a task or change your search/filter.</p><button className="primary" onClick={openNew}><Plus size={17}/> Create task</button></div>}</section>
    </main>
    {modal && <div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)setModal(false)}}><section className="modal">
      <div className="modal-head"><div><p className="eyebrow">{editing?'UPDATE':'GET ORGANIZED'}</p><h2>{editing?'Edit task':'Create a task'}</h2></div><button className="icon-btn" onClick={()=>setModal(false)}><X/></button></div>
      <form onSubmit={saveTask} className="form-stack">
        <label>Task title<input required maxLength="180" value={form.title} onChange={e=>setForm({...form,title:e.target.value})} placeholder="e.g. Prepare project documentation"/></label>
        <label>Description<textarea rows="3" value={form.description} onChange={e=>setForm({...form,description:e.target.value})} placeholder="Add some details..."/></label>
        <div className="two-col"><label>Status<select value={form.status} onChange={e=>setForm({...form,status:e.target.value})}><option value="TODO">To do</option><option value="IN_PROGRESS">In progress</option><option value="DONE">Done</option></select></label>
        <label>Priority<select value={form.priority} onChange={e=>setForm({...form,priority:e.target.value})}><option>LOW</option><option>MEDIUM</option><option>HIGH</option></select></label></div>
        <div className="two-col"><label>Due date<input type="date" value={form.dueDate} onChange={e=>setForm({...form,dueDate:e.target.value})}/></label>
        <label>Assign to<select value={form.assignedToEmail} onChange={e=>setForm({...form,assignedToEmail:e.target.value})}><option value="">Unassigned</option>{users.map(u=><option key={u.id} value={u.email}>{u.name} ({u.email})</option>)}</select></label></div>
        {error && <p className="error">{error}</p>}<div className="modal-actions"><button type="button" className="secondary" onClick={()=>setModal(false)}>Cancel</button><button className="primary">{editing?'Save changes':'Create task'}</button></div>
      </form>
    </section></div>}
  </div>
}
function Stat({icon,label,value}) { return <div className="stat-card"><span className="stat-icon">{icon}</span><div><p>{label}</p><strong>{value}</strong></div></div> }
export default App
