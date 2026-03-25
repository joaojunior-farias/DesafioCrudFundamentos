const express = require('express');
const tasksRouter = require('./routes/tasks.routes');

const app = express();

app.use(express.json());

app.use('/tasks', tasksRouter);

app.get('/health', (_req, res) => {
  res.json({ ok: true });
});

// Erros não tratados
app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ message: 'Internal server error' });
});

module.exports = app;

