import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { CATEGORIES, createAnnouncement, deleteAnnouncement, formatTimestamp, getAnnouncements } from './data.js';

const categoryIcons = { Academic: '▤', Events: '✳', General: '◉' };

function AnnouncementCard({ announcement, adminMode, onDelete }) {
  const category = announcement.category || 'General';
  return (
    <article className="announcement-card transition-transform duration-200">
      <div className="card-accent" />
      <div className="card-content">
        <div className="card-meta">
          <span className={`category-pill category-${category.toLowerCase()}`}>
            <span>{categoryIcons[category] || '◉'}</span>{category}
          </span>
          <time dateTime={announcement.createdAt}>{formatTimestamp(announcement.createdAt)}</time>
        </div>
        <h3>{announcement.title}</h3>
        <p className="announcement-copy">{announcement.content}</p>
        <div className="card-footer">
          <div className="author-avatar">{(announcement.author || 'C').trim().charAt(0).toUpperCase()}</div>
          <span>Posted by <strong>{announcement.author || 'Campus Admin'}</strong></span>
          {adminMode && <button className="delete-button" onClick={() => onDelete(announcement.id)} aria-label={`Delete ${announcement.title}`}>Delete</button>}
        </div>
      </div>
    </article>
  );
}

function AdminForm({ onClose, onSubmit, saving }) {
  const [form, setForm] = useState({ title: '', content: '', category: 'Academic', author: '' });
  const [error, setError] = useState('');
  const change = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  const submit = async (event) => {
    event.preventDefault();
    if (form.title.trim().length < 4 || form.content.trim().length < 12) {
      setError('Add a clear title and a little more detail before publishing.');
      return;
    }
    if (!form.author.trim()) {
      setError('Please enter the office or person posting this announcement.');
      return;
    }
    setError('');
    await onSubmit({ ...form, title: form.title.trim(), content: form.content.trim(), author: form.author.trim(), createdAt: new Date().toISOString() });
  };
  return (
    <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="admin-modal" role="dialog" aria-modal="true" aria-labelledby="admin-title">
        <div className="modal-heading">
          <div><span className="eyebrow">ADMINISTRATION</span><h2 id="admin-title">Post an update<span>.</span></h2><p>Share an announcement with the campus community.</p></div>
          <button className="icon-close transition-transform duration-200 hover:rotate-90" onClick={onClose} aria-label="Close form">×</button>
        </div>
        <form onSubmit={submit}>
          <label htmlFor="announcement-title">Announcement title</label>
          <input id="announcement-title" name="title" value={form.title} onChange={change} placeholder="e.g. Registration deadline extended" maxLength="100" required />
          <label htmlFor="announcement-content">Details</label>
          <textarea id="announcement-content" name="content" value={form.content} onChange={change} placeholder="Write the important information students need to know…" rows="5" maxLength="500" required />
          <div className="form-row">
            <div><label htmlFor="announcement-category">Category</label><select id="announcement-category" name="category" value={form.category} onChange={change}>{CATEGORIES.map((category) => <option key={category}>{category}</option>)}</select></div>
            <div><label htmlFor="announcement-author">Posted by</label><input id="announcement-author" name="author" value={form.author} onChange={change} placeholder="e.g. Student Affairs" maxLength="45" required /></div>
          </div>
          {error && <p className="form-error" role="alert">{error}</p>}
          <div className="modal-actions"><button type="button" className="button-quiet" onClick={onClose}>Cancel</button><button type="submit" className="button-primary" disabled={saving}>{saving ? 'Publishing…' : 'Publish announcement'} <span>↗</span></button></div>
        </form>
      </section>
    </div>
  );
}

export default function App() {
  const [announcements, setAnnouncements] = useState([]);
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [adminMode, setAdminMode] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(new Date());
  const [dataSource, setDataSource] = useState('Checking connection');
  const [notice, setNotice] = useState('');

  const refresh = useCallback(async (showLoading = false) => {
    if (showLoading) setLoading(true);
    const result = await getAnnouncements();
    setAnnouncements(result.items);
    setDataSource(result.source === 'json-server' ? 'Connected to JSON Server' : 'Saved on this device');
    setLastUpdated(new Date());
    setLoading(false);
  }, []);

  useEffect(() => {
    refresh(true);
    const intervalId = window.setInterval(() => refresh(false), 15000);
    return () => window.clearInterval(intervalId);
  }, [refresh]);

  const visibleAnnouncements = useMemo(() => announcements
    .filter((item) => category === 'All' || item.category === category)
    .filter((item) => {
      const query = search.trim().toLowerCase();
      return !query || [item.title, item.content, item.author, item.category].some((value) => String(value || '').toLowerCase().includes(query));
    })
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)), [announcements, category, search]);

  const handlePublish = async (payload) => {
    setSaving(true);
    try {
      await createAnnouncement(payload);
      await refresh(false);
      setFormOpen(false);
      setNotice('Announcement published successfully.');
    } finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this announcement from the noticeboard?')) return;
    const remaining = await deleteAnnouncement(id);
    setAnnouncements(remaining);
    setNotice('Announcement deleted.');
  };

  useEffect(() => {
    if (!notice) return undefined;
    const timeout = window.setTimeout(() => setNotice(''), 3200);
    return () => window.clearTimeout(timeout);
  }, [notice]);

  const updatedLabel = lastUpdated.toLocaleTimeString('en', { hour: 'numeric', minute: '2-digit' });

  return (
    <div className="app-shell">
      <header className="site-header">
        <a className="brand" href="#home" aria-label="Campus Noticeboard home"><span className="brand-symbol">N<span>.</span></span><span className="brand-copy">CAMPUS<span>NOTICEBOARD</span></span></a>
        <div className="header-right"><span className="campus-label"><span className="online-dot" /> CAMPUS UPDATES</span><button className={`admin-toggle transition-colors duration-200 ${adminMode ? 'admin-active' : ''}`} onClick={() => setAdminMode((current) => !current)}>{adminMode ? 'Admin mode on' : 'Admin access'} <span>⌄</span></button></div>
      </header>

      <main id="home">
        <section className="hero">
          <div className="hero-copy"><div className="hero-kicker"><span /> YOUR CAMPUS. YOUR COMMUNITY.</div><h1>Good things<br />happen <em>here.</em></h1><p>Stay in the loop with the latest announcements, campus events and important updates.</p><div className="hero-bottom"><span className="hero-index">01 <i /> THE NOTICEBOARD</span><span className="hero-scroll">SCROLL TO EXPLORE ↓</span></div></div>
          <div className="hero-art" aria-hidden="true"><div className="art-circle circle-one" /><div className="art-circle circle-two" /><div className="art-note note-one"><span>✳</span><b>STAY<br />INFORMED</b></div><div className="art-note note-two"><span>↗</span><b>WHAT'S<br />HAPPENING</b></div><div className="art-center"><span className="art-center-small">CAMPUS</span><strong>BOARD</strong><span className="art-center-line" /><span className="art-center-bottom">UPDATES THAT MATTER</span></div><div className="art-spark">✳</div></div>
        </section>

        <section className="notice-section" aria-labelledby="feed-title">
          <div className="section-top"><div><span className="eyebrow">THE LATEST FROM AROUND CAMPUS</span><h2 id="feed-title">Noticeboard<span>.</span></h2></div><div className="feed-status"><span className="online-dot" /> AUTO-REFRESH ON <small>· 15 SEC</small></div></div>
          <div className="notice-controls"><div className="category-tabs" aria-label="Filter announcements by category"><button className={category === 'All' ? 'tab-active' : ''} onClick={() => setCategory('All')}>All updates <span>{announcements.length}</span></button>{CATEGORIES.map((name) => <button key={name} className={category === name ? 'tab-active' : ''} onClick={() => setCategory(name)}>{name}</button>)}</div><div className="search-and-admin"><label className="search-box"><span>⌕</span><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search announcements…" aria-label="Search announcements" /><kbd>⌘ K</kbd></label>{adminMode && <button className="button-primary post-button" onClick={() => setFormOpen(true)}>＋ New post</button>}</div></div>
          <div className="feed-caption"><span>SHOWING {visibleAnnouncements.length} {visibleAnnouncements.length === 1 ? 'ANNOUNCEMENT' : 'ANNOUNCEMENTS'}</span><span>LAST CHECKED {updatedLabel.toUpperCase()}</span></div>

          {loading ? <div className="loading-state"><span className="loading-spinner animate-spin" /> Loading campus updates…</div> : visibleAnnouncements.length ? <div className="announcement-grid">{visibleAnnouncements.map((item) => <AnnouncementCard key={item.id} announcement={item} adminMode={adminMode} onDelete={handleDelete} />)}</div> : <div className="empty-state"><span>✳</span><h3>No announcements found.</h3><p>Try another search or choose a different category.</p><button onClick={() => { setSearch(''); setCategory('All'); }}>Clear filters</button></div>}
        </section>
      </main>

      <footer className="site-footer"><div className="footer-brand">N<span>.</span> <strong>CAMPUS NOTICEBOARD</strong></div><span>KEEPING OUR CAMPUS CONNECTED.</span><div className="footer-status"><span className="online-dot" /> {dataSource.toUpperCase()}</div></footer>
      <div className="refresh-note" title={dataSource}>↻ Updates automatically every 15 seconds</div>
      {notice && <div className="toast" role="status">✓ {notice}</div>}
      {formOpen && <AdminForm onClose={() => setFormOpen(false)} onSubmit={handlePublish} saving={saving} />}
    </div>
  );
}