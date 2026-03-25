const express = require('express');
const tasksRepository = require('../repositories/tasks.repository');

const router = express.Router();

function normalizeStr(value) {
  return String(value).trim().toLowerCase();
}

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

router.post('/', async (req, res) => {
  const { title, description } = req.body || {};

  if (!isNonEmptyString(title) || !isNonEmptyString(description)) {
    return res.status(400).json({
      message: '`title` e `description` são obrigatórios e devem ser strings não vazias',
    });
  }

  const task = await tasksRepository.createTask({
    title: title.trim(),
    description: description.trim(),
  });

  return res.status(201).json(task);
});

router.get('/', async (req, res) => {
  const { title, description } = req.query || {};

  let tasks = await tasksRepository.getAllTasks();

  if (typeof title !== 'undefined' && String(title).trim() !== '') {
    const q = normalizeStr(title);
    tasks = tasks.filter((t) => normalizeStr(t.title).includes(q));
  }

  if (typeof description !== 'undefined' && String(description).trim() !== '') {
    const q = normalizeStr(description);
    tasks = tasks.filter((t) => normalizeStr(t.description).includes(q));
  }

  return res.json(tasks);
});

router.put('/:id', async (req, res) => {
  const { id } = req.params;
  const { title, description } = req.body || {};

  const hasTitle = typeof title !== 'undefined';
  const hasDescription = typeof description !== 'undefined';

  if (!hasTitle && !hasDescription) {
    return res.status(400).json({
      message: 'Envie `title` e/ou `description` para atualizar',
    });
  }

  if (hasTitle && !isNonEmptyString(title)) {
    return res.status(400).json({ message: '`title` deve ser uma string não vazia' });
  }

  if (hasDescription && !isNonEmptyString(description)) {
    return res.status(400).json({ message: '`description` deve ser uma string não vazia' });
  }

  const updated = await tasksRepository.updateTask(id, {
    ...(hasTitle ? { title: title.trim() } : {}),
    ...(hasDescription ? { description: description.trim() } : {}),
  });

  if (!updated) {
    return res.status(404).json({ message: `Tarefa com id \`${id}\` não existe` });
  }

  return res.json(updated);
});

router.delete('/:id', async (req, res) => {
  const { id } = req.params;

  const existing = await tasksRepository.getTaskById(id);
  if (!existing) {
    return res.status(404).json({ message: `Tarefa com id \`${id}\` não existe` });
  }

  await tasksRepository.deleteTask(id);
  return res.status(204).send();
});

router.patch('/:id/completea', async (req, res) => {
  const { id } = req.params;

  const updated = await tasksRepository.toggleCompleteTask(id);
  if (!updated) {
    return res.status(404).json({ message: `Tarefa com id \`${id}\` não existe` });
  }

  return res.json(updated);
});

module.exports = router;

