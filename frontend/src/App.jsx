import { useEffect, useState } from "react";
import axios from "axios";
import { LayoutDashboard, CheckSquare, Clock, CircleCheck, Plus, Search, LogOut, Menu, X, Trash2, Check, ListTodo, Zap, ArrowUpRight, CalendarDays, LoaderCircle } from "lucide-react";

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api" });
api.interceptors.request.use(config => {
  const token = localStorage.getItem("devflow_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

const initialForm = { title: "", description: "", priority: "medium", status: "todo" };

export default function App() {
  const [user, setUser] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState({ total: 0, todo: 0, inProgress: 0, completed: 0 });
  const [loading, setLoading] = useState(true);
  const [authLoading, setAuthLoading] = useState(false);
  const [authMode, setAuthMode] = useState("login");
  const [authForm, setAuthForm] = useState({ name: "", email: "", password: "" });
  const [taskForm, setTaskForm] = useState(initialForm);
  const [showForm, setShowForm] = useState(false);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [mobileMenu, setMobileMenu] = useState(false);

  const notify = message => { setNotice(message); setTimeout(() => setNotice(""), 2800); };

  const loadDashboard = async () => {
    try {
      const [taskRes, statsRes] = await Promise.all([api.get("/tasks"), api.get("/tasks/stats")]);
      setTasks(taskRes.data.tasks);
      setStats(statsRes.data.stats);
    } catch (err) {
      if (err.response?.status === 401) logout();
      else setError(err.response?.data?.message || "Unable to load dashboard");
    }
  };

  useEffect(() => {
    const token = localStorage.getItem("devflow_token");
    if (!token) { setLoading(false); return; }
    api.get("/auth/me").then(res => setUser(res.data.user)).catch(() => localStorage.removeItem("devflow_token")).finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (user) loadDashboard();
  }, [user]);

  const logout = () => {
    localStorage.removeItem("devflow_token");
    setUser(null);
    setTasks([]);
    setStats({ total: 0, todo: 0, inProgress: 0, completed: 0 });
  };

  const handleAuth = async e => {
    e.preventDefault();
    setError("");
    setAuthLoading(true);
    try {
      const endpoint = authMode === "login" ? "/auth/login" : "/auth/register";
      const res = await api.post(endpoint, authForm);
      localStorage.setItem("devflow_token", res.data.token);
      setUser(res.data.user);
    } catch (err) {
      setError(err.response?.data?.message || "Authentication failed");
    } finally {
      setAuthLoading(false);
    }
  };

  const createTask = async e => {
    e.preventDefault();
    setError("");
    try {
      await api.post("/tasks", taskForm);
      setTaskForm(initialForm);
      setShowForm(false);
      await loadDashboard();
      notify("Task created successfully");
    } catch (err) {
      setError(err.response?.data?.message || "Could not create task");
    }
  };

  const updateTask = async (id, data) => {
    try {
      await api.patch(`/tasks/${id}`, data);
      await loadDashboard();
      notify("Task updated");
    } catch (err) {
      setError(err.response?.data?.message || "Could not update task");
    }
  };

  const deleteTask = async id => {
    if (!window.confirm("Delete this task permanently?")) return;
    try {
      await api.delete(`/tasks/${id}`);
      await loadDashboard();
      notify("Task deleted");
    } catch (err) {
      setError(err.response?.data?.message || "Could not delete task");
    }
  };

  const filteredTasks = tasks.filter(task => (filter === "all" || task.status === filter) && `${task.title} ${task.description}`.toLowerCase().includes(search.toLowerCase()));

  if (loading) return <div className="loading-screen"><LoaderCircle className="spin" size={32} /><p>Loading DevFlow...</p></div>;

  if (!user) return (
    <main className="auth-screen">
      <div className="auth-brand"><div className="brand-icon"><Zap size={24} /></div><span>Dev<span className="accent">Flow</span></span></div>
      <section className="auth-card">
        <div className="auth-icon"><LayoutDashboard size={25} /></div>
        <p className="eyebrow">YOUR WORKSPACE</p>
        <h1>{authMode === "login" ? "Welcome back" : "Create your account"}</h1>
        <p className="muted">{authMode === "login" ? "Sign in to continue managing your projects." : "Start organizing your work with DevFlow."}</p>
        <form onSubmit={handleAuth}>
          {authMode === "register" && <label>Full name<input required minLength="2" placeholder="Your name" value={authForm.name} onChange={e => setAuthForm({ ...authForm, name: e.target.value })} /></label>}
          <label>Email address<input required type="email" placeholder="you@example.com" value={authForm.email} onChange={e => setAuthForm({ ...authForm, email: e.target.value })} /></label>
          <label>Password<input required minLength="6" type="password" placeholder="At least 6 characters" value={authForm.password} onChange={e => setAuthForm({ ...authForm, password: e.target.value })} /></label>
          {error && <p className="error">{error}</p>}
          <button className="primary-btn full-btn" disabled={authLoading}>{authLoading ? "Please wait..." : authMode === "login" ? "Sign in" : "Create account"} <ArrowUpRight size={17} /></button>
        </form>
        <p className="switch-auth">{authMode === "login" ? "New to DevFlow?" : "Already have an account?"} <button onClick={() => { setAuthMode(authMode === "login" ? "register" : "login"); setError(""); }}> {authMode === "login" ? "Create account" : "Sign in"}</button></p>
      </section>
      <p className="auth-footer">Built for people who get things done.</p>
    </main>
  );

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileMenu ? "sidebar-open" : ""}`}>
        <div className="side-brand"><div className="brand-icon"><Zap size={21} /></div><span>Dev<span className="accent">Flow</span></span><button className="mobile-close" onClick={() => setMobileMenu(false)}><X /></button></div>
        <p className="nav-label">WORKSPACE</p>
        <button className="nav-item active"><LayoutDashboard size={18} /> Overview</button>
        <button className="nav-item" onClick={() => { setFilter("all"); setMobileMenu(false); }}><CheckSquare size={18} /> All tasks <span className="nav-count">{stats.total}</span></button>
        <button className="nav-item" onClick={() => { setFilter("in-progress"); setMobileMenu(false); }}><Clock size={18} /> In progress</button>
        <button className="nav-item" onClick={() => { setFilter("completed"); setMobileMenu(false); }}><CircleCheck size={18} /> Completed</button>
        <div className="sidebar-bottom">
          <div className="profile"><div className="avatar">{user.name.charAt(0).toUpperCase()}</div><div className="profile-info"><strong>{user.name}</strong><span>{user.email}</span></div><button title="Sign out" onClick={logout}><LogOut size={17} /></button></div>
        </div>
      </aside>
      {mobileMenu && <div className="mobile-overlay" onClick={() => setMobileMenu(false)} />}
      <main className="main-content">
        <header className="topbar"><button className="mobile-menu" onClick={() => setMobileMenu(true)}><Menu /></button><div className="breadcrumb">Workspace <span>/</span> <strong>Overview</strong></div><div className="topbar-right"><span className="live-dot"></span><span>Workspace active</span><div className="avatar small-avatar">{user.name.charAt(0).toUpperCase()}</div></div></header>
        <div className="content">
          <div className="welcome-row"><div><p className="eyebrow">YOUR DASHBOARD</p><h1>Good to see you, {user.name.split(" ")[0]} <span className="wave">✦</span></h1><p className="muted">Here's what's happening with your tasks today.</p></div><button className="primary-btn" onClick={() => { setShowForm(!showForm); setError(""); }}><Plus size={18} /> New task</button></div>
          {error && <div className="error-banner">{error}<button onClick={() => setError("")}>Dismiss</button></div>}
          <section className="stats-grid">
            <StatCard title="Total tasks" value={stats.total} icon={<ListTodo />} color="blue" note="All your tasks" />
            <StatCard title="To do" value={stats.todo} icon={<CalendarDays />} color="purple" note="Waiting to start" />
            <StatCard title="In progress" value={stats.inProgress} icon={<Clock />} color="orange" note="Currently working" />
            <StatCard title="Completed" value={stats.completed} icon={<CircleCheck />} color="green" note="Successfully done" />
          </section>
          {showForm && <section className="task-form-card"><div className="section-heading"><div><p className="eyebrow">NEW ITEM</p><h2>Create a task</h2></div><button className="icon-btn" onClick={() => setShowForm(false)}><X /></button></div><form onSubmit={createTask} className="task-form"><label>Task title<input required maxLength="120" placeholder="What needs to be done?" value={taskForm.title} onChange={e => setTaskForm({ ...taskForm, title: e.target.value })} /></label><label>Description<textarea maxLength="1000" placeholder="Add some details..." value={taskForm.description} onChange={e => setTaskForm({ ...taskForm, description: e.target.value })} /></label><div className="form-row"><label>Priority<select value={taskForm.priority} onChange={e => setTaskForm({ ...taskForm, priority: e.target.value })}><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option></select></label><label>Status<select value={taskForm.status} onChange={e => setTaskForm({ ...taskForm, status: e.target.value })}><option value="todo">To do</option><option value="in-progress">In progress</option><option value="completed">Completed</option></select></label></div><button className="primary-btn" type="submit"><Plus size={17} /> Create task</button></form></section>}
          <section className="tasks-section">
            <div className="section-heading"><div><p className="eyebrow">YOUR WORK</p><h2>Task management</h2></div><div className="task-tools"><div className="search-box"><Search size={17} /><input placeholder="Search tasks..." value={search} onChange={e => setSearch(e.target.value)} /></div></div></div>
            <div className="filter-tabs">{[["all","All tasks"],["todo","To do"],["in-progress","In progress"],["completed","Completed"]].map(([key,label]) => <button key={key} className={filter === key ? "filter-active" : ""} onClick={() => setFilter(key)}>{label} <span>{key === "all" ? stats.total : tasks.filter(t => t.status === key).length}</span></button>)}</div>
            {filteredTasks.length === 0 ? <div className="empty-state"><div className="empty-icon"><CheckSquare size={27} /></div><h3>{search ? "No matching tasks" : "Nothing here yet"}</h3><p>{search ? "Try a different search term." : "Create your first task and get things moving."}</p>{!search && <button className="primary-btn" onClick={() => setShowForm(true)}><Plus size={17} /> Create your first task</button>}</div> : <div className="task-list">{filteredTasks.map(task => <article className="task-card" key={task._id}><div className={`task-status-icon ${task.status}`}><CheckSquare size={19} /></div><div className="task-details"><h3>{task.title}</h3><p>{task.description || "No description provided."}</p><div className="task-meta"><span className={`priority ${task.priority}`}>{task.priority} priority</span><span className={`status-label ${task.status}`}>{task.status === "in-progress" ? "In progress" : task.status === "todo" ? "To do" : "Completed"}</span><span className="task-date">{new Date(task.createdAt).toLocaleDateString()}</span></div></div><div className="task-actions"><select aria-label="Change task status" value={task.status} onChange={e => updateTask(task._id, { status: e.target.value })}><option value="todo">To do</option><option value="in-progress">In progress</option><option value="completed">Completed</option></select><button className="icon-btn delete-btn" title="Delete task" onClick={() => deleteTask(task._id)}><Trash2 size={17} /></button></div></article>)}</div>}
          </section>
          <footer className="footer">DevFlow <span>•</span> Built with MERN stack <span>•</span> {new Date().getFullYear()}</footer>
        </div>
      </main>
      {notice && <div className="toast"><Check size={18} /> {notice}</div>}
    </div>
  );
}

function StatCard({ title, value, icon, color, note }) {
  return <article className="stat-card"><div className="stat-top"><span>{title}</span><div className={`stat-icon ${color}`}>{icon}</div></div><strong className="stat-value">{value}</strong><span className="stat-note">{note}</span></article>;
}
