import React, { useEffect, useMemo, useState } from 'react';
import { Bar, Line, Doughnut } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, PointElement, LineElement, ArcElement, Tooltip, Legend, Filler } from 'chart.js';
import { downloadResults, getResults, gradeColor, gradePoints } from './data.js';

ChartJS.register(CategoryScale, LinearScale, BarElement, PointElement, LineElement, ArcElement, Tooltip, Legend, Filler);

const semesters = ['All semesters', '2025/2026 First', '2025/2026 Second', '2024/2025 First', '2024/2025 Second'];
const courses = ['All courses', 'CSC 301', 'CSC 303', 'CSC 305', 'CSC 307', 'MTH 301', 'GST 301', 'CSC 302', 'CSC 304'];

function StatCard({ label, value, note, icon }) {
  return <article className="stat-card"><div className="stat-top"><span>{label}</span><span className="stat-icon">{icon}</span></div><strong>{value}</strong><small>{note}</small></article>;
}

function App() {
  const [results, setResults] = useState([]);
  const [semester, setSemester] = useState('All semesters');
  const [course, setCourse] = useState('All courses');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [source, setSource] = useState('Loading results');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    let active = true;
    getResults().then((data) => {
      if (!active) return;
      setResults(data.items);
      setSource(data.source === 'api' ? 'API connected' : 'Sample data · local mode');
      setLoading(false);
    });
    return () => { active = false; };
  }, []);

  const visible = useMemo(() => results.filter((item) => {
    const matchesSemester = semester === 'All semesters' || item.semester === semester;
    const matchesCourse = course === 'All courses' || item.courseCode === course;
    const q = search.trim().toLowerCase();
    const matchesSearch = !q || [item.courseCode, item.courseTitle, item.semester, item.grade, item.score].some((v) => String(v).toLowerCase().includes(q));
    return matchesSemester && matchesCourse && matchesSearch;
  }), [results, semester, course, search]);

  const average = visible.length ? visible.reduce((sum, item) => sum + Number(item.score), 0) / visible.length : 0;
  const gpa = visible.length ? visible.reduce((sum, item) => sum + gradePoints(item.grade), 0) / visible.length : 0;
  const passed = visible.filter((item) => gradePoints(item.grade) > 0).length;
  const passRate = visible.length ? Math.round((passed / visible.length) * 100) : 0;
  const distribution = ['A', 'B', 'C', 'D', 'E', 'F'].map((grade) => visible.filter((item) => item.grade === grade).length);

  const trendLabels = [...new Set(results.map((item) => item.semester))].reverse();
  const trendValues = trendLabels.map((label) => {
    const group = results.filter((item) => item.semester === label);
    return group.length ? Number((group.reduce((sum, item) => sum + gradePoints(item.grade), 0) / group.length).toFixed(2)) : 0;
  });

  const chartOptions = {
    responsive: true, maintainAspectRatio: false,
    plugins: { legend: { display: false }, tooltip: { backgroundColor: '#172c28', padding: 12, titleFont: { family: 'DM Sans' }, bodyFont: { family: 'DM Sans' } } },
    scales: { x: { grid: { display: false }, ticks: { color: '#87948e', font: { family: 'DM Sans', size: 10 } } }, y: { beginAtZero: true, max: 5, grid: { color: '#edf0ed' }, ticks: { color: '#87948e', stepSize: 1, font: { size: 10 } } } }
  };

  const handleExport = () => {
    downloadResults(visible);
    setNotice('Your CSV report has been downloaded.');
    window.setTimeout(() => setNotice(''), 2800);
  };

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="#top"><span className="brand-mark">S<span>.</span></span><span>SMART<span>RESULTS VIEWER</span></span></a>
        <div className="side-label">WORKSPACE</div>
        <a className="side-link active" href="#overview"><span>▦</span> Overview</a>
        <a className="side-link" href="#results"><span>▤</span> My results</a>
        <a className="side-link" href="#performance"><span>⌁</span> Performance</a>
        <div className="sidebar-bottom"><div className="avatar">MK</div><div><strong>Student account</strong><small>Academic dashboard</small></div></div>
      </aside>

      <main className="main-content" id="top">
        <header className="topbar"><div><span className="breadcrumb">STUDENT PORTAL /</span> <strong>ACADEMIC OVERVIEW</strong></div><div className="topbar-right"><span className="status-dot" /> {source}<span className="profile-chip">MK</span></div></header>
        <section className="welcome" id="overview"><div><span className="eyebrow">YOUR ACADEMIC SNAPSHOT</span><h1>Results overview<span>.</span></h1><p>Track your progress, review course grades and see how your performance is changing.</p></div><button className="export-btn" onClick={handleExport} disabled={!visible.length}>↓ <span>Export CSV</span></button></section>

        <section className="filters" aria-label="Filter results">
          <label className="search-field"><span>⌕</span><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search course, code or grade..." /></label>
          <select value={semester} onChange={(e) => setSemester(e.target.value)} aria-label="Filter by semester">{semesters.map((s) => <option key={s}>{s}</option>)}</select>
          <select value={course} onChange={(e) => setCourse(e.target.value)} aria-label="Filter by course">{courses.map((c) => <option key={c}>{c}</option>)}</select>
          <button className="reset-btn" onClick={() => { setSemester('All semesters'); setCourse('All courses'); setSearch(''); }}>Reset</button>
        </section>

        {loading ? <div className="loading">Loading your academic results…</div> : <>
          <section className="stats-grid">
            <StatCard label="COURSES SHOWN" value={visible.length} note="Based on current filters" icon="▤" />
            <StatCard label="AVERAGE SCORE" value={visible.length ? average.toFixed(1) + '%' : '—'} note="Across selected courses" icon="◒" />
            <StatCard label="ESTIMATED GPA" value={visible.length ? gpa.toFixed(2) : '—'} note="5-point grading scale" icon="⌁" />
            <StatCard label="PASS RATE" value={visible.length ? passRate + '%' : '—'} note="Grades A to E" icon="✓" />
          </section>

          <section className="analytics-grid" id="performance">
            <article className="panel trend-panel"><div className="panel-heading"><div><span className="eyebrow">ACADEMIC PROGRESS</span><h2>GPA performance</h2></div><span className="panel-tag">BY SEMESTER</span></div><div className="chart-wrap"><Line data={{ labels: trendLabels, datasets: [{ data: trendValues, borderColor: '#34765e', backgroundColor: 'rgba(52,118,94,.10)', fill: true, tension: .35, pointRadius: 4, pointBackgroundColor: '#34765e', borderWidth: 2.5 }] }} options={chartOptions} /></div></article>
            <article className="panel distribution-panel"><div className="panel-heading"><div><span className="eyebrow">GRADE BREAKDOWN</span><h2>Grade distribution</h2></div></div><div className="chart-wrap doughnut-wrap"><Doughnut data={{ labels: ['A', 'B', 'C', 'D', 'E', 'F'], datasets: [{ data: distribution, backgroundColor: ['#26734d', '#5a9b72', '#9bbd83', '#e4bd65', '#e48d54', '#c95d55'], borderWidth: 3, borderColor: '#fff' }] }} options={{ responsive: true, maintainAspectRatio: false, cutout: '68%', plugins: { legend: { position: 'bottom', labels: { usePointStyle: true, boxWidth: 7, padding: 13, color: '#718078', font: { size: 10 } } } } }} /></div></article>
          </section>

          <section className="panel results-panel" id="results"><div className="panel-heading results-heading"><div><span className="eyebrow">ACADEMIC RECORD</span><h2>Course results <span className="count-pill">{visible.length}</span></h2></div><span className="table-note">DEMO STUDENT DATA</span></div>
            <div className="table-scroll"><table><thead><tr><th>COURSE</th><th>SEMESTER</th><th>CREDIT UNITS</th><th>SCORE</th><th>GRADE</th><th>GRADE POINT</th></tr></thead><tbody>
              {visible.map((item) => <tr key={item.id}><td><strong>{item.courseCode}</strong><small>{item.courseTitle}</small></td><td>{item.semester}</td><td>{item.units}</td><td><strong>{item.score}%</strong></td><td><span className="grade-badge" style={{ color: gradeColor(item.grade), background: gradeColor(item.grade) + '16' }}>{item.grade}</span></td><td>{gradePoints(item.grade).toFixed(1)}</td></tr>)}
            </tbody></table>{!visible.length && <div className="empty">No results match those filters. Try changing your search.</div>}</div>
            <div className="table-footer"><span>Showing {visible.length} of {results.length} course records</span><span>Grade scale: A (70–100) · B (60–69) · C (50–59) · D (45–49) · E (40–44) · F (0–39)</span></div>
          </section>
          <p className="disclaimer">This dashboard uses sample academic records for demonstration. It is not connected to an official university student portal.</p>
        </>}
        <footer className="footer">SMART RESULTS VIEWER <span>STUDENT PERFORMANCE, MADE CLEAR.</span></footer>
      </main>
      {notice && <div className="toast">{notice}</div>}
    </div>
  );
}
export default App;
