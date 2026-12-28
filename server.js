const express = require('express');
const { users, documents, employees } = require('./data');

const app = express();
const port = Number(process.env.PORT ?? 3000);
let nextDocumentId = Math.max(0, ...documents.map((document) => document.id)) + 1;

function loggingMiddleware(req, res, next) {
  const timestamp = new Date().toISOString();
  console.log(`[${timestamp}] ${req.method} ${req.originalUrl}`);
  next();
}

app.use(loggingMiddleware);
app.use(express.json());

function authMiddleware(req, res, next) {
  const login = req.get('X-Login');
  const password = req.get('X-Password');
  const user = users.find((entry) => entry.login === login && entry.password === password);

  if (!user) {
    return res.status(401).json({
      message: 'Authentication failed. Please provide valid credentials in headers X-Login and X-Password.',
    });
  }

  req.user = { login: user.login, role: user.role };
  next();
}

function adminOnlyMiddleware(req, res, next) {
  if (req.user?.role !== 'admin') {
    return res.status(403).json({ message: 'Access denied. Admin role required.' });
  }

  next();
}

app.get('/', (req, res) => {
  res.send('Hello World! The server is running.');
});

app.get('/documents', authMiddleware, (req, res) => {
  res.status(200).json(documents);
});

app.post('/documents', authMiddleware, (req, res) => {
  const { title, content } = req.body ?? {};
  if (typeof title !== 'string' || !title.trim() || typeof content !== 'string' || !content.trim()) {
    return res.status(400).json({ message: 'Fields "title" and "content" must be non-empty strings.' });
  }

  const newDocument = { id: nextDocumentId++, title, content };
  documents.push(newDocument);
  res.status(201).json(newDocument);
});

app.delete('/documents/:id', authMiddleware, (req, res) => {
  const { id } = req.params;
  const index = /^\d+$/.test(id) ? documents.findIndex((document) => document.id === Number(id)) : -1;
  if (index === -1) {
    return res.status(404).json({ message: 'Document not found.' });
  }

  documents.splice(index, 1);
  res.status(204).send();
});

app.get('/employees', authMiddleware, adminOnlyMiddleware, (req, res) => {
  res.status(200).json(employees);
});

app.use((req, res) => {
  res.status(404).json({ message: 'Route not found.' });
});

app.use((error, req, res, next) => {
  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'Invalid JSON body.' });
  }
  next(error);
});

app.listen(port, 'localhost', () => {
  console.log(`Server is running on http://localhost:${port}`);
});
