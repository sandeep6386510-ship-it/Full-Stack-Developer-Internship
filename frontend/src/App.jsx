import { useCallback, useEffect, useMemo, useState } from "react";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
async function request(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: { "Content-Type": "application/json", ...options.headers }
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(payload.message || `Request failed (${response.status})`);
  return payload;
}

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [saving, setSaving] = useState(false);
  const [filter, setFilter] = useState("all");

  const loadTasks = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const result = await request("/tasks");
      setTasks(result.data || []);
    } catch (err) { setError(err.message || "Unable to load tasks. Check that the API server is running."); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { loadTasks(); }, [loadTasks]);

  const addTask = async (event) => {
    event.preventDefault();
    if (!title.trim()) return;
    setSaving(true); setError("");
    try {
      const result = await request("/tasks", { method: "POST", body: JSON.stringify({ title, description }) });
      setTasks(current => [result.data, ...current]); setTitle(""); setDescription("");
    } catch (err) { setError(err.message); }
    finally { setSaving(false); }
  };

  const toggleTask = async (task) => {
    setError("");
    try {
      const result = await request(`/tasks/${task.id}`, { method: "PATCH", body: JSON.stringify({ completed: !task.completed }) });
      setTasks(current => current.map(item => item.id === task.id ? result.data : item));
    } catch (err) { setError(err.message); }
  };

  const editTask = async (task) => {
    const nextTitle = window.prompt("Update task title:", task.title);
    if (nextTitle === null || !nextTitle.trim()) return;
    setError("");
    try {
      const result = await request(`/tasks/${task.id}`, { method: "PATCH", body: JSON.stringify({ title: nextTitle }) });
      setTasks(current => current.map(item => item.id === task.id ? result.data : item));
    } catch (err) { setError(err.message); }
  };

  const deleteTask = async (id) => {
    if (!window.confirm("Delete this task?")) return;
    setError("");
    try { await request(`/tasks/${id}`, { method: "DELETE" }); setTasks(current => current.filter(item => item.id !== id)); }
    catch (err) { setError(err.message); }
  };

  const visibleTasks = useMemo(() => tasks.filter(task => filter === "all" || (filter === "active" ? !task.completed : task.completed)), [tasks, filter]);
  const completed = tasks.filter(task => task.completed).length;

  return <main className="app-shell">
    <header className="topbar"><a className="brand" href="#"><span className="brand-mark">F</span> FocusFlow</a><span className="top-note">STUDENT PRODUCTIVITY</span></header>
    <section className="hero">
      <div><p className="eyebrow">YOUR PERSONAL WORKSPACE</p><h1>Make today<br/><span>count.</span></h1><p className="hero-copy">Plan your work, stay focused, and make progress one task at a time.</p></div>
      <div className="hero-orb" aria-hidden="true"><span>✦</span></div>
    </section>
    <section className="stats" aria-label="Task statistics">
      <article className="stat-card"><span>Total tasks</span><strong>{tasks.length}</strong></article>
      <article className="stat-card"><span>Completed</span><strong>{completed}</strong></article>
      <article className="stat-card"><span>Remaining</span><strong>{tasks.length - completed}</strong></article>
    </section>
    <section className="content-grid">
      <form className="panel add-panel" onSubmit={addTask}>
        <div className="section-heading"><div><p className="eyebrow">GET IT OUT OF YOUR HEAD</p><h2>Add a task</h2></div><span className="plus-icon">＋</span></div>
        <label htmlFor="task-title">Task name</label><input id="task-title" value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g. Finish project documentation" required maxLength={100}/>
        <label htmlFor="task-description">Description <span className="optional">(optional)</span></label><textarea id="task-description" value={description} onChange={e => setDescription(e.target.value)} placeholder="Add a few details..." rows="3"/>
        <button className="primary-btn" disabled={saving || !title.trim()}>{saving ? "Adding..." : "Add task"} <span>↗</span></button>
      </form>
      <section className="panel tasks-panel">
        <div className="section-heading"><div><p className="eyebrow">SMALL STEPS, BIG RESULTS</p><h2>Your tasks</h2></div><button className="refresh-btn" onClick={loadTasks} title="Refresh tasks" aria-label="Refresh tasks">↻</button></div>
        <div className="filters" role="group" aria-label="Filter tasks">{["all","active","completed"].map(value => <button key={value} className={filter === value ? "filter active-filter" : "filter"} onClick={() => setFilter(value)}>{value[0].toUpperCase()+value.slice(1)}</button>)}</div>
        {error && <div className="error-box" role="alert"><span>⚠</span><div><strong>Something went wrong</strong><p>{error}</p><button onClick={loadTasks}>Try again</button></div></div>}
        {loading ? <div className="loading" role="status"><span className="spinner"/> Loading your tasks...</div> :
          visibleTasks.length === 0 ? <div className="empty-state"><span>✧</span><strong>{filter === "all" ? "A clear space to start." : "Nothing here yet."}</strong><p>{filter === "all" ? "Add your first task and build some momentum." : "Try another filter or add a new task."}</p></div> :
          <ul className="task-list">{visibleTasks.map(task => <li className={task.completed ? "task-item is-done" : "task-item"} key={task.id}>
            <button className="check-btn" onClick={() => toggleTask(task)} aria-label={task.completed ? "Mark as active" : "Mark as completed"}>{task.completed ? "✓" : ""}</button>
            <div className="task-copy"><strong>{task.title}</strong>{task.description && <p>{task.description}</p>}</div>
            <div className="task-actions"><button onClick={() => editTask(task)} aria-label="Edit task" title="Edit">✎</button><button onClick={() => deleteTask(task.id)} aria-label="Delete task" title="Delete">×</button></div>
          </li>)}</ul>}
      </section>
    </section>
    <footer>FOCUSFLOW <span>•</span> Built with React & Express REST API</footer>
  </main>;
}
