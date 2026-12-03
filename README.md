# Smart Results Viewer

A responsive student results dashboard built with React, Tailwind CSS, Axios and Chart.js. It helps students review course grades, filter results by semester or course, and understand their academic performance through charts and summary statistics.

## Features

- Search course results by course code, title, semester, score or grade.
- Filter dynamically by semester and course.
- Results table with colour-coded grades and grade points.
- GPA performance line chart across semesters.
- Doughnut chart showing grade distribution.
- Summary cards for course count, average score, estimated GPA and pass rate.
- Export the currently filtered results to CSV.
- Axios requests to a JSON Server API during local development.
- Sample data and LocalStorage fallback for static hosting.
- Responsive desktop and mobile layout.

## Tech stack

- React 18 and JavaScript
- Tailwind CSS and custom responsive CSS
- Chart.js with react-chartjs-2
- Axios
- JSON Server
- Vite

## Run locally

1. Install Node.js LTS.
2. Clone this repository and open the folder.
3. Install dependencies:

   \`\`\`bash
   npm install
   \`\`\`

4. Start the React app and JSON Server:

   \`\`\`bash
   npm run dev
   \`\`\`

5. Open the Vite URL shown in your terminal (usually \`http://localhost:5173\`).

Vite proxies \`/api\` requests to JSON Server on port \`3001\`. JSON Server reads the sample results from \`db.json\`.

## How it works

- \`src/App.jsx\` contains the dashboard, search and filters, summary cards, charts and results table.
- \`src/data.js\` contains the sample student records, Axios fetching, grade-point helpers and CSV export.
- \`db.json\` provides the local JSON Server dataset.
- When the API is unavailable (such as on GitHub Pages), the app uses saved LocalStorage records or its built-in sample dataset.
- Chart.js renders the semester GPA trend and grade distribution.

## Build

\`\`\`bash
npm run build
npm run preview
\`\`\`

Vite writes the production site to \`dist/\`.

## Deployment

The repository includes a GitHub Actions workflow at \`.github/workflows/deploy.yml\`.

1. Open **Settings → Pages**.
2. Set the source to **GitHub Actions**.
3. Push changes to \`main\`; the workflow builds and deploys the \`dist/\` folder.

Project URL:

https://musagaya.github.io/campus-week/

## Demo notes

- Use the semester and course selectors to filter the results.
- Search for a course code such as \`CSC 301\`.
- Review the GPA trend and grade distribution charts.
- Export the filtered table with **Export CSV**.
- The displayed academic records are fictional sample data for demonstration only. They are not official university results.

## Project goal

To make academic performance easier to understand by presenting course results, grade distribution and semester progress in one clear dashboard.
