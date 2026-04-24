// utils.js - 通用工具函数

const Utils = {
  // 生成随机ID
  uuid() {
    return 'id-' + Math.random().toString(36).substr(2, 9) + '-' + Date.now();
  },

  // 格式化时间
  formatTime(date = new Date()) {
    return date.toLocaleString('zh-CN', {
      year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', second: '2-digit'
    });
  },

  // 格式化文件大小
  formatFileSize(bytes) {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1048576) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / 1048576).toFixed(1) + ' MB';
  },

  // 延迟函数
  sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  },

  // 数字动画
  animateNumber(el, from, to, duration = 1000, suffix = '') {
    const start = performance.now();
    const update = (time) => {
      const elapsed = time - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.round(from + (to - from) * eased) + suffix;
      if (progress < 1) requestAnimationFrame(update);
    };
    requestAnimationFrame(update);
  },

  // 评分转颜色
  scoreToColor(score) {
    if (score >= 75) return '#10b981';
    if (score >= 50) return '#f59e0b';
    if (score >= 25) return '#f97316';
    return '#ef4444';
  },

  // 评分转标签
  scoreToLabel(score) {
    if (score >= 80) return { text: '高度可信', cls: 'safe' };
    if (score >= 60) return { text: '基本可信', cls: 'warning' };
    if (score >= 40) return { text: '存疑', cls: 'caution' };
    if (score >= 20) return { text: '可疑', cls: 'danger' };
    return { text: '高度可疑', cls: 'critical' };
  },

  // AI检测结果标签
  aiScoreToLabel(score) {
    if (score >= 80) return { text: 'AI生成', cls: 'critical' };
    if (score >= 60) return { text: '疑似AI', cls: 'danger' };
    if (score >= 40) return { text: '不确定', cls: 'caution' };
    if (score >= 20) return { text: '可能真实', cls: 'warning' };
    return { text: '真实内容', cls: 'safe' };
  },

  // 随机范围
  randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  },

  randFloat(min, max, dec = 1) {
    return parseFloat((Math.random() * (max - min) + min).toFixed(dec));
  },

  // 从文件读取ArrayBuffer
  readFileAsDataURL(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = e => resolve(e.target.result);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  },

  // Toast通知
  showToast(message, type = 'info', duration = 3000) {
    const container = document.getElementById('toast-container');
    if (!container) return;
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    const icons = { info: '💬', success: '✅', warning: '⚠️', error: '❌' };
    toast.innerHTML = `<span class="toast-icon">${icons[type] || '💬'}</span><span>${message}</span>`;
    container.appendChild(toast);
    setTimeout(() => toast.classList.add('show'), 10);
    setTimeout(() => {
      toast.classList.remove('show');
      setTimeout(() => toast.remove(), 400);
    }, duration);
  },

  // 模拟分析进度
  async simulateProgress(steps, onProgress) {
    for (let i = 0; i < steps.length; i++) {
      onProgress(steps[i], Math.round(((i + 1) / steps.length) * 100));
      await this.sleep(this.randInt(400, 900));
    }
  },

  // 截取文字
  truncate(str, len = 80) {
    return str.length > len ? str.slice(0, len) + '…' : str;
  }
};

window.Utils = Utils;
