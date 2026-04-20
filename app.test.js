/**
 * @jest-environment jsdom
 */

const { createTask, renderTask, getTasksFromStorage, saveTasksToStorage } = require('./app.js');

beforeEach(() => {
  localStorage.clear();
  document.body.innerHTML = `
    <input id="task-input" type="text" />
    <button id="add-btn">Add</button>
    <ul id="task-list"></ul>
  `;
});

describe('createTask', () => {
  test('creates a task object with id, text, completed=false', () => {
    const task = createTask('Buy groceries');
    expect(task.text).toBe('Buy groceries');
    expect(task.completed).toBe(false);
    expect(task.id).toBeDefined();
  });

  test('trims whitespace from task text', () => {
    const task = createTask('  clean house  ');
    expect(task.text).toBe('clean house');
  });
});

describe('saveTasksToStorage / getTasksFromStorage', () => {
  test('persists tasks and retrieves them', () => {
    const tasks = [createTask('Task A'), createTask('Task B')];
    saveTasksToStorage(tasks);
    const loaded = getTasksFromStorage();
    expect(loaded).toHaveLength(2);
    expect(loaded[0].text).toBe('Task A');
  });

  test('returns empty array when localStorage is empty', () => {
    expect(getTasksFromStorage()).toEqual([]);
  });
});

describe('renderTask', () => {
  test('appends a list item to the task list', () => {
    const task = createTask('Write tests');
    const list = document.getElementById('task-list');
    renderTask(task, list);
    expect(list.children).toHaveLength(1);
    expect(list.innerHTML).toContain('Write tests');
  });

  test('does not add task with empty text', () => {
    expect(() => createTask('')).toThrow();
  });
});
