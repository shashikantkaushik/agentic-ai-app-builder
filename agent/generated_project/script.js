/*
  script.js – Core logic for ColorfulTodo
  Implements Task model, TaskManager, UI rendering, event handling, persistence, dark mode, drag‑and‑drop, filtering, and searching.
*/

// ---------- Utility ----------
/** Simple debounce function */
function debounce(fn, delay) {
  let timeout;
  return (...args) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => fn.apply(this, args), delay);
  };
}

// ---------- Data Model ----------
class Task {
  constructor(id, title, dueDate, priority, completed = false) {
    this.id = id;
    this.title = title;
    this.dueDate = dueDate; // expected format: YYYY-MM-DD or empty string
    this.priority = priority; // low | medium | high
    this.completed = completed;
  }

  toJSON() {
    return {
      id: this.id,
      title: this.title,
      dueDate: this.dueDate,
      priority: this.priority,
      completed: this.completed,
    };
  }
}

// ---------- Task Manager ----------
class TaskManager {
  // private field for tasks array
  #tasks = [];

  constructor() {
    this.storageKey = 'colorfulTodoTasks';
  }

  get tasks() {
    return this.#tasks;
  }

  load() {
    const raw = localStorage.getItem(this.storageKey);
    if (raw) {
      try {
        const data = JSON.parse(raw);
        this.#tasks = data.map(item => new Task(item.id, item.title, item.dueDate, item.priority, item.completed));
      } catch (e) {
        console.error('Failed to parse tasks from storage', e);
        this.#tasks = [];
      }
    }
  }

  save() {
    const plain = this.#tasks.map(t => t.toJSON());
    localStorage.setItem(this.storageKey, JSON.stringify(plain));
  }

  add(taskData) {
    const id = Date.now().toString();
    const task = new Task(id, taskData.title, taskData.dueDate || '', taskData.priority || 'medium');
    this.#tasks.push(task);
    this.save();
    renderTask(task);
  }

  edit(id, updates) {
    const task = this.#tasks.find(t => t.id === id);
    if (!task) return;
    Object.assign(task, updates);
    this.save();
    // Re‑render the whole list to reflect possible changes (e.g., priority badge)
    renderList(getCurrentView());
  }

  toggleComplete(id) {
    const task = this.#tasks.find(t => t.id === id);
    if (!task) return;
    task.completed = !task.completed;
    this.save();
    // Update DOM element directly for quick feedback
    const li = document.querySelector(`.task-item[data-id="${id}"]`);
    if (li) {
      const checkbox = li.querySelector('.complete-checkbox');
      if (checkbox) checkbox.checked = task.completed;
      const titleSpan = li.querySelector('.task-title');
      if (titleSpan) {
        if (task.completed) titleSpan.classList.add('completed');
        else titleSpan.classList.remove('completed');
      }
    }
  }

  delete(id) {
    const index = this.#tasks.findIndex(t => t.id === id);
    if (index === -1) return;
    if (!confirm('Delete this task?')) return;
    // Animate removal
    const li = document.querySelector(`.task-item[data-id="${id}"]`);
    if (li) {
      li.dataset.state = 'exit';
      li.addEventListener('animationend', () => {
        li.remove();
      });
    }
    this.#tasks.splice(index, 1);
    this.save();
  }

  filter(mode = 'all') {
    switch (mode) {
      case 'active':
        return this.#tasks.filter(t => !t.completed);
      case 'completed':
        return this.#tasks.filter(t => t.completed);
      case 'all':
      default:
        return [...this.#tasks];
    }
  }

  search(keyword = '') {
    const lower = keyword.trim().toLowerCase();
    if (!lower) return this.#tasks;
    return this.#tasks.filter(t => t.title.toLowerCase().includes(lower));
  }

  reorder(oldIndex, newIndex) {
    if (oldIndex < 0 || oldIndex >= this.#tasks.length || newIndex < 0 || newIndex >= this.#tasks.length) return;
    const [moved] = this.#tasks.splice(oldIndex, 1);
    this.#tasks.splice(newIndex, 0, moved);
    this.save();
  }
}

// ---------- UI Rendering ----------
const taskListEl = document.getElementById('taskList');

function createTaskElement(task) {
  const li = document.createElement('li');
  li.className = 'task-item';
  li.dataset.id = task.id;
  li.dataset.priority = task.priority;
  li.draggable = true; // enable drag‑and‑drop

  // Build inner HTML
  li.innerHTML = `
    <span class="drag-handle" aria-label="Drag" title="Drag to reorder">
      <svg><use href="#icon-drag"></use></svg>
    </span>
    <input type="checkbox" class="complete-checkbox" ${task.completed ? 'checked' : ''} aria-label="Mark complete">
    <span class="task-title ${task.completed ? 'completed' : ''}" contenteditable="true">${task.title}</span>
    <span class="due-date">${task.dueDate || ''}</span>
    <span class="priority-badge">${task.priority}</span>
    <button class="edit-btn" aria-label="Edit"><svg><use href="#icon-edit"></use></svg></button>
    <button class="delete-btn" aria-label="Delete"><svg><use href="#icon-delete"></use></svg></button>
  `;

  // ----- Event Listeners -----
  // Completion toggle
  const checkbox = li.querySelector('.complete-checkbox');
  checkbox.addEventListener('change', () => taskManager.toggleComplete(task.id));

  // Title editing (blur & Enter key)
  const titleSpan = li.querySelector('.task-title');
  titleSpan.addEventListener('blur', () => {
    const newTitle = titleSpan.textContent.trim();
    if (newTitle && newTitle !== task.title) {
      taskManager.edit(task.id, { title: newTitle });
    } else {
      // revert to original if empty
      if (!newTitle) titleSpan.textContent = task.title;
    }
  });
  titleSpan.addEventListener('keydown', e => {
    if (e.key === 'Enter') {
      e.preventDefault();
      titleSpan.blur();
    }
  });

  // Delete button
  const deleteBtn = li.querySelector('.delete-btn');
  deleteBtn.addEventListener('click', () => taskManager.delete(task.id));

  // Edit button – simply focus the title
  const editBtn = li.querySelector('.edit-btn');
  editBtn.addEventListener('click', () => titleSpan.focus());

  // Drag events (handled globally but we need to set dataTransfer)
  li.addEventListener('dragstart', e => {
    e.dataTransfer.setData('text/plain', task.id);
    li.classList.add('dragging');
    // For Firefox compatibility
    e.dataTransfer.effectAllowed = 'move';
  });
  li.addEventListener('dragend', () => {
    li.classList.remove('dragging');
  });

  return li;
}

function renderTask(task) {
  const li = createTaskElement(task);
  taskListEl.appendChild(li);
}

function clearTaskList() {
  taskListEl.innerHTML = '';
}

function renderList(tasksArray) {
  clearTaskList();
  const fragment = document.createDocumentFragment();
  tasksArray.forEach(task => {
    const li = createTaskElement(task);
    fragment.appendChild(li);
  });
  taskListEl.appendChild(fragment);
}

// ---------- Filtering & Searching Helpers ----------
let currentFilter = 'all';
let currentSearch = '';

function getCurrentView() {
  const filtered = taskManager.filter(currentFilter);
  if (currentSearch.trim()) {
    const lower = currentSearch.trim().toLowerCase();
    return filtered.filter(t => t.title.toLowerCase().includes(lower));
  }
  return filtered;
}

// ---------- Event Bindings ----------
// Form submission for new tasks
const newTaskForm = document.getElementById('newTaskForm');
const taskTitleInput = document.getElementById('taskTitle');
const taskDueDateInput = document.getElementById('taskDueDate');
const taskPrioritySelect = document.getElementById('taskPriority');

newTaskForm.addEventListener('submit', e => {
  e.preventDefault();
  const title = taskTitleInput.value.trim();
  if (!title) return; // validation
  const data = {
    title,
    dueDate: taskDueDateInput.value,
    priority: taskPrioritySelect.value,
  };
  taskManager.add(data);
  // Reset inputs
  taskTitleInput.value = '';
  taskDueDateInput.value = '';
  taskPrioritySelect.value = 'medium';
  // Focus back to title for rapid entry
  taskTitleInput.focus();
});

// Keyboard shortcuts for the title input
taskTitleInput.addEventListener('keydown', e => {
  if (e.key === 'Enter') {
    e.preventDefault();
    newTaskForm.requestSubmit();
  } else if (e.key === 'Escape') {
    taskTitleInput.blur();
  }
});

// Filter buttons delegation
const filterButtonsContainer = document.getElementById('filterButtons');
filterButtonsContainer.addEventListener('click', e => {
  const btn = e.target.closest('button[data-filter]');
  if (!btn) return;
  const mode = btn.dataset.filter;
  currentFilter = mode;
  // Update active class
  filterButtonsContainer.querySelectorAll('button').forEach(b => b.classList.toggle('active', b === btn));
  renderList(getCurrentView());
});

// Search input with debounce
const searchInput = document.getElementById('searchInput');
searchInput.addEventListener('input', debounce(e => {
  currentSearch = e.target.value;
  renderList(getCurrentView());
}, 200));

// Dark mode toggle
const darkModeToggle = document.getElementById('darkModeToggle');
const themeKey = 'colorfulTodoTheme';
function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  localStorage.setItem(themeKey, theme);
}
// Initialise theme from storage or default to light
const storedTheme = localStorage.getItem(themeKey) || 'light';
applyTheme(storedTheme);

darkModeToggle.addEventListener('click', () => {
  const newTheme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  applyTheme(newTheme);
});

// ---------- Drag‑and‑Drop for Reordering ----------
function getDragAfterElement(container, y) {
  const draggableElements = [...container.querySelectorAll('.task-item:not(.dragging)')];
  return draggableElements.reduce((closest, child) => {
    const box = child.getBoundingClientRect();
    const offset = y - box.top - box.height / 2;
    if (offset < 0 && offset > closest.offset) {
      return { offset: offset, element: child };
    } else {
      return closest;
    }
  }, { offset: Number.NEGATIVE_INFINITY }).element;
}

taskListEl.addEventListener('dragover', e => {
  e.preventDefault(); // allow drop
  const afterElement = getDragAfterElement(taskListEl, e.clientY);
  const dragging = taskListEl.querySelector('.dragging');
  if (!dragging) return;
  if (afterElement == null) {
    taskListEl.appendChild(dragging);
  } else {
    taskListEl.insertBefore(dragging, afterElement);
  }
});

taskListEl.addEventListener('drop', e => {
  e.preventDefault();
  const draggedId = e.dataTransfer.getData('text/plain');
  const draggingEl = taskListEl.querySelector(`.task-item[data-id="${draggedId}"]`);
  if (!draggingEl) return;
  // Determine new index based on DOM order
  const newIndex = Array.from(taskListEl.children).indexOf(draggingEl);
  const oldIndex = taskManager.tasks.findIndex(t => t.id === draggedId);
  if (oldIndex !== -1 && newIndex !== -1 && oldIndex !== newIndex) {
    taskManager.reorder(oldIndex, newIndex);
    // Re‑render to sync any internal state (e.g., data‑priority unchanged though)
    renderList(getCurrentView());
  }
});

// ---------- Initialise Application ----------
const taskManager = new TaskManager();
taskManager.load();
// Initial render respecting any persisted filter/search (defaults are fine)
renderList(getCurrentView());

// Ensure focus outline visibility for keyboard users (already handled by CSS :focus-visible)

