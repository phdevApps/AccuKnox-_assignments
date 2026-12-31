# CNAPP Dashboard

A dashboard page that is built from a JSON file. Widgets can be added, removed, created and searched.

**Live site:** https://accuknox.phdev.pro/

Built with React, TypeScript, Redux Toolkit and Vite. The charts are plain SVG and CSS.

## Run it locally

You need [Node.js](https://nodejs.org) 22.12 or newer.

```bash
git clone https://github.com/phdevApps/AccuKnox-_assignments.git
cd AccuKnox-_assignments
npm install
npm run dev
```

Then open http://localhost:5173.

| Command           | What it does                                    |
| ----------------- | ----------------------------------------------- |
| `npm run dev`     | Starts the app for development                  |
| `npm test`        | Runs the tests                                  |
| `npm run build`   | Checks the types and builds the app into `dist` |
| `npm run preview` | Serves the built app at http://localhost:4173   |

## What it does

- **Dashboard from JSON.** [`public/dashboard.json`](public/dashboard.json) holds the categories and their widgets. Change the file and the page changes, without touching the code.
- **Add a widget.** "Add Widget" opens a panel with one tab per category. Tick a widget from the list, or enter a name and a text to create a new one in that category.
- **Remove a widget.** Press the cross on the widget, or untick it in the panel. It stays in the list, so it can be added again.
- **Search.** The search looks through all widgets by name, text and category. Widgets that are not on the dashboard are found too and can be added from the results.
- **Saved in the browser.** Changes are still there after a reload. "Reset to default" in the ⋮ menu goes back to the JSON.

## The JSON

```json
{
  "title": "CNAPP Dashboard",
  "categories": [
    {
      "id": "cspm",
      "name": "CSPM Executive Dashboard",
      "tab": "CSPM",
      "widgets": [{ "id": "notes", "name": "Notes", "type": "text", "text": "Any text", "visible": false }]
    }
  ]
}
```

| `type`  | Fields                                          | Shows                         |
| ------- | ----------------------------------------------- | ----------------------------- |
| `text`  | `text`                                          | A text                        |
| `donut` | `total`, `segments` (`label`, `value`, `color`) | A ring chart with its legend  |
| `bar`   | `total`, `unit`, `segments`                     | A stacked bar with its legend |
| `empty` | none                                            | "No Graph data available!"    |

Every `id` has to be unique. `"visible": false` means that the widget is offered in the panel, but is not on the dashboard at first.

## How the code is organised

```
public/dashboard.json     categories and widgets
src/store/                Redux store: loading, adding, removing, searching, saving
src/components/           top bar, toolbar, categories, widgets, "Add Widget" panel
src/App.tsx               puts the page together
src/App.test.tsx          tests, written from the user's side
```

The store keeps the JSON and the user's changes apart, and only the changes are saved. So an updated JSON shows up for everyone, also for people who have already changed their dashboard.

The numbers are sample data. The time range is sent with the request, as it would be to an API, but the static file answers with the same numbers for every range.
