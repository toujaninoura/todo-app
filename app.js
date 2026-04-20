const STORAGE_KEY = 'todo-app:tasks';

function createTask(text) {
  const trimmed = (text || '').trim();
  if (!trimmed) throw new Error('Task text cannot be empty');
  return {
    id: Date.now().toString(36) + Math.random().toString(36).slice(2),
    text: trimmed,
    completed: false,
  };
}

function getTasksFromStorage() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

function saveTasksToStorage(tasks) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function renderTask(task, listEl) {
  const li = document.createElement('li');
  li.dataset.id = task.id;
  li.className = task.completed ? 'task completed' : 'task';
  li.innerHTML = `
    <input type="checkbox" class="task-check" ${task.completed ? 'checked' : ''} aria-label="Mark complete">
    <span class="task-text">${escapeHtml(task.text)}</span>
    <button class="task-delete" aria-label="Delete task">✕</button>
  `;
  listEl.appendChild(li);
}

function escapeHtml(str) {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function renderAll(tasks, listEl) {
  listEl.innerHTML = '';
  tasks.forEach((task) => renderTask(task, listEl));
}

if (typeof module !== 'undefined') {
  module.exports = { createTask, getTasksFromStorage, saveTasksToStorage, renderTask, escapeHtml };
} else {
  document.addEventListener('DOMContentLoaded', () => {
    const input = document.getElementById('task-input');
    const addBtn = document.getElementById('add-btn');
    const listEl = document.getElementById('task-list');

    let tasks = getTasksFromStorage();
    renderAll(tasks, listEl);

    function addTask() {
      const text = input.value.trim();
      if (!text) return;
      try {
        const task = createTask(text);
        tasks = [...tasks, task];
        saveTasksToStorage(tasks);
        renderTask(task, listEl);
        input.value = '';
        input.focus();
      } catch (err) {
        console.error('Failed to add task:', err.message);
      }
    }

    addBtn.addEventListener('click', addTask);
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') addTask();
    });

    listEl.addEventListener('click', (e) => {
      const li = e.target.closest('li[data-id]');
      if (!li) return;
      const id = li.dataset.id;

      if (e.target.classList.contains('task-delete')) {
        tasks = tasks.filter((t) => t.id !== id);
        saveTasksToStorage(tasks);
        li.remove();
        return;
      }

      if (e.target.classList.contains('task-check')) {
        tasks = tasks.map((t) => t.id === id ? { ...t, completed: !t.completed } : t);
        saveTasksToStorage(tasks);
        li.className = tasks.find((t) => t.id === id).completed ? 'task completed' : 'task';
      }
    });
  });
}
