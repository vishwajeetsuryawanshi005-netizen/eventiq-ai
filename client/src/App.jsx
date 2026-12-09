import { useEffect, useState } from 'react'
import {
  AlertTriangle, ArrowRight, BadgeCheck,
  Banknote, CalendarDays, Check, CheckCircle2, ChefHat, ChevronDown,
  CircleHelp, ClipboardCheck, Clock3, CloudSun, Download, FileText,
  Gift, LayoutDashboard, ListChecks, MapPin, Menu, Plus, Shield,
  Sparkles, Target, Users, Utensils, Wallet, X,
} from 'lucide-react'

const navigation = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'create', label: 'Create event', icon: Plus },
  { id: 'agents', label: 'AI agent room', icon: Sparkles },
  { id: 'schedule', label: 'Event schedule', icon: CalendarDays },
  { id: 'budget', label: 'Budget manager', icon: Wallet },
  { id: 'checklist', label: 'Checklist', icon: ListChecks },
  { id: 'guests', label: 'Food & guests', icon: Utensils },
  { id: 'decor', label: 'Decor & ideas', icon: Gift },
  { id: 'safety', label: 'Safety center', icon: Shield },
  { id: 'report', label: 'Final report', icon: FileText },
]

const today = new Date()
const initialDate = new Date(today.getTime() + 14 * 24 * 60 * 60 * 1000)
const minimumEventDate = today.toISOString().slice(0, 10)
const defaultEvent = {
  eventType: 'Birthday',
  date: initialDate.toISOString().slice(0, 10),
  guests: 60,
  budget: 120000,
  location: '',
  venueStyle: '',
  foodPreferences: '',
  duration: 5,
  requirements: '',
}

const venueInspirationGroups = [
  {
    title: 'Theme parties',
    description: 'Set the scene for a night that feels completely your own.',
    photos: [
      { title: 'Garden soirée', tag: 'OUTDOOR DINNER', description: 'A relaxed celebration under warm string lights.', image: '/venues/garden-soiree.jpg', alt: 'Guests gather under a pavilion lit with string lights.', source: 'Unsplash', href: 'https://unsplash.com/' },
      { title: 'Midnight masquerade', tag: 'BALLROOM GALA', description: 'A grand room, candle glow, and a little drama.', image: '/venues/grand-ballroom.jpg', alt: 'An elegant ballroom set with round tables and chandeliers.', source: 'Unsplash', href: 'https://unsplash.com/' },
      { title: 'Festival after dark', tag: 'NEON & MUSIC', description: 'Big color, live music, and an open-air dance floor.', image: '/venues/festival-night.jpg', alt: 'A festival crowd watches a purple-lit stage and fireworks.', source: 'Pexels', href: 'https://www.pexels.com/' },
      { title: 'Candlelight dinner', tag: 'INTIMATE RECEPTION', description: 'Floral table details and a warm, intimate dinner.', image: '/venues/candlelight-reception.jpg', alt: 'A candlelit reception table with a floral centerpiece.', source: 'Pexels', href: 'https://www.pexels.com/' },
    ],
  },
  {
    title: 'Destination weddings',
    description: 'A change of scenery for a celebration that feels like a getaway.',
    photos: [
      { title: 'Beachfront vows', tag: 'TROPICAL COAST', description: 'Say “I do” beside the ocean with the sand underfoot.', image: '/venues/beach-ceremony.jpg', alt: 'A seaside wedding ceremony set up on a white sand beach.', source: 'Pexels', href: 'https://www.pexels.com/' },
      { title: 'Island sunset', tag: 'GOLDEN HOUR', description: 'Palm silhouettes and a sunset ceremony by the water.', image: '/venues/tropical-sunset.jpg', alt: 'A couple silhouetted against a tropical palm-lined sunset.', source: 'Pexels', href: 'https://www.pexels.com/' },
      { title: 'Woodland vows', tag: 'GARDEN ESCAPE', description: 'A quiet outdoor ceremony surrounded by greenery.', image: '/venues/woodland-vows.jpg', alt: 'A couple holding a wedding bouquet in a leafy outdoor setting.', source: 'Unsplash', href: 'https://unsplash.com/' },
    ],
  },
]

function readStorage() {
  try {
    return JSON.parse(localStorage.getItem('eventiq-workspace')) || {}
  } catch {
    return {}
  }
}

function money(value) {
  return `₹${Number(value || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}`
}

function formatEventDate(value) {
  return value ? new Date(`${value}T12:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : 'Add an event date'
}

function Panel({ title, subtitle, action, children, className = '' }) {
  return (
    <section className={`panel ${className}`}>
      {(title || action) && (
        <div className="panel-heading">
          <div>
            {title && <h2>{title}</h2>}
            {subtitle && <p>{subtitle}</p>}
          </div>
          {action}
        </div>
      )}
      {children}
    </section>
  )
}

function EmptyState({ icon: Icon, title, description, onClick }) {
  return (
    <div className="empty-state">
      <span className="empty-icon"><Icon size={22} /></span>
      <h3>{title}</h3>
      <p>{description}</p>
      {onClick && <button className="button button-primary" onClick={onClick}><Plus size={16} /> Create an event</button>}
    </div>
  )
}

function App() {
  const [cached] = useState(readStorage)
  const [page, setPage] = useState('dashboard')
  const [event, setEvent] = useState(cached.event || defaultEvent)
  const [saved, setSaved] = useState({
    plan: cached.plan || null,
    checkedTasks: cached.checkedTasks || [],
    expenses: cached.expenses || [],
    attended: cached.attended || 0,
    consumed: cached.consumed || 0,
    contact: cached.contact || { name: '', phone: '' },
  })
  const [loading, setLoading] = useState(false)
  const [working, setWorking] = useState(false)
  const [error, setError] = useState('')
  const [showDemo, setShowDemo] = useState(false)
  const [expenseForm, setExpenseForm] = useState({ category: '', amount: '' })
  const [mobileMenu, setMobileMenu] = useState(false)

  useEffect(() => {
    localStorage.setItem('eventiq-workspace', JSON.stringify({ event, ...saved }))
  }, [event, saved])

  const plan = saved.plan
  const execution = plan?.execution
  const tasks = execution?.tasks || []
  const budgetItems = execution?.budgetBreakdown || []
  const spent = saved.expenses.reduce((total, item) => total + item.amount, 0)
  const planned = budgetItems.reduce((total, item) => total + Number(item.amount || 0), 0)
  const checklistProgress = tasks.length ? Math.round((saved.checkedTasks.length / tasks.length) * 100) : 0
  const budgetLeft = Number(event.budget || 0) - spent
  const servings = Number(execution?.foodEstimate?.servings || event.guests || 0)
  const remainingFood = Math.max(0, servings - saved.consumed)

  function updateEvent(field, value) {
    setEvent((previous) => ({ ...previous, [field]: value }))
  }

  function goTo(nextPage) {
    setPage(nextPage)
    setMobileMenu(false)
    setError('')
  }

  function chooseVenueIdea(idea) {
    setEvent((previous) => ({ ...previous, venueStyle: `${idea.group}: ${idea.title}` }))
    goTo('create')
  }

  async function generatePlan(mode = 'gemini') {
    setLoading(true)
    setWorking(true)
    setError('')
    setShowDemo(false)
    try {
      const response = await fetch('/api/events/plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ event, mode }),
      })
      const result = await response.json()
      if (!response.ok) {
        setShowDemo(Boolean(result.demoAvailable))
        throw new Error(result.error || 'The planning service could not generate a plan.')
      }
      setSaved((previous) => ({ ...previous, plan: result, checkedTasks: [], expenses: [], attended: 0, consumed: 0 }))
      goTo('agents')
    } catch (requestError) {
      if (mode === 'gemini') setShowDemo(true)
      setError(requestError.message || 'Could not reach the planning server. Start the server and try again.')
    } finally {
      setLoading(false)
      setWorking(false)
    }
  }

  function toggleTask(title) {
    setSaved((previous) => ({
      ...previous,
      checkedTasks: previous.checkedTasks.includes(title)
        ? previous.checkedTasks.filter((task) => task !== title)
        : [...previous.checkedTasks, title],
    }))
  }

  function addExpense(submitEvent) {
    submitEvent.preventDefault()
    const amount = Number(expenseForm.amount)
    if (!expenseForm.category.trim() || !Number.isFinite(amount) || amount <= 0) return
    setSaved((previous) => ({
      ...previous,
      expenses: [...previous.expenses, { category: expenseForm.category.trim(), amount }],
    }))
    setExpenseForm({ category: '', amount: '' })
  }

  function exportReport() {
    const report = {
      event,
      plan,
      budget: { total: Number(event.budget), planned, spent, remaining: budgetLeft },
      checklist: { completed: saved.checkedTasks, pending: tasks.filter((task) => !saved.checkedTasks.includes(task.title)) },
      attendance: { expected: Number(event.guests), arrived: saved.attended },
    }
    const file = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(file)
    const link = document.createElement('a')
    link.href = url
    link.download = `${(event.eventType || 'event').toLowerCase().replace(/\s+/g, '-')}-event-report.json`
    link.click()
    URL.revokeObjectURL(url)
  }

  const pageTitle = navigation.find((item) => item.id === page)?.label || 'Dashboard'

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileMenu ? 'sidebar-open' : ''}`}>
        <div className="brand">
          <div className="brand-mark"><Sparkles size={20} /></div>
          <div><span className="brand-name">eventiq<span>.</span></span><small>EVENT PLANNER</small></div>
          <button className="icon-button mobile-close" aria-label="Close menu" onClick={() => setMobileMenu(false)}><X size={18} /></button>
        </div>
        <div className="workspace-label">WORKSPACE</div>
        <nav className="side-nav" aria-label="Main navigation">
          {navigation.map(({ id, label, icon: Icon }) => (
            <button key={id} className={`nav-link ${page === id ? 'nav-active' : ''}`} onClick={() => goTo(id)}>
              <Icon size={17} strokeWidth={1.8} /><span>{label}</span>
              {id === 'agents' && plan && <span className="nav-indicator" />}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="help-card"><span className="help-icon"><CircleHelp size={17} /></span><div><b>Need a hand?</b><p>Your event, made easier.</p></div><ChevronDown size={15} /></div>
          <div className="profile"><div className="avatar">V</div><div className="profile-details"><strong>Event host</strong><span>Personal workspace</span></div><button className="icon-button" aria-label="Profile options"><ChevronDown size={16} /></button></div>
        </div>
      </aside>
      {mobileMenu && <button className="mobile-backdrop" aria-label="Close navigation" onClick={() => setMobileMenu(false)} />}
      <main className="main-area">
        <header className="topbar">
          <div className="topbar-left"><button className="icon-button mobile-menu-button" aria-label="Open menu" onClick={() => setMobileMenu(true)}><Menu size={20} /></button><div className="breadcrumbs">Workspace <span>/</span> <b>{pageTitle}</b></div></div>
          <div className="topbar-right"><span className="today-label"><span className="live-dot" />AI planning {plan?.mode === 'demo' ? 'demo mode' : 'workspace'}</span><button className="avatar avatar-small" title="Event host">V</button></div>
        </header>
        <div className="page-content">
          {page === 'dashboard' && (
            <Dashboard
              event={event} plan={plan} planned={planned} spent={spent} progress={checklistProgress}
              checkedTasks={saved.checkedTasks}
              onCreate={() => goTo('create')} onNavigate={goTo}
            />
          )}
          {page === 'create' && (
            <CreateEvent
              event={event} onChange={updateEvent} onGenerate={generatePlan} loading={loading}
              error={error} showDemo={showDemo}
            />
          )}
          {page === 'agents' && (
            <AgentRoom plan={plan} working={working} onCreate={() => goTo('create')} />
          )}
          {page === 'schedule' && <SchedulePage plan={plan} event={event} onCreate={() => goTo('create')} />}
          {page === 'budget' && (
            <BudgetPage
              event={event} items={budgetItems} planned={planned} spent={spent} remaining={budgetLeft}
              expenses={saved.expenses} form={expenseForm} setForm={setExpenseForm} onAdd={addExpense}
              onCreate={() => goTo('create')}
            />
          )}
          {page === 'checklist' && (
            <ChecklistPage tasks={tasks} checked={saved.checkedTasks} progress={checklistProgress}
              onToggle={toggleTask} onCreate={() => goTo('create')} />
          )}
          {page === 'guests' && (
            <GuestPage
              event={event} plan={plan} attended={saved.attended} consumed={saved.consumed}
              servings={servings} remainingFood={remainingFood}
              setAttended={(attended) => setSaved((previous) => ({ ...previous, attended: Math.max(0, attended) }))}
              setConsumed={(consumed) => setSaved((previous) => ({ ...previous, consumed: Math.max(0, consumed) }))}
              onCreate={() => goTo('create')}
            />
          )}
          {page === 'decor' && <DecorPage plan={plan} onCreate={() => goTo('create')} onSelectVenue={chooseVenueIdea} />}
          {page === 'safety' && (
            <SafetyPage
              event={event}
              contact={saved.contact}
              onContactChange={(field, value) => setSaved((previous) => ({
                ...previous,
                contact: { ...previous.contact, [field]: value },
              }))}
            />
          )}
          {page === 'report' && (
            <ReportPage
              event={event} plan={plan} spent={spent} planned={planned} remaining={budgetLeft}
              tasks={tasks} checked={saved.checkedTasks} onExport={exportReport}
              onCreate={() => goTo('create')}
            />
          )}
          <footer className="page-footer"><span>EVENTIQ AI <span className="footer-dot">·</span> Thoughtful planning, together.</span><span>Made for memorable moments</span></footer>
        </div>
      </main>
    </div>
  )
}

function PageIntro({ eyebrow, title, description, action }) {
  return (
    <div className="page-intro">
      <div><div className="eyebrow">{eyebrow}</div><h1>{title}</h1><p>{description}</p></div>
      {action}
    </div>
  )
}

function Dashboard({ event, plan, planned, spent, progress, checkedTasks, onCreate, onNavigate }) {
  const hasPlan = Boolean(plan)
  const nextTask = plan?.execution?.tasks?.find((task) => !checkedTasks.includes(task.title))
  const dateLabel = formatEventDate(event.date)
  return (
    <>
      <PageIntro eyebrow="YOUR EVENT WORKSPACE" title="Plan something wonderful." description="One thoughtful plan, three clever agents, and a lot less to worry about." action={<button className="button button-primary" onClick={onCreate}><Plus size={17} /> Create new event</button>} />
      {plan?.mode === 'demo' && <div className="demo-banner"><Sparkles size={16} /><span><b>Demo mode</b> — this sample plan is not AI-generated. Add a Gemini key for real agent collaboration.</span></div>}
      {!hasPlan ? (
        <section className="welcome-card">
          <div className="welcome-copy"><span className="welcome-kicker"><Sparkles size={15} /> YOUR PLANNING COPILOT</span><h2>Every great event<br />starts with a plan.</h2><p>Share a few details. MASTERMIND, WORKHORSE, and DEVIL’S ADVOCATE will team up to turn them into a plan you can actually use.</p><button className="button button-light" onClick={onCreate}>Plan your first event <ArrowRight size={16} /></button></div>
          <div className="welcome-art" aria-hidden="true"><div className="orbit orbit-one" /><div className="orbit orbit-two" /><div className="orbit-core"><Sparkles size={34} /></div><div className="orbit-node node-a"><Target size={19} /></div><div className="orbit-node node-b"><ClipboardCheck size={18} /></div><div className="orbit-node node-c"><Shield size={18} /></div><div className="art-glow" /></div>
        </section>
      ) : (
        <>
          <section className="event-hero">
            <div className="event-hero-copy"><span className="welcome-kicker"><CalendarDays size={15} /> YOUR NEXT BIG MOMENT</span><h2>{event.eventType}</h2><div className="event-meta"><span><CalendarDays size={15} />{dateLabel}</span><span><MapPin size={15} />{event.location}</span><span><Users size={15} />{event.guests} guests</span></div><div className="event-hero-actions"><button className="button button-light" onClick={() => onNavigate('agents')}>View event plan <ArrowRight size={16} /></button><button className="hero-text-button" onClick={() => onNavigate('create')}>Edit event details</button></div></div>
            <div className="event-hero-art"><div className="hero-circle circle-one" /><div className="hero-circle circle-two" /><Gift size={76} strokeWidth={1.1} /><Sparkles className="hero-sparkle spark-one" size={22} /><Sparkles className="hero-sparkle spark-two" size={16} /><span className="hero-caption">made for<br />the moments</span></div>
          </section>
          <div className="stats-grid">
            <StatCard label="Total budget" value={money(event.budget)} note={`${money(planned)} planned`} icon={Wallet} color="violet" />
            <StatCard label="Actual spend" value={money(spent)} note={spent > Number(event.budget) ? 'Over event budget' : `${money(Number(event.budget) - spent)} remaining`} icon={Banknote} color="blue" />
            <StatCard label="Guest list" value={event.guests} note={`${event.location || 'Location not set'}`} icon={Users} color="orange" />
            <StatCard label="Planning progress" value={`${progress}%`} note={progress ? `${progress}% of tasks complete` : 'Ready when you are'} icon={Target} color="green" />
          </div>
          <div className="dashboard-grid">
            <Panel title="Your planning pulse" subtitle="A little progress goes a long way." className="progress-panel">
              <div className="progress-overview"><div className="progress-ring" style={{ '--progress': `${progress * 3.6}deg` }}><div><strong>{progress}%</strong><span>complete</span></div></div><div className="progress-copy"><strong>{progress === 100 ? 'You’re all set!' : progress > 0 ? 'You’re making progress!' : 'Let’s get started'}</strong><p>{plan.execution.tasks.length - checkedTasks.length} tasks left on your checklist.</p><button className="inline-link" onClick={() => onNavigate('checklist')}>Open checklist <ArrowRight size={14} /></button></div></div>
              <div className="milestone-list"><div><span className="milestone-mark"><Check size={12} /></span><span>Event details captured</span><span className="milestone-done">Done</span></div><div><span className="milestone-mark"><Check size={12} /></span><span>AI plan created</span><span className="milestone-done">Done</span></div><div><span className={`milestone-mark ${progress === 100 ? '' : 'milestone-pending'}`}>{progress === 100 ? <Check size={12} /> : <Clock3 size={12} />}</span><span>Preparation checklist</span><span className={progress === 100 ? 'milestone-done' : 'milestone-wait'}>{progress === 100 ? 'Done' : 'In progress'}</span></div></div>
            </Panel>
            <Panel title="Coming up next" subtitle="Your next step toward a great event." action={<button className="small-icon-button" aria-label="View checklist" onClick={() => onNavigate('checklist')}><ArrowRight size={15} /></button>} className="next-panel">
              {nextTask ? <div className="next-task"><div className="next-task-icon"><ClipboardCheck size={19} /></div><div><span className={`priority-pill priority-${nextTask.priority.toLowerCase()}`}>{nextTask.priority} priority</span><h3>{nextTask.title}</h3><p><CalendarDays size={13} /> {nextTask.due}</p></div></div> : <div className="all-done"><BadgeCheck size={25} /><span>Your checklist is all caught up.</span></div>}
              <button className="soft-action" onClick={() => onNavigate('checklist')}>View all tasks <ArrowRight size={14} /></button>
            </Panel>
          </div>
          <div className="quick-links"><button onClick={() => onNavigate('schedule')}><CalendarDays size={16} /> Schedule <ArrowRight size={14} /></button><button onClick={() => onNavigate('budget')}><Wallet size={16} /> Budget <ArrowRight size={14} /></button><button onClick={() => onNavigate('guests')}><ChefHat size={16} /> Food & guests <ArrowRight size={14} /></button><button onClick={() => onNavigate('report')}><FileText size={16} /> Event report <ArrowRight size={14} /></button></div>
        </>
      )}
    </>
  )
}

function StatCard({ label, value, note, icon: Icon, color }) {
  return <div className="stat-card"><div className={`stat-icon stat-${color}`}><Icon size={18} /></div><span className="stat-label">{label}</span><strong className="stat-value">{value}</strong><span className="stat-note">{note}</span></div>
}

function CreateEvent({ event, onChange, onGenerate, loading, error, showDemo }) {
  function submit(formEvent) {
    formEvent.preventDefault()
    onGenerate('gemini')
  }
  return (
    <>
      <PageIntro eyebrow="LET’S MAKE IT HAPPEN" title="Tell us about your event." description="The more you share, the more your planning team can make this feel like you." />
      <form className="event-form panel" onSubmit={submit}>
        <div className="form-section"><div className="form-section-title"><span>01</span><div><h2>The occasion</h2><p>What are we celebrating?</p></div></div>
          <div className="form-grid">
            <label className="field-label">Event type<select required value={event.eventType} onChange={(e) => onChange('eventType', e.target.value)}><option>Birthday</option><option>Wedding</option><option>College event</option><option>Conference</option><option>Baby shower</option><option>Anniversary</option><option>Graduation</option><option>Other</option></select></label>
            <label className="field-label">Event date<input required type="date" min={minimumEventDate} value={event.date} onChange={(e) => onChange('date', e.target.value)} /></label>
            <label className="field-label">Expected guests<input required min="1" type="number" value={event.guests} onChange={(e) => onChange('guests', e.target.value)} placeholder="e.g. 80" /></label>
            <label className="field-label">How long? (hours)<input required min="1" max="24" type="number" step="1" value={event.duration} onChange={(e) => onChange('duration', e.target.value)} /></label>
          </div>
        </div>
        <div className="form-section"><div className="form-section-title"><span>02</span><div><h2>Place & budget</h2><p>Help us make a plan that fits.</p></div></div>
          <div className="form-grid"><label className="field-label">Event location<input required maxLength="120" value={event.location} onChange={(e) => onChange('location', e.target.value)} placeholder="City, venue, or neighborhood" /></label><label className="field-label">Total budget (₹)<input required min="1" type="number" value={event.budget} onChange={(e) => onChange('budget', e.target.value)} placeholder="e.g. 150000" /></label></div>
          {event.venueStyle && <div className="selected-venue"><MapPin size={15} /><span><b>Inspiration selected</b>{event.venueStyle}</span><button type="button" className="inline-link" onClick={() => onChange('venueStyle', '')}>Clear</button></div>}
        </div>
        <div className="form-section form-section-last"><div className="form-section-title"><span>03</span><div><h2>The little details</h2><p>Thoughtful touches make all the difference.</p></div></div>
          <div className="form-grid"><label className="field-label">Food preferences<textarea rows="3" maxLength="500" value={event.foodPreferences} onChange={(e) => onChange('foodPreferences', e.target.value)} placeholder="Vegetarian, allergies, favorite dishes…" /></label><label className="field-label">Anything else we should know?<textarea rows="3" maxLength="800" value={event.requirements} onChange={(e) => onChange('requirements', e.target.value)} placeholder="Accessibility needs, theme ideas, special moments…" /></label></div>
        </div>
        {error && <div className="error-box"><AlertTriangle size={17} /><div><strong>We couldn’t generate the AI plan.</strong><p>{error}</p>{showDemo && <button type="button" className="inline-link demo-link" onClick={() => onGenerate('demo')}>Try a clearly labelled demo plan instead <ArrowRight size={14} /></button>}</div></div>}
        <div className="form-actions"><span><Shield size={15} /> Your event details stay in this browser.</span><button className="button button-primary" type="submit" disabled={loading}>{loading ? <><span className="spinner" /> Your agents are working…</> : <><Sparkles size={16} /> Generate event plan</>}</button></div>
      </form>
    </>
  )
}

function AgentRoom({ plan, working, onCreate }) {
  const cards = [
    { name: 'MASTERMIND', role: 'Strategic planner', icon: Target, status: plan ? 'Completed' : working ? 'Working' : 'Waiting', description: 'Breaks down the big picture into a thoughtful event strategy.', accent: 'agent-purple' },
    { name: 'WORKHORSE', role: 'Execution agent', icon: ClipboardCheck, status: plan ? 'Completed' : working ? 'Working' : 'Waiting', description: 'Turns the strategy into a schedule, budget, and doable checklist.', accent: 'agent-blue' },
    { name: "DEVIL’S ADVOCATE", role: 'Auditor & risk manager', icon: Shield, status: plan ? (plan.approved ? 'Approved' : 'Revision required') : working ? 'Working' : 'Waiting', description: 'Checks the plan for risks, overspending, and scheduling conflicts.', accent: 'agent-orange' },
  ]
  const statusText = plan?.approved ? 'Final plan approved' : 'Review complete · needs attention'
  return <>
    <PageIntro eyebrow="YOUR COLLABORATION ROOM" title="The team behind the plan." description="One shared goal, three different perspectives. Here’s how they worked together." action={plan && <span className={`approval-pill ${plan.approved ? 'approval-good' : 'approval-review'}`}>{plan.approved ? <CheckCircle2 size={15} /> : <AlertTriangle size={15} />}{plan.approved ? 'Approved' : 'Review needed'}</span>} />
    {plan?.mode === 'demo' && <div className="demo-banner"><Sparkles size={16} /><span><b>Demo mode</b> — all outputs below are illustrative and were not generated by Gemini.</span></div>}
    {!plan && working && <div className="working-banner"><span className="spinner" /> The three agents are collaborating. This can take a little while.</div>}
    <div className="agent-grid">{cards.map(({ name, role, icon: Icon, status, description, accent }) => <article className="agent-card" key={name}><div className="agent-card-top"><div className={`agent-avatar ${accent}`}><Icon size={19} /></div><span className={`status-pill status-${status.toLowerCase().replace(/\s/g, '-')}`}>{status}</span></div><div className="agent-role">{role}</div><h2>{name}</h2><p>{description}</p>{!plan && <div className="agent-loading">{working && <span className="mini-loader" />}{working ? 'Working on your shared plan…' : 'Waiting for event details…'}</div>}</article>)}</div>
    {!plan && !working && <EmptyState icon={Sparkles} title="Your agents are ready." description="Create an event to see the strategy, execution plan, and audit come together." onClick={onCreate} />}
    {plan && <>
      <Panel title="The collaboration" subtitle={plan.mode === 'demo' ? 'Sample workflow · not a real AI response' : 'A shared plan, improved together.'} className="timeline-panel">
        <div className="collab-timeline">{plan.timeline.map((item, index) => <div className="timeline-row" key={`${index}-${item}`}><div className="timeline-indicator">{index === plan.timeline.length - 1 && plan.approved ? <Check size={13} /> : index + 1}</div><div className="timeline-copy"><strong>{index === 0 ? 'MASTERMIND' : index === 1 ? 'WORKHORSE' : index === plan.timeline.length - 1 ? "DEVIL’S ADVOCATE" : 'AGENT HANDOFF'}</strong><p>{item}</p></div><span className="timeline-status">{index === plan.timeline.length - 1 && plan.approved ? 'Approved' : 'Completed'}</span></div>)}</div>
      </Panel>
      <div className="agent-output-grid">
        <Panel title="Strategic direction" subtitle="MASTERMIND’s event blueprint"><p className="output-paragraph">{plan.strategy.overview}</p><div className="output-highlight"><strong>Food approach</strong><p>{plan.strategy.foodPlan}</p></div><div className="output-highlight"><strong>Key requirements</strong><ul className="simple-list">{plan.strategy.keyRequirements.map((item) => <li key={item}>{item}</li>)}</ul></div></Panel>
        <Panel title="Execution overview" subtitle="WORKHORSE’s plan in action"><div className="output-stats"><div><span>Schedule blocks</span><strong>{plan.execution.schedule.length}</strong></div><div><span>Checklist tasks</span><strong>{plan.execution.tasks.length}</strong></div><div><span>Food servings</span><strong>{plan.execution.foodEstimate.servings}</strong></div></div><div className="output-highlight"><strong>Top priorities</strong><ul className="simple-list">{plan.execution.priorities.map((item) => <li key={item}>{item}</li>)}</ul></div></Panel>
      </div>
      <Panel title="Auditor’s notes" subtitle="DEVIL’S ADVOCATE’s findings and risk review" className="audit-panel">
        {plan.audit.findings.length === 0 ? <p className="approved-note"><CheckCircle2 size={17} /> No major issues found in the final review.</p> : <ul className="audit-list">{plan.audit.findings.map((item) => <li key={item}><AlertTriangle size={15} />{item}</li>)}</ul>}
        {plan.validationFindings.length > 0 && <ul className="audit-list">{plan.validationFindings.map((item) => <li key={item}><AlertTriangle size={15} />{item}</li>)}</ul>}
        {plan.audit.risks.length > 0 && <div className="risk-note"><Shield size={15} /><span>{plan.audit.risks.join(' ')}</span></div>}
        <div className="revision-footnote">{statusText} · {plan.revisions} revision{plan.revisions === 1 ? '' : 's'} used (maximum 2).</div>
      </Panel>
    </>}
  </>
}

function SchedulePage({ plan, event, onCreate }) {
  const schedule = plan?.execution.schedule || []
  return (
    <>
      <PageIntro eyebrow="ON THE DAY" title="A day that flows just right." description={plan ? `${event.eventType} · ${event.duration} hour${Number(event.duration) === 1 ? '' : 's'} · ${event.location}` : 'Your event timeline, thoughtfully arranged.'} />
      <Resource plan={plan} onCreate={onCreate} title="Your schedule is waiting." text="Create an event plan to see your full event timeline." icon={CalendarDays} />
      {plan && (
        <div className="schedule-layout">
          <div className="schedule-list">
            {schedule.map((item, index) => {
              const start = Number(item.start.slice(0, 2)) * 60 + Number(item.start.slice(3, 5))
              const end = Number(item.end.slice(0, 2)) * 60 + Number(item.end.slice(3, 5))
              return (
                <article className="schedule-item" key={`${item.start}-${item.activity}`}>
                  <div className="schedule-time"><strong>{item.start}</strong><span>{item.end}</span></div>
                  <div className="schedule-track"><span className="schedule-dot" /><span className="schedule-line" /></div>
                  <div className="schedule-detail">
                    <span className="schedule-index">MOMENT {String(index + 1).padStart(2, '0')}</span>
                    <h3>{item.activity}</h3>
                    <p>{item.details}</p>
                    <span className="duration-chip"><Clock3 size={13} /> {Math.max(0, end - start)} min</span>
                  </div>
                </article>
              )
            })}
          </div>
          <div className="schedule-sidebar">
            <Panel title="A few reminders" subtitle="For a smooth-running day">
              <div className="reminder-row"><span className="reminder-icon reminder-violet"><MapPin size={16} /></span><div><strong>Know the place</strong><p>Confirm venue access and setup time.</p></div></div>
              <div className="reminder-row"><span className="reminder-icon reminder-blue"><Users size={16} /></span><div><strong>Keep people in the loop</strong><p>Share timings and arrival details.</p></div></div>
              <div className="reminder-row"><span className="reminder-icon reminder-orange"><Clock3 size={16} /></span><div><strong>Leave some breathing room</strong><p>Allow for transitions and surprises.</p></div></div>
            </Panel>
          </div>
        </div>
      )}
    </>
  )
}

function Resource({ plan, onCreate, title, text, icon }) {
  return plan ? null : <EmptyState icon={icon} title={title} description={text} onClick={onCreate} />
}

function BudgetPage({ event, items, planned, spent, remaining, expenses, form, setForm, onAdd, onCreate }) {
  return <><PageIntro eyebrow="MONEY, MINDFULLY" title="Your budget, at a glance." description="A clear picture of what’s planned, what’s spent, and what’s still yours." />{!items.length && <Resource plan={null} onCreate={onCreate} title="Your budget plan starts here." text="Create an event to get a considered budget breakdown." icon={Wallet} />}{items.length > 0 && <>
    <div className="budget-summary-grid"><div className="budget-total-card"><span className="summary-overline">YOUR TOTAL BUDGET</span><strong>{money(event.budget)}</strong><div className="budget-meter"><span style={{ width: `${Math.min(100, Number(event.budget) ? (spent / Number(event.budget)) * 100 : 0)}%` }} /></div><div className="meter-labels"><span>Spent {money(spent)}</span><span>{money(remaining)} left</span></div></div><div className={`budget-remaining-card ${remaining < 0 ? 'remaining-over' : ''}`}><span className="remaining-icon">{remaining < 0 ? <AlertTriangle size={18} /> : <Wallet size={18} />}</span><span className="summary-overline">AVAILABLE TO SPEND</span><strong>{money(remaining)}</strong><span>{remaining < 0 ? 'You’re over budget. Review expenses.' : 'Keep a little aside for the unexpected.'}</span></div></div>
    {planned > Number(event.budget) && <div className="warning-banner"><AlertTriangle size={17} /> Planned allocations exceed the total event budget. Review with your vendors before committing.</div>}
    <div className="two-column-layout"><Panel title="Planned allocation" subtitle="The execution agent’s starting estimate"><div className="allocation-list">{items.map((item, index) => {const percent = planned ? (Number(item.amount) / planned) * 100 : 0;return <div className="allocation-row" key={`${item.category}-${index}`}><div className="allocation-top"><div><span className={`category-dot category-${index % 5}`} /><strong>{item.category}</strong></div><span>{money(item.amount)}</span></div><div className="allocation-track"><span className={`allocation-fill fill-${index % 5}`} style={{ width: `${percent}%` }} /></div><p>{item.estimate}</p></div>})}</div><div className="allocation-total"><span>Total planned</span><strong>{money(planned)}</strong></div></Panel>
    <Panel title="Track a real expense" subtitle="Log your actual costs as they happen"><form className="expense-form" onSubmit={onAdd}><label className="field-label">What was it for?<input required value={form.category} onChange={(e) => setForm((current) => ({ ...current, category: e.target.value }))} placeholder="e.g. Venue deposit" /></label><label className="field-label">Amount (₹)<input required min="1" type="number" value={form.amount} onChange={(e) => setForm((current) => ({ ...current, amount: e.target.value }))} placeholder="0" /></label><button className="button button-primary" type="submit"><Plus size={15} /> Add expense</button></form><div className="expense-list-title">RECENT EXPENSES</div>{expenses.length ? expenses.slice().reverse().map((item, index) => <div className="expense-row" key={`${item.category}-${index}`}><span className="expense-icon"><Banknote size={15} /></span><span>{item.category}</span><strong>{money(item.amount)}</strong></div>) : <div className="quiet-empty">No actual expenses yet. Add one when you’re ready.</div>}</Panel></div>
  </>}</>
}

function ChecklistPage({ tasks, checked, progress, onToggle, onCreate }) {
  const pending = tasks.filter((task) => !checked.includes(task.title))
  const done = tasks.filter((task) => checked.includes(task.title))
  return <><PageIntro eyebrow="ONE STEP AT A TIME" title="A checklist you can count on." description="Small, clear steps to take the stress out of getting ready." action={tasks.length > 0 && <span className="approval-pill approval-good"><CheckCircle2 size={15} />{progress}% complete</span>} />{!tasks.length && <Resource plan={null} onCreate={onCreate} title="Your checklist is waiting." text="Generate your event plan and we’ll make a tailored preparation list." icon={ListChecks} />}{tasks.length > 0 && <div className="checklist-layout"><div className="checklist-main"><div className="checklist-progress"><div className="progress-copy"><strong>{done.length} of {tasks.length} tasks complete</strong><p>It’s okay to take it one thing at a time.</p></div><div className="linear-progress"><span style={{ width: `${progress}%` }} /></div></div><Panel title="Still to do" subtitle={`${pending.length} task${pending.length === 1 ? '' : 's'} to go`}><TaskList tasks={pending} checked={checked} onToggle={onToggle} /></Panel>{done.length > 0 && <Panel title="Already taken care of" subtitle="Look at you go"><TaskList tasks={done} checked={checked} onToggle={onToggle} /></Panel>}</div><aside className="checklist-tip"><div className="tip-icon"><Sparkles size={20} /></div><h3>Progress, not perfection.</h3><p>Even the loveliest events take shape one small task at a time. Your checklist is saved in this browser.</p><span>YOU’VE GOT THIS <HeartDot /></span></aside></div>}</>
}

function TaskList({ tasks, checked, onToggle }) {
  return <div className="task-list">{tasks.map((task) => <label className={`task-row ${checked.includes(task.title) ? 'task-complete' : ''}`} key={task.title}><input type="checkbox" checked={checked.includes(task.title)} onChange={() => onToggle(task.title)} /><span className="custom-checkbox">{checked.includes(task.title) && <Check size={13} />}</span><span className="task-copy"><strong>{task.title}</strong><small>{task.description}</small><span className="task-meta"><span className={`priority-pill priority-${task.priority.toLowerCase()}`}>{task.priority}</span><span><CalendarDays size={12} /> {task.due}</span></span></span></label>)}</div>
}

function HeartDot() {
  return <span aria-hidden="true">♥</span>
}

function GuestPage({ event, plan, attended, consumed, servings, remainingFood, setAttended, setConsumed, onCreate }) {
  return (
    <>
      <PageIntro eyebrow="THE PEOPLE & THE PLATES" title="Make everyone feel welcome." description="Keep an eye on the guest count and food plan. Little details make a big difference." />
      {!plan && <Resource plan={null} onCreate={onCreate} title="Food & guest planning starts here." text="Create an event to get a guest-aware food estimate and tracking tools." icon={Users} />}
      {plan && (
        <div className="guest-grid">
          <Panel title="Your guests" subtitle="A simple headcount for the day" className="guest-card">
            <div className="guest-count"><div className="guest-count-icon"><Users size={21} /></div><span>EXPECTED</span><strong>{event.guests}</strong><span>guests invited</span></div>
            <div className="counter-control"><span>Arrived so far</span><div><button aria-label="Remove one guest" onClick={() => setAttended(attended - 1)} disabled={attended === 0}>−</button><strong>{attended}</strong><button aria-label="Add one guest" onClick={() => setAttended(attended + 1)}>+</button></div></div>
            <div className="attendance-bar"><span style={{ width: `${Math.min(100, Number(event.guests) ? (attended / Number(event.guests)) * 100 : 0)}%` }} /></div>
            <div className="meter-labels"><span>Arrived</span><span>{Math.max(0, Number(event.guests) - attended)} expected</span></div>
          </Panel>
          <Panel title="Food & refreshments" subtitle="Estimate from WORKHORSE">
            <div className="food-summary"><div className="food-summary-icon"><ChefHat size={22} /></div><div><span>PLANNED SERVINGS</span><strong>{servings}</strong><small>{plan.execution.foodEstimate.notes}</small></div></div>
            <div className="food-counter"><div><strong>{remainingFood}</strong><span>servings remaining</span></div><div className="counter-buttons"><button onClick={() => setConsumed(consumed - 1)} disabled={consumed === 0} aria-label="Undo serving">−</button><button onClick={() => setConsumed(consumed + 1)} disabled={remainingFood === 0} aria-label="Record serving used">+ Served</button></div></div>
            <div className="food-track"><span style={{ width: `${servings ? (remainingFood / servings) * 100 : 0}%` }} /></div>
            <p className="food-note"><Utensils size={14} /> {consumed} serving{consumed === 1 ? '' : 's'} recorded as served</p>
          </Panel>
          <Panel title="A thoughtful food note" subtitle="From your event brief">
            <div className="food-preference-card"><ChefHat size={18} /><p>{event.foodPreferences || plan.strategy.foodPlan}</p></div>
            <p className="small-disclaimer">Serving estimates are a starting point. Confirm allergies, dietary restrictions, and portions with your caterer.</p>
          </Panel>
        </div>
      )}
    </>
  )
}

function DecorPage({ plan, onCreate, onSelectVenue }) {
  return (
    <>
      <PageIntro eyebrow="SET THE SCENE" title="A little atmosphere goes a long way." description="Explore party themes and destination-wedding settings to find a look that feels like yours." />
      <VenueGallery onSelect={onSelectVenue} />
      {!plan && <Resource plan={null} onCreate={onCreate} title="Ready to plan the details?" text="Create an event to get personalized decor ideas that fit your celebration and budget." icon={Gift} />}
      {plan && (
        <div className="decor-grid">
          <Panel title="Your event’s look & feel" subtitle="MASTERMIND’s first creative direction" className="theme-panel">
            <div className="theme-swatch">
              <div className="swatch-art"><Sparkles size={34} /><span>THE CELEBRATION COLLECTION</span></div>
              <div className="theme-details">
                <span className="summary-overline">A THEME TO START WITH</span>
                <h3>{plan.strategy.decoration.theme}</h3>
                <div className="color-row"><span>COLOR STORY</span>{plan.strategy.decoration.colors.map((color, index) => <span className={`color-swatch color-${index % 5}`} title={color} key={color} />)}{plan.strategy.decoration.colors.join(' · ')}</div>
              </div>
            </div>
          </Panel>
          <Panel title="The finishing touches" subtitle="Simple materials, considered beautifully">
            <div className="materials-list">{plan.strategy.decoration.materials.map((material, index) => <div key={material}><span className={`material-number material-${index % 4}`}>{String(index + 1).padStart(2, '0')}</span><span>{material}</span><CheckCircle2 size={16} /></div>)}</div>
          </Panel>
          <Panel title="A few lovely ideas" subtitle="Small touches to make it memorable">
            <div className="idea-list">
              <div><span className="idea-icon idea-one"><Sparkles size={16} /></span><div><strong>Make it personal</strong><p>Use a photo, color, or keepsake with a story behind it.</p></div></div>
              <div><span className="idea-icon idea-two"><Gift size={16} /></span><div><strong>Keep it reusable</strong><p>Choose decor that can be borrowed, reused, or enjoyed afterward.</p></div></div>
              <div><span className="idea-icon idea-three"><Users size={16} /></span><div><strong>Make room for everyone</strong><p>Keep walkways clear and offer a comfortable place to sit.</p></div></div>
            </div>
          </Panel>
          <div className="idea-disclaimer"><Sparkles size={15} /> Ideas are planning suggestions. Confirm materials, venue rules, and accessibility needs.</div>
        </div>
      )}
    </>
  )
}

function VenueGallery({ onSelect }) {
  return (
    <section className="venue-gallery">
      <div className="venue-gallery-heading">
        <div><span className="eyebrow">LOCATION INSPIRATION</span><h2>Picture the place.</h2><p>Browse a few settings for a themed celebration or a destination wedding.</p></div>
        <div className="photo-credits">Photos: <a href="https://unsplash.com/" target="_blank" rel="noreferrer">Unsplash</a> & <a href="https://www.pexels.com/" target="_blank" rel="noreferrer">Pexels</a></div>
      </div>
      {venueInspirationGroups.map((group) => (
        <div className="venue-group" key={group.title}>
          <div className="venue-group-heading"><div><h3>{group.title}</h3><p>{group.description}</p></div><span>{group.photos.length} ideas</span></div>
          <div className="venue-photo-grid">
            {group.photos.map((photo) => (
              <article className="venue-photo-card" key={photo.title}>
                <div className="venue-photo"><img src={photo.image} alt={photo.alt} loading="lazy" /><span>{photo.tag}</span></div>
                <div className="venue-photo-copy">
                  <h4>{photo.title}</h4>
                  <p>{photo.description}</p>
                  <div className="venue-photo-footer"><span>Photo · {photo.source}</span><button className="inline-link" onClick={() => onSelect({ ...photo, group: group.title })}>Use this idea <ArrowRight size={13} /></button></div>
                </div>
              </article>
            ))}
          </div>
        </div>
      ))}
      <p className="gallery-note">Inspiration photos only—not specific bookable venues. Confirm location, travel, accessibility, and vendor details before making plans.</p>
    </section>
  )
}

function SafetyPage({ event, contact, onContactChange }) {
  return (
    <>
      <PageIntro eyebrow="A LITTLE PEACE OF MIND" title="Look after one another." description="A few sensible preparations help everyone relax and enjoy the day." />
      <div className="safety-banner"><Shield size={20} /><div><strong>Prepared, not worried.</strong><p>This is a planning checklist—not emergency services. For immediate danger, contact your local emergency number.</p></div></div>
      <div className="safety-grid">
        <Panel title="Before the event" subtitle="Simple checks that make a difference">
          <div className="safety-checks">
            <div><span><Check size={13} /></span><p>Write down the venue’s address and nearest entrance.</p></div>
            <div><span><Check size={13} /></span><p>Share one organizer’s contact number with your team.</p></div>
            <div><span><Check size={13} /></span><p>Confirm accessible entry, clear walkways, and seating.</p></div>
            <div><span><Check size={13} /></span><p>Know where first-aid supplies and exits are located.</p></div>
            <div><span><Check size={13} /></span><p>Check dietary needs and any guest allergies ahead of time.</p></div>
            <div><span><Check size={13} /></span><p>Agree on a simple weather backup for outdoor plans.</p></div>
          </div>
        </Panel>
        <Panel title="On-the-day contacts" subtitle="Fill these in before guests arrive">
          <div className="contact-placeholder"><div className="contact-icon"><MapPin size={16} /></div><div><strong>Event venue</strong><span>{event.location || 'Add a venue to your event details'}</span></div></div>
          <div className="contact-placeholder"><div className="contact-icon contact-icon-blue"><Users size={16} /></div><div><strong>Event organizer</strong><span>{contact.name || 'Add a trusted person and phone number.'}</span></div></div>
          <form className="contact-form" onSubmit={(submitEvent) => submitEvent.preventDefault()}>
            <label className="field-label">Organizer name<input maxLength="80" value={contact.name} onChange={(inputEvent) => onContactChange('name', inputEvent.target.value)} placeholder="Who should guests ask for?" /></label>
            <label className="field-label">Contact phone<input type="tel" maxLength="30" value={contact.phone} onChange={(inputEvent) => onContactChange('phone', inputEvent.target.value)} placeholder="Add a local contact number" /></label>
            <span className="contact-saved"><CheckCircle2 size={13} /> Saved in this browser</span>
          </form>
          <div className="contact-placeholder"><div className="contact-icon contact-icon-orange"><CloudSun size={16} /></div><div><strong>Weather check</strong><span>No live weather data is connected.</span></div><span className="not-connected">NOT CONNECTED</span></div>
          <div className="weather-note"><CloudSun size={16} /><span>Check a reliable local forecast 1–2 days before your event. EVENTIQ AI does not provide live weather alerts.</span></div>
        </Panel>
      </div>
      <p className="safety-disclaimer">If someone is seriously hurt or in immediate danger, call your local emergency services. This checklist is general event-planning guidance only.</p>
    </>
  )
}

function ReportPage({ event, plan, spent, planned, remaining, tasks, checked, onExport, onCreate }) {
  const done = tasks.filter((task) => checked.includes(task.title))
  const pending = tasks.filter((task) => !checked.includes(task.title))
  return (
    <>
      <PageIntro eyebrow="THE BIG PICTURE" title="Your event, all in one place." description="A practical snapshot of your plan, budget, prep, and the details worth remembering." action={plan && <button className="button button-secondary" onClick={onExport}><Download size={16} /> Export report</button>} />
      {!plan && <Resource plan={null} onCreate={onCreate} title="Your event report will live here." text="Create an event plan to bring your schedule, budget, and next steps together." icon={FileText} />}
      {plan && (
        <>
          <div className="report-cover">
            <div><span className="welcome-kicker"><Sparkles size={14} /> EVENT PLAN SUMMARY</span><h2>{event.eventType}</h2><p><CalendarDays size={14} /> {event.date} <span>·</span> <MapPin size={14} /> {event.location} <span>·</span> <Users size={14} /> {event.guests} guests</p></div>
            <span className={`approval-pill ${plan.approved ? 'approval-good' : 'approval-review'}`}>{plan.approved ? <CheckCircle2 size={15} /> : <AlertTriangle size={15} />}{plan.approved ? 'Auditor approved' : 'Review findings'}</span>
          </div>
          <div className="report-grid">
            <Panel title="Budget snapshot" subtitle="Planned and actual">
              <div className="report-numbers"><div><span>Total budget</span><strong>{money(event.budget)}</strong></div><div><span>Planned</span><strong>{money(planned)}</strong></div><div><span>Actual spent</span><strong>{money(spent)}</strong></div><div><span>Remaining</span><strong className={remaining < 0 ? 'text-danger' : ''}>{money(remaining)}</strong></div></div>
            </Panel>
            <Panel title="Preparation" subtitle="Your checklist, so far">
              <div className="report-numbers"><div><span>Completed</span><strong>{done.length}</strong></div><div><span>Still to do</span><strong>{pending.length}</strong></div><div><span>Progress</span><strong>{tasks.length ? Math.round((done.length / tasks.length) * 100) : 0}%</strong></div></div>
            </Panel>
          </div>
          <Panel title="Event schedule" subtitle="WORKHORSE’s run of show" className="report-panel">
            <div className="report-schedule">{plan.execution.schedule.map((item) => <div key={`${item.start}-${item.activity}`}><span>{item.start}–{item.end}</span><strong>{item.activity}</strong></div>)}</div>
          </Panel>
          <div className="report-grid">
            <Panel title="Completed tasks" subtitle={`${done.length} finished`}>
              {done.length ? <ul className="simple-list report-task-list">{done.map((task) => <li key={task.title}>{task.title}</li>)}</ul> : <p className="quiet-empty">Nothing checked off yet. Every great event starts somewhere.</p>}
            </Panel>
            <Panel title="Still to do" subtitle={`${pending.length} remaining`}>
              {pending.length ? <ul className="simple-list report-task-list">{pending.map((task) => <li key={task.title}>{task.title} · {task.due}</li>)}</ul> : <p className="quiet-empty">Everything on the checklist is complete.</p>}
            </Panel>
          </div>
          <Panel title="Strategic summary" subtitle="MASTERMIND’s event brief" className="report-panel">
            <p className="output-paragraph">{plan.strategy.overview}</p>
            <div className="report-summary-row"><span>Food plan</span><strong>{plan.execution.foodEstimate.servings} servings</strong><p>{plan.execution.foodEstimate.notes}</p></div>
          </Panel>
          <Panel title="Risks & review" subtitle="DEVIL’S ADVOCATE’s final perspective" className="report-panel">
            <div className="audit-list">{[...plan.audit.risks, ...plan.validationFindings].length ? [...plan.audit.risks, ...plan.validationFindings].map((item) => <div key={item}><AlertTriangle size={15} />{item}</div>) : <div className="approved-note"><CheckCircle2 size={16} />No unresolved risks or validation warnings.</div>}</div>
            <p className="revision-footnote">{plan.revisions} revision{plan.revisions === 1 ? '' : 's'} used. {plan.mode === 'demo' ? 'Demo-mode output is illustrative, not AI-generated.' : 'Gemini-powered agent collaboration.'}</p>
          </Panel>
        </>
      )}
    </>
  )
}

export default App
