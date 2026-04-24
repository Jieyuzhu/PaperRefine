/**
 * auth.js - 认证路由模块
 */
const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { getDB, saveDB } = require('./db');

const router = express.Router();
const JWT_SECRET = 'paperrefine_secret_key_2026';

// 注册
router.post('/register', async (req, res) => {
  try {
    const { username, email, password } = req.body;
    if (!username || !email || !password) {
      return res.status(400).json({ error: '请填写所有必填字段' });
    }
    if (password.length < 6) {
      return res.status(400).json({ error: '密码至少6位' });
    }

    const db = await getDB();
    const existing = db.exec("SELECT id FROM users WHERE username = ? OR email = ?", [username, email]);
    if (existing.length > 0 && existing[0].values.length > 0) {
      return res.status(400).json({ error: '用户名或邮箱已存在' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    db.run("INSERT INTO users (username, email, password) VALUES (?, ?, ?)", [username, email, hashedPassword]);
    saveDB();

    const userResult = db.exec("SELECT id FROM users WHERE username = ?", [username]);
    const userId = userResult[0].values[0][0];

    const token = jwt.sign({ userId, username }, JWT_SECRET, { expiresIn: '7d' });
    res.json({ token, user: { id: userId, username, email } });
  } catch (err) {
    console.error('Register error:', err);
    res.status(500).json({ error: '注册失败，请重试' });
  }
});

// 登录
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ error: '请输入用户名和密码' });
    }

    const db = await getDB();
    const result = db.exec("SELECT id, username, email, password FROM users WHERE username = ? OR email = ?", [username, username]);
    if (result.length === 0 || result[0].values.length === 0) {
      return res.status(401).json({ error: '用户名或密码错误' });
    }

    const [userId, uname, email, hashedPassword] = result[0].values[0];
    const valid = await bcrypt.compare(password, hashedPassword);
    if (!valid) {
      return res.status(401).json({ error: '用户名或密码错误' });
    }

    const token = jwt.sign({ userId, username: uname }, JWT_SECRET, { expiresIn: '7d' });
    res.json({ token, user: { id: userId, username: uname, email } });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: '登录失败，请重试' });
  }
});

// 获取用户信息
router.get('/me', async (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ error: '未登录' });

    const decoded = jwt.verify(token, JWT_SECRET);
    const db = await getDB();
    const result = db.exec("SELECT id, username, email, created_at FROM users WHERE id = ?", [decoded.userId]);
    if (result.length === 0 || result[0].values.length === 0) {
      return res.status(404).json({ error: '用户不存在' });
    }

    const [id, username, email, created_at] = result[0].values[0];
    res.json({ user: { id, username, email, created_at } });
  } catch (err) {
    res.status(401).json({ error: '登录已过期，请重新登录' });
  }
});

// Auth middleware
function authMiddleware(req, res, next) {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ error: '未登录' });
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ error: '登录已过期' });
  }
}

module.exports = { router, authMiddleware, JWT_SECRET };
