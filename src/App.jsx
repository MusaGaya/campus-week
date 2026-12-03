import React, { useEffect, useMemo, useState } from 'react';
import { DAYS, STORAGE_KEY, StudyItem } from './data.js';
import WeekStamp from './components/WeekStamp.jsx';
import StatCard from './components/StatCard.jsx';
import PlannerItem from './components/PlannerItem.jsx';
import ItemForm from './components/ItemForm.jsx';

function readSavedItems() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    return saved.map((entry) => new StudyItem(entry));
  } catch (error) {
    console.warn('Could not read saved planner items:', error);
    return [];
  }
}

function getWeekNumber(date) {
  const yearStart = new Date(date.getFullYear(), 0, 1);
  return Math.ceil((((date - yearStart) / 86400000) + yearStart.getDay() + 1) / 7);
}

export default function App() {
  const [items, setItems] = useState(readSavedItems);
  const [activeDay, setActiveDay] = useState('all');
  const [activeType, setActiveType] = useState('all');
  const [formOpen, setFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [savedStatus, setSavedStatus] = useState('SAVED ON THIS DEVICE');
  const today = new Date();

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    setSavedStatus('SAVED ON THIS DEVICE');
  }, [items]);

  const visibleItems = useMemo(() => items
    .filter((item) => activeDay === 'all' || item.day === Number(activeDay))
    .filter((item) => activeType === 'all' || item.type === activeType)
    .sort((a, b) => {
      if (a.completed !== b.completed) return Number(a.completed) - Number(b.completed);
      if (a.date !== b.date) return a.date.localeCompare(b.date);
      return (a.time || '99:99').localeCompare(b.time || '99:99');
    }), [items, activeDay, activeType]);

  const stats = items.reduce((summary, item) => {
    summary.total += 1;
    if (item.completed) summary.completed += 1;
    if (!item.completed && (item.isDue || item.isOverdue)) summary.attention += 1;
    return summary;
  }, { total: 0, completed: 0, attention: 0 });

  const openNewForm = () => { setEditingItem(null); setFormOpen(true); };
  const openEditForm = (item) => { setEditingItem(item); setFormOpen(true); };
  const closeForm = () => { setFormOpen(false); setEditingItem(null); };

  const saveItem = (formValues) => {
    const existing = items.find((item) => item.id === editingItem?.id);
    const nextItem = new StudyItem({ ...formValues, id: editingItem?.id, completed: existing?.completed ?? false });
    if (editingItem) {
      setItems((current) => current.map((item) => item.id === editingItem.id ? nextItem : item));
    } else {
      setItems((current) => [...current, nextItem]);
    }
    closeForm();
  };

  const toggleItem = (id) => {
    setItems((current) => current.map((item) => item.id === id ? new StudyItem({ ...item, completed: !item.completed }) : item));
  };

  const deleteItem = (id) => {
    const target = items.find((item) => item.id === id);
    if (!target || !window.confirm(`Remove “${target.title}” from your planner?`)) return;
    let nextItems = [...items];
    const index = nextItems.findIndex((item) => item.id === id);
    if (index !== -1) nextItems.splice(index, 1);
    setItems(nextItems);
  };

  const logDaySummary = () => {
    const counts = {};
    DAYS.forEach((day) => { counts[day.name] = items.filter((item) => item.day === day.value).length; });
    console.table(counts);
    setSavedStatus('DAY SUMMARY LOGGED');
  };

  const dayLabel = activeDay === 'all' ? 'ALL DAYS' : DAYS[Number(activeDay)].name.toUpperCase();
  const listLabel = activeType === 'all' ? dayLabel : `${dayLabel} · ${activeType.toUpperCase()}S`;
  const todayLabel = today.toLocaleDateString('en', { weekday: 'short', month: 'short', day: 'numeric' }).toUpperCase();
  const dateLine = today.toLocaleDateString('en', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }).toUpperCase();

  return (
    <>
      <div className="page-shell">
        <aside className="sidebar">
          <a className="brand" href="#top" aria-label="Campus Week home"><span className="brand-mark">cw<span>.</span></span><span className="brand-name">CAMPUS WEEK</span></a>
          <div className="semester-note"><p className="eyebrow">A LITTLE MORE FOCUSED</p><p>Make room for<br />what matters.</p></div>
          <nav className="side-nav" aria-label="Main navigation"><a className="nav-link active" href="#planner"><span className="nav-icon">▦</span> My planner</a><a className="nav-link" href="#overview"><span className="nav-icon">◷</span> Overview</a></nav>
          <div className="sidebar-bottom"><div className="quote-mark">“</div><p className="sidebar-quote">Small steps, done consistently, become big things.</p><div className="sidebar-caption">A NOTE TO YOUR FUTURE SELF</div><div className="sidebar-rule" /><div className="sidebar-caption">REACT EDITION · 2026</div></div>
        </aside>
        <main className="main-content" id="top">
          <header className="topbar"><div className="breadcrumb">WORKSPACE <span>/</span> MY PLANNER</div><div className="today-chip"><span className="live-dot" /> {todayLabel}</div></header>
          <section className="welcome-row"><div><p className="eyebrow">{dateLine}</p><h1>Your week,<br /><span>in good order.</span></h1><p className="intro">A clear view of your classes, assignments and everything in between.</p></div><WeekStamp weekNumber={String(getWeekNumber(today)).padStart(2, '0')} /></section>
          <section className="stats-grid" id="overview" aria-label="Planner overview">
            <StatCard label="ON YOUR PLANNER" value={stats.total} foot="All scheduled items" />
            <StatCard label="COMPLETED" value={stats.completed} foot={`${stats.total ? Math.round((stats.completed / stats.total) * 100) : 0}% of your planner`} accent />
            <StatCard label="NEEDS ATTENTION" value={stats.attention} foot="Due today or overdue" />
          </section>
          <section className="planner-section" id="planner">
            <div className="section-heading"><div><p className="eyebrow">PLAN IT. DO IT. MOVE FORWARD.</p><h2>The study list<span className="heading-period">.</span></h2></div><button className="add-button" onClick={openNewForm}><span>＋</span> Add an item</button></div>
            <div className="toolbar"><div className="day-filters" aria-label="Filter by day">
              <button className={`day-filter ${activeDay === 'all' ? 'selected' : ''}`} onClick={() => setActiveDay('all')}>All</button>
              {DAYS.map((day) => <button key={day.value} className={`day-filter ${activeDay === String(day.value) ? 'selected' : ''}`} onClick={() => setActiveDay(String(day.value))}>{day.short}</button>)}
            </div><div className="type-filter-wrap"><label className="sr-only" htmlFor="type-filter">Filter by type</label><select id="type-filter" value={activeType} onChange={(event) => setActiveType(event.target.value)}><option value="all">All types</option><option value="class">Classes</option><option value="assignment">Assignments</option><option value="deadline">Deadlines</option><option value="personal">Personal</option></select></div></div>
            <div className="list-meta"><span>{listLabel}</span><span>{visibleItems.length} {visibleItems.length === 1 ? 'ITEM' : 'ITEMS'}</span></div>
            {visibleItems.length > 0 ? <div className="study-list">{visibleItems.map((item) => <PlannerItem key={item.id} item={item} onToggle={toggleItem} onEdit={openEditForm} onDelete={deleteItem} />)}</div> : <div className="empty-state"><div className="empty-icon">✳</div><h3>Nothing on the list. Yet.</h3><p>Add a class, assignment or deadline to get your week moving.</p><button className="text-button" onClick={openNewForm}>Add your first item <span>↗</span></button></div>}
          </section>
          <footer className="footer"><span>MADE FOR A BETTER STUDY WEEK <span className="footer-dot">●</span> REACT + LOCAL STORAGE</span><span>{savedStatus}</span></footer>
          <div className="concept-tools"><span>Need a quick breakdown for your review?</span><button className="text-button" onClick={logDaySummary}>Log day summary <span>↗</span></button></div>
        </main>
      </div>
      <ItemForm open={formOpen} item={editingItem} onClose={closeForm} onSave={saveItem} />
    </>
  );
}