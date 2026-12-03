import axios from 'axios';

const API_URL = '/api/results';
const STORAGE_KEY = 'smart-results-viewer-records';

export const sampleResults = [
  { id: 1, courseCode: 'CSC 301', courseTitle: 'Data Structures and Algorithms', semester: '2025/2026 First', units: 3, score: 78, grade: 'A' },
  { id: 2, courseCode: 'CSC 303', courseTitle: 'Operating Systems', semester: '2025/2026 First', units: 3, score: 66, grade: 'B' },
  { id: 3, courseCode: 'CSC 305', courseTitle: 'Database Management Systems', semester: '2025/2026 First', units: 3, score: 72, grade: 'A' },
  { id: 4, courseCode: 'CSC 307', courseTitle: 'Computer Networks', semester: '2025/2026 First', units: 2, score: 58, grade: 'C' },
  { id: 5, courseCode: 'MTH 301', courseTitle: 'Numerical Analysis', semester: '2025/2026 First', units: 3, score: 62, grade: 'B' },
  { id: 6, courseCode: 'GST 301', courseTitle: 'Entrepreneurship Studies', semester: '2025/2026 First', units: 2, score: 81, grade: 'A' },
  { id: 7, courseCode: 'CSC 302', courseTitle: 'Software Engineering', semester: '2025/2026 Second', units: 3, score: 74, grade: 'A' },
  { id: 8, courseCode: 'CSC 304', courseTitle: 'Artificial Intelligence', semester: '2025/2026 Second', units: 3, score: 68, grade: 'B' },
  { id: 9, courseCode: 'CSC 301', courseTitle: 'Data Structures and Algorithms', semester: '2024/2025 Second', units: 3, score: 55, grade: 'C' },
  { id: 10, courseCode: 'CSC 303', courseTitle: 'Operating Systems', semester: '2024/2025 Second', units: 3, score: 47, grade: 'D' },
  { id: 11, courseCode: 'MTH 301', courseTitle: 'Numerical Analysis', semester: '2024/2025 Second', units: 3, score: 64, grade: 'B' },
  { id: 12, courseCode: 'GST 301', courseTitle: 'Entrepreneurship Studies', semester: '2024/2025 Second', units: 2, score: 43, grade: 'E' },
  { id: 13, courseCode: 'CSC 305', courseTitle: 'Database Management Systems', semester: '2024/2025 First', units: 3, score: 39, grade: 'F' },
  { id: 14, courseCode: 'CSC 307', courseTitle: 'Computer Networks', semester: '2024/2025 First', units: 2, score: 53, grade: 'C' },
  { id: 15, courseCode: 'CSC 302', courseTitle: 'Software Engineering', semester: '2024/2025 First', units: 3, score: 71, grade: 'A' },
  { id: 16, courseCode: 'CSC 304', courseTitle: 'Artificial Intelligence', semester: '2024/2025 First', units: 3, score: 61, grade: 'B' }
];

export function gradePoints(grade) {
  return ({ A: 5, B: 4, C: 3, D: 2, E: 1, F: 0 })[grade] ?? 0;
}
export function gradeColor(grade) {
  return ({ A: '#26734d', B: '#4d8c69', C: '#9b873d', D: '#c17a37', E: '#c56a43', F: '#bd514d' })[grade] || '#77827c';
}

export async function getResults() {
  try {
    const response = await axios.get(API_URL, { timeout: 2200 });
    if (Array.isArray(response.data) && response.data.length) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(response.data));
      return { items: response.data, source: 'api' };
    }
  } catch { /* Static hosting has no JSON Server; use the local demo dataset. */ }
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
    if (Array.isArray(saved) && saved.length) return { items: saved, source: 'local-storage' };
  } catch { /* Recover with the sample records below. */ }
  return { items: sampleResults, source: 'sample-data' };
}

export function downloadResults(items) {
  const columns = ['Course Code', 'Course Title', 'Semester', 'Credit Units', 'Score', 'Grade', 'Grade Point'];
  const rows = items.map((item) => [item.courseCode, item.courseTitle, item.semester, item.units, item.score, item.grade, gradePoints(item.grade)]);
  const csv = [columns, ...rows].map((row) => row.map((value) => '"' + String(value ?? '').replaceAll('"', '""') + '"').join(',')).join('\r\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'student-results-summary.csv';
  link.click();
  URL.revokeObjectURL(url);
}
