# Campus Week

A small, browser-based study planner for keeping classes, assignments and deadlines in one place.

## Run it

No installation or build step is needed.

1. Download or clone this repository.
2. Open `index.html` in a modern browser.
3. Add your classes, assignments, deadlines and personal reminders.

The planner stores its data in the browser's `localStorage`, so entries remain after refreshing the page on the same browser and device.

## What it does

- Add, edit and remove planner items.
- Mark an item as complete and undo that action.
- Filter the list by day of the week and item type.
- Sort unfinished work by date and time.
- Highlight overdue items and items due today.
- Show a summary of total, completed and attention-needed items.

## Built with

- HTML
- CSS
- Vanilla JavaScript (ES6)
- Browser `localStorage` and the built-in Date API

## JavaScript concepts demonstrated

- `StudyItem` and `StudyPlanner` classes
- Array methods: `map()`, `filter()`, `sort()`
- DOM selection, event listeners and event delegation
- Form handling and validation
- Date parsing and formatting
- JSON serialization for browser storage

## Storage note

This is a front-end learning project. Data is saved locally in the browser and is not synced between devices or browsers. Clearing browser site data will remove the saved planner items.

## Suggested presentation walkthrough

1. Add a class with a day, date and time.
2. Add an assignment and a deadline.
3. Filter by a weekday, then by item type.
4. Mark an item complete and show the summary update.
5. Refresh the page to demonstrate persistence.
6. Edit an item and remove one to demonstrate the remaining DOM events.

---

Built as a SIWES frontend development project.
