# Campus Week — React Edition

A responsive weekly study planner for classes, assignments, deadlines and personal tasks. Built with React 18, JSX and Vite, with a warm editorial interface.

## Run locally

1. Install Node.js (LTS).
2. Clone this repository and open the folder in VS Code.
3. Run `npm install`.
4. Run `npm run dev` and open the local URL printed by Vite (usually `http://localhost:5173`).

To test a production build, run `npm run build`. The generated site is placed in `dist/`.

## Features

- Add, edit and delete classes, assignments, deadlines and personal tasks.
- Filter the planner by weekday and item type.
- Mark items complete and undo completion.
- Sort unfinished items by date and time.
- Dashboard totals for all items, completed items and due/overdue items.
- Save planner items in browser `localStorage`.
- Responsive desktop and mobile layout.

## Required concepts demonstrated

| Topic | Where to find it |
|---|---|
| Virtual DOM | React updates the rendered interface when component state changes. See `src/App.jsx`. |
| State | `useState` manages planner items, filters and form state in `src/App.jsx`. |
| Props | `StatCard`, `PlannerItem`, `ItemForm` and `WeekStamp` receive values and callbacks through props. |
| JSX | All React UI is written in `.jsx` files. |
| Functional components | `App`, `StatCard`, `PlannerItem` and `ItemForm`. |
| Class components | `WeekStamp` in `src/components/WeekStamp.jsx`. |
| Lifecycle | `componentDidMount()` in `WeekStamp` and `useEffect()` in `App.jsx` / `ItemForm.jsx`. |
| Fragments | `<>...</>` in `App.jsx` and `ItemForm.jsx`. |
| React event handlers | `onClick`, `onChange`, `onSubmit` and `onMouseDown` across components. |
| Reusable components | `StatCard`, `PlannerItem`, `ItemForm` and `WeekStamp`. |
| ES6 features | Classes, constructors, getters, destructuring, spread, template strings, optional chaining, modules and arrow functions. |
| Scope | Component-local variables/state, function parameters and module-level exports. |
| `let` / `const` | Used throughout; `let` appears in the copied-array deletion example. |
| Arrow functions | Event handlers, callbacks and helper functions. |
| `map()` | Rendering day filters and planner items; updating planner items. |
| `filter()` | Filtering by day/type and finding counts. |
| `reduce()` | Calculates dashboard statistics in `src/App.jsx`. |
| `forEach()` | Builds a day-by-day summary in `logDaySummary()` in `src/App.jsx`. |
| `splice()` | Removes an item from a copied array in `deleteItem()` in `src/App.jsx`. |
| Objects | Study item data, component props and the summary accumulator object. |

### Virtual DOM note

The Virtual DOM is handled internally by React; you do not create it manually. When state changes, React compares the updated element tree with the previous one and applies the necessary changes to the browser DOM.

### Why the delete function copies the array first

React state should be treated as immutable. The project creates a copy with `[...items]`, then calls `splice()` on that copy. This demonstrates `splice()` without mutating the existing state array.

## Suggested SIWES presentation

1. Explain the problem: keeping track of classes and deadlines during a busy week.
2. Demonstrate adding, editing, completing and deleting a planner item.
3. Show the day and type filters and the dashboard counts updating.
4. Refresh the page to demonstrate `localStorage` persistence.
5. Explain `useState`, `useEffect`, props, JSX and reusable components.
6. Point out the class component lifecycle method and the `map`, `filter`, `reduce`, `forEach` and `splice` examples.

## Storage limitation

Data is stored locally in the browser. It is not synced between devices, and clearing browser storage removes the saved planner data.

## Deployment

The repository includes a GitHub Actions workflow for GitHub Pages. After the workflow succeeds, the site should be available at:

https://musagaya.github.io/campus-week/

In GitHub, open **Settings → Pages** and set the build/deployment source to **GitHub Actions** if it is not already selected.