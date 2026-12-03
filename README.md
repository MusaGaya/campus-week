# Campus Digital Noticeboard

A responsive, real-time-style campus announcement board built with **React, Tailwind CSS, Axios and JSON Server**. Students can browse campus updates, search announcements and filter by category. An admin view provides a simple form for publishing and deleting announcements.

## Features

- Announcement feed with publication timestamps and author names.
- Three categories: Academic, Events and General.
- Live search across announcement titles, details, authors and categories.
- Category filtering and newest-first sorting.
- Admin mode with a simple announcement publishing form and delete controls.
- Automatic refresh every 15 seconds.
- Responsive card-based layout with category colour coding.
- Axios requests to a JSON Server API.
- LocalStorage fallback so the noticeboard remains usable when the mock API is unavailable.

## Tech stack

- HTML5, CSS3, JavaScript (ES6)
- React 18 and JSX
- Tailwind CSS
- Axios
- JSON Server
- Vite

## Run the project locally

1. Install Node.js (LTS).
2. Clone this repository and open the project folder.
3. Install packages:

   ```bash
   npm install
   ```

4. Start the React app and JSON Server together:

   ```bash
   npm run dev
   ```

5. Open the Vite address shown in your terminal (usually `http://localhost:5173`).

Vite proxies `/api` requests to JSON Server on port `3001`. JSON Server reads and updates the sample data in `db.json`.

## How the main logic works

- `src/App.jsx` contains the main React app, category filters, search, admin mode and announcement cards.
- `src/data.js` uses Axios to retrieve, create and delete announcements through the JSON Server API.
- If the API is unavailable (for example, on a static deployment), the data layer uses browser LocalStorage as a fallback.
- A React effect starts a 15-second `setInterval` refresh and clears it when the component unmounts.
- React `useState` manages announcements, search text, selected category, admin mode and form visibility.
- `useMemo` filters and sorts the visible announcement feed.
- `useEffect` handles initial loading, automatic refresh and temporary success messages.

## Build for production

```bash
npm run build
npm run preview
```

Vite creates the production site in the `dist/` folder.

## Deployment

### Netlify
1. Import this GitHub repository into Netlify.
2. Set the build command to `npm run build`.
3. Set the publish directory to `dist`.
4. Deploy.

The static Netlify deployment uses LocalStorage fallback because JSON Server is a development mock API and is not hosted by the static site. To make announcements shared across all visitors in a live deployment, connect the Axios data layer to a hosted API service.

### GitHub Pages
The repository also includes a GitHub Actions workflow at `.github/workflows/deploy.yml`. Enable **Settings → Pages → Build and deployment → GitHub Actions**. The site is configured for the existing repository path:

https://musagaya.github.io/campus-week/

## Notes for demonstration

- Use the category buttons to filter Academic, Events and General announcements.
- Search for a word from an announcement title or body.
- Select **Admin access**, then **New post** to publish an announcement.
- In local development, add an announcement and watch it appear in `db.json` through JSON Server.
- Wait 15 seconds or refresh manually to see the feed refresh.
- Stop JSON Server to demonstrate the LocalStorage fallback.

## Project goal

To provide students and faculty with a central, easy-to-use place to find important campus announcements and event updates.