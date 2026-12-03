export const DAYS = [
  { value: 0, short: 'Sun', name: 'Sunday' },
  { value: 1, short: 'Mon', name: 'Monday' },
  { value: 2, short: 'Tue', name: 'Tuesday' },
  { value: 3, short: 'Wed', name: 'Wednesday' },
  { value: 4, short: 'Thu', name: 'Thursday' },
  { value: 5, short: 'Fri', name: 'Friday' },
  { value: 6, short: 'Sat', name: 'Saturday' },
];

export const TYPES = ['class', 'assignment', 'deadline', 'personal'];
export const STORAGE_KEY = 'campus-week-react-v2';

export function localDateString(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function makeId() {
  return globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export class StudyItem {
  constructor({ id, title, type, day, date, time = '', note = '', completed = false }) {
    this.id = id || makeId();
    this.title = title.trim();
    this.type = type;
    this.day = Number(day);
    this.date = date;
    this.time = time;
    this.note = note.trim();
    this.completed = Boolean(completed);
  }

  get dateObject() {
    const [year, month, day] = this.date.split('-').map(Number);
    return new Date(year, month - 1, day);
  }

  get isDue() { return this.date === localDateString(); }
  get isOverdue() { return !this.completed && this.date < localDateString(); }
}