const fs = require('fs/promises');
const path = require('path');
const { randomUUID } = require('crypto');

const DB_DIR = path.join(__dirname, '..', '..', 'data');
const DB_PATH = path.join(DB_DIR, 'tasks.json');

async function ensureDb() {
  await fs.mkdir(DB_DIR, { recursive: true });
  try {
    await fs.access(DB_PATH);
  } catch {
    await fs.writeFile(DB_PATH, JSON.stringify([]), 'utf-8');
  }
}

async function readTasks() {
  await ensureDb();
  const raw = await fs.readFile(DB_PATH, 'utf-8');
  if (!raw) return [];
  const parsed = JSON.parse(raw);
  return Array.isArray(parsed) ? parsed : [];
}

async function writeTasks(tasks) {
  await ensureDb();
  await fs.writeFile(DB_PATH, JSON.stringify(tasks, null, 2), 'utf-8');
}

function nowIso() {
  return new Date().toISOString();
}

async function getAllTasks() {
  return readTasks();
}

async function getTaskById(id) {
  const tasks = await readTasks();
  return tasks.find((t) => t.id === id) || null;
}

async function createTask({ title, description }) {
  const tasks = await readTasks();
  const created_at = nowIso();
  const task = {
    id: randomUUID(),
    title,
    description,
    completed_at: null,
    created_at,
    updated_at: created_at,
  };
  tasks.push(task);
  await writeTasks(tasks);
  return task;
}

async function updateTask(id, { title, description }) {
  const tasks = await readTasks();
  const idx = tasks.findIndex((t) => t.id === id);
  if (idx === -1) return null;

  if (typeof title !== 'undefined') tasks[idx].title = title;
  if (typeof description !== 'undefined') tasks[idx].description = description;
  tasks[idx].updated_at = nowIso();

  await writeTasks(tasks);
  return tasks[idx];
}

async function deleteTask(id) {
  const tasks = await readTasks();
  const next = tasks.filter((t) => t.id !== id);
  if (next.length === tasks.length) return false;

  await writeTasks(next);
  return true;
}

async function toggleCompleteTask(id) {
  const tasks = await readTasks();
  const idx = tasks.findIndex((t) => t.id === id);
  if (idx === -1) return null;

  const completed_at = tasks[idx].completed_at ? null : nowIso();
  tasks[idx].completed_at = completed_at;
  tasks[idx].updated_at = nowIso();

  await writeTasks(tasks);
  return tasks[idx];
}

module.exports = {
  getAllTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
  toggleCompleteTask,
};

