/**
 * api.js - 核心 API 路由（改写 + 文件上传）
 */
const express = require('express');
const multer = require('multer');
const mammoth = require('mammoth');
const fs = require('fs');
const path = require('path');
const { authMiddleware } = require('./auth');
const { getDB, saveDB } = require('./db');

const router = express.Router();

// Multer config
const uploadDir = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => cb(null, Date.now() + '-' + Buffer.from(file.originalname, 'latin1').toString('utf8')),
});
const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  fileFilter: (req, file, cb) => {
    const allowed = ['.txt', '.docx', '.pdf'];
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowed.includes(ext)) cb(null, true);
    else cb(new Error('不支持的文件格式，仅支持 .txt / .docx / .pdf'));
  },
});

// 文件上传 & 文本提取
router.post('/upload', authMiddleware, upload.single('file'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: '请选择文件' });

    const filePath = req.file.path;
    const ext = path.extname(req.file.originalname).toLowerCase();
    let text = '';

    if (ext === '.txt') {
      text = fs.readFileSync(filePath, 'utf-8');
    } else if (ext === '.docx') {
      const result = await mammoth.extractRawText({ path: filePath });
      text = result.value;
    } else if (ext === '.pdf') {
      const pdfParse = require('pdf-parse');
      const dataBuffer = fs.readFileSync(filePath);
      const data = await pdfParse(dataBuffer);
      text = data.text;
    }

    // Clean up uploaded file
    fs.unlinkSync(filePath);

    res.json({ text: text.trim(), filename: req.file.originalname });
  } catch (err) {
    console.error('Upload error:', err);
    res.status(500).json({ error: '文件解析失败: ' + err.message });
  }
});

// 文本改写 API
router.post('/rewrite', authMiddleware, async (req, res) => {
  try {
    const { text, module, lang, intensity } = req.body;
    if (!text || !text.trim()) {
      return res.status(400).json({ error: '请输入文本' });
    }

    // The actual rewriting is done client-side for now
    // This endpoint records history and can be extended for server-side AI processing
    const db = await getDB();
    db.run(
      "INSERT INTO history (user_id, module, lang, intensity, original_text, rewritten_text, change_rate) VALUES (?, ?, ?, ?, ?, ?, ?)",
      [req.user.userId, module || 'rewrite', lang || 'zh', intensity || 2, text, req.body.result || '', req.body.changeRate || 0]
    );
    saveDB();

    res.json({ success: true, historyId: db.exec("SELECT last_insert_rowid()")[0].values[0][0] });
  } catch (err) {
    console.error('Rewrite error:', err);
    res.status(500).json({ error: '保存失败' });
  }
});

// 获取历史记录
router.get('/history', authMiddleware, async (req, res) => {
  try {
    const db = await getDB();
    const result = db.exec(
      "SELECT id, module, lang, intensity, original_text, rewritten_text, change_rate, created_at FROM history WHERE user_id = ? ORDER BY created_at DESC LIMIT 50",
      [req.user.userId]
    );

    if (result.length === 0) return res.json({ history: [] });

    const cols = result[0].columns;
    const history = result[0].values.map(row => {
      const obj = {};
      cols.forEach((col, i) => obj[col] = row[i]);
      // Truncate text for list view
      if (obj.original_text && obj.original_text.length > 100) {
        obj.original_preview = obj.original_text.substring(0, 100) + '...';
      } else {
        obj.original_preview = obj.original_text;
      }
      return obj;
    });

    res.json({ history });
  } catch (err) {
    console.error('History error:', err);
    res.status(500).json({ error: '获取历史记录失败' });
  }
});

// 获取单条历史详情
router.get('/history/:id', authMiddleware, async (req, res) => {
  try {
    const db = await getDB();
    const result = db.exec(
      "SELECT * FROM history WHERE id = ? AND user_id = ?",
      [req.params.id, req.user.userId]
    );

    if (result.length === 0 || result[0].values.length === 0) {
      return res.status(404).json({ error: '记录不存在' });
    }

    const cols = result[0].columns;
    const obj = {};
    cols.forEach((col, i) => obj[col] = result[0].values[0][i]);
    res.json({ record: obj });
  } catch (err) {
    res.status(500).json({ error: '获取详情失败' });
  }
});

module.exports = router;
