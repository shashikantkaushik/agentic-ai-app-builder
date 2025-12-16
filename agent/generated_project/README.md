# ColorfulTodo

A lightweight, colorful, and highly customizable todo list web app that runs entirely in the browser. It supports adding, editing, deleting, drag‑and‑drop reordering, dark mode, and persistent storage via `localStorage`.

---

## Table of Contents
- [Installation / Setup](#installation--setup)
- [Features](#features)
- [Usage](#usage)
- [Architecture Overview](#architecture-overview)
- [Development](#development)
- [Contributing](#contributing)
- [License](#license)

---

## Installation / Setup
1. **Clone the repository**
   ```bash
   git clone https://github.com/your-username/ColorfulTodo.git
   cd ColorfulTodo
   ```
2. **Open the app**
   - Simply open `index.html` in any modern browser (Chrome, Firefox, Edge, Safari).
   - No build step is required – the app is pure HTML/CSS/JS.
3. **Optional: npm scripts**
   - If a `package.json` is present, you can install dev dependencies and run a local server:
   ```bash
   npm install
   npm run dev   # starts a local dev server (e.g., using `serve` or `live-server`)
   ```
   - This is handy for live‑reloading while developing.

---

## Features
- **Add tasks** – quick entry with an input field.
- **Edit tasks** – inline editing with `Enter` to save or `Esc` to cancel.
- **Delete tasks** – one‑click removal.
- **Drag‑and‑drop reordering** – reorder tasks by dragging the handle icon.
- **Dark mode** – toggleable via a button; respects system preference by default.
- **Color‑coded tags** – each task can be assigned a color for visual grouping.
- **Persistence** – tasks are saved to `localStorage` and restored on page load.
- **Keyboard shortcuts** – fast interaction without leaving the keyboard.

---

## Usage
### Screenshots
| Light Mode | Dark Mode |
|---|---|
| ![Light mode screenshot](https://example.com/light-mode.png) | ![Dark mode screenshot](https://example.com/dark-mode.png) |

### UI Controls
- **Add new task** – type in the top input and press `Enter` or click the **+** button.
- **Edit** – double‑click a task title, modify the text, then press `Enter` (or click the check icon) to save.
- **Delete** – click the trash‑can icon on the right side of a task.
- **Reorder** – grab the drag handle (four‑line icon) and move the task up or down.
- **Toggle Dark Mode** – click the moon/sun icon in the header.

### Keyboard Shortcuts
| Shortcut | Action |
|---|---|
| `Enter` (while focus is on the add‑task input) | Add a new task |
| `Enter` (while editing a task) | Save edit |
| `Esc` (while editing) | Cancel edit |
| `Ctrl + ↑/↓` (while a task is focused) | Move task up/down |
| `Ctrl + D` | Toggle dark mode |

---

## Architecture Overview
The project is deliberately small and consists of three core files:

| File | Purpose |
|---|---|
| `index.html` | The entry point; defines the markup, includes the SVG sprite, and loads `styles.css` & `script.js`.
| `styles.css` | All styling – layout, colors, dark‑mode theming, and BEM‑like class definitions.
| `script.js` | Application logic. It defines two main classes:
|  | **`Task`** – represents a single todo item (id, title, completed, color, timestamps, etc.).
|  | **`TaskManager`** – responsible for creating, updating, deleting, reordering, persisting tasks, and wiring UI events.

### SVG Sprite
`index.html` embeds an SVG sprite containing icons used throughout the UI (add, edit, delete, drag‑handle, dark‑mode toggle). The sprite keeps the markup clean and avoids extra HTTP requests.

---

## Development
### Adding New Features
1. **Create a feature branch** – `git checkout -b feat/your-feature`.
2. **Update the relevant file(s)** – keep JavaScript vanilla (no frameworks) and follow the existing naming conventions.
3. **BEM‑like class naming** – e.g., `todo__item`, `todo__item--completed`.
4. **Run the local server** to test changes:
   ```bash
   npx serve .   # or `python -m http.server 8000`
   ```
5. **Write documentation** – update the README if you add user‑visible functionality.

### Coding Style
- Use **vanilla JavaScript** (ES6+). No external libraries.
- Keep functions small and focused.
- Prefer `const`/`let` over `var`.
- Use **template literals** for generating HTML snippets.
- Follow the existing BEM‑like CSS naming scheme.
- Add comments where the logic is non‑trivial.

---

## Contributing
1. Fork the repository.
2. Create a new branch for your contribution.
3. Make your changes, ensuring the code follows the style guidelines above.
4. Commit with a clear message and push to your fork.
5. Open a Pull Request against the `main` branch.
6. Please read the [Code of Conduct](CODE_OF_CONDUCT.md) before contributing.

---

## License
This project is licensed under the MIT License – see the [LICENSE](LICENSE) file for details.

---

**Entry point:** Open `index.html` in a browser to start using ColorfulTodo.
