/**
 * index.js - Express 服务器入口
 */
const express = require('express');
const cors = require('cors');
const path = require('path');
const { router: authRouter } = require('./auth');
const apiRouter = require('./api');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Static files
app.use(express.static(path.join(__dirname, '..', 'public')));

// API routes
app.use('/api/auth', authRouter);
app.use('/api', apiRouter);

// SPA fallback - serve index.html for non-API routes
app.get('*', (req, res) => {
  if (!req.path.startsWith('/api')) {
    res.sendFile(path.join(__dirname, '..', 'public', 'index.html'));
  }
});

// Start
app.listen(PORT, () => {
  console.log(`\n  ✦ PaperRefine Server`);
  console.log(`  ➜ Local: http://localhost:${PORT}\n`);
});
