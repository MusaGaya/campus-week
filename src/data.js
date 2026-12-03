import axios from 'axios';

const API_URL = '/api/announcements';
const STORAGE_KEY = 'campus-noticeboard-announcements';

export const CATEGORIES = ['Academic', 'Events', 'General'];

export const starterAnnouncements = [
  { id: 1, title: 'Registration for second semester is now open', content: 'Students are reminded to complete their course registration through the student portal. Please review your course selections before the deadline.', category: 'Academic', author: 'Academic Affairs', createdAt: '2026-12-02T09:15:00.000Z' },
  { id: 2, title: 'Faculty of Computing project exhibition', content: 'Join us to explore student projects, meet the teams and see practical ideas built across the faculty. All students are welcome.', category: 'Events', author: 'Faculty Office', createdAt: '2026-12-01T13:30:00.000Z' },
  { id: 3, title: 'Library opening hours during revision week', content: 'The main library will remain open later than usual throughout revision week. Kindly bring your student ID when accessing the reading areas.', category: 'General', author: 'Library Services', createdAt: '2026-11-30T08:00:00.000Z' },
];

function readLocal() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
    return Array.isArray(saved) ? saved : starterAnnouncements;
  } catch { return starterAnnouncements; }
}
function writeLocal(items) { localStorage.setItem(STORAGE_KEY, JSON.stringify(items)); }

export async function getAnnouncements() {
  try {
    const response = await axios.get(API_URL, { timeout: 1800 });
    const items = Array.isArray(response.data) ? response.data : [];
    writeLocal(items);
    return { items, source: 'json-server' };
  } catch { return { items: readLocal(), source: 'local-storage' }; }
}

export async function createAnnouncement(payload) {
  try {
    const response = await axios.post(API_URL, payload, { timeout: 1800 });
    const current = readLocal().filter((item) => String(item.id) !== String(response.data.id));
    writeLocal([response.data, ...current]);
    return { item: response.data, source: 'json-server' };
  } catch {
    const item = { ...payload, id: Date.now() };
    writeLocal([item, ...readLocal()]);
    return { item, source: 'local-storage' };
  }
}

export async function deleteAnnouncement(id) {
  try { await axios.delete(`${API_URL}/${id}`, { timeout: 1800 }); } catch {}
  const remaining = readLocal().filter((item) => String(item.id) !== String(id));
  writeLocal(remaining);
  return remaining;
}

export function formatTimestamp(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Recently posted';
  return new Intl.DateTimeFormat('en', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' }).format(date);
}