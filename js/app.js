/**
 * app.js - 主应用逻辑
 * 处理 UI 交互、模块切换、文件上传、结果导出等
 */

// ===== State =====
let currentModule = 'rewrite'; // 'rewrite' | 'antiai'
let isProcessing = false;
let lastOutputText = '';

// ===== DOM Elements =====
const $ = (id) => document.getElementById(id);
const inputText = $('inputText');
const outputContent = $('outputContent');
const btnRun = $('btnRun');
const intensitySlider = $('intensitySlider');
const intensityValue = $('intensityValue');
const langSelect = $('langSelect');
const langGroup = $('langGroup');
const progressContainer = $('progressContainer');
const progressBar = $('progressBar');
const progressText = $('progressText');
const heroTitle = $('heroTitle');
const heroDesc = $('heroDesc');

// ===== Module Config =====
const moduleConfig = {
  rewrite: {
    title: '智能论文降重工具',
    desc: '基于先进的自然语言处理算法，智能改写论文内容，有效降低查重率',
    btnText: '🚀 开始降重',
    showLang: true,
    progressSteps: ['正在分析原文结构...', '正在进行同义词替换...', '正在调整句式结构...', '正在优化输出结果...'],
  },
  antiai: {
    title: '智能降AI率工具',
    desc: '智能打破 AI 生成文本的规律性特征，有效降低 AI 检测率',
    btnText: '🚀 开始降AI率',
    showLang: false,
    progressSteps: ['正在检测 AI 特征词汇...', '正在打破句式规律...', '正在添加个性化表达...', '正在优化自然度...'],
  },
};

// ===== Module Tab Switching =====
document.querySelectorAll('.module-tab').forEach((tab) => {
  tab.addEventListener('click', () => {
    if (isProcessing) return;
    document.querySelectorAll('.module-tab').forEach((t) => t.classList.remove('active'));
    tab.classList.add('active');
    currentModule = tab.dataset.module;
    applyModuleConfig();
  });
});

function applyModuleConfig() {
  const cfg = moduleConfig[currentModule];
  heroTitle.textContent = cfg.title;
  heroDesc.textContent = cfg.desc;
  btnRun.querySelector('.btn-text').textContent = cfg.btnText;
  langGroup.style.display = cfg.showLang ? 'flex' : 'none';
}

// ===== Intensity Slider =====
const intensityLabels = { 1: '低', 2: '中', 3: '高' };
intensitySlider.addEventListener('input', () => {
  intensityValue.textContent = intensityLabels[intensitySlider.value];
});

// ===== File Upload =====
function handleFileUpload(event) {
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (e) => {
    inputText.value = e.target.result;
    updateInputStats();
  };
  reader.readAsText(file, 'utf-8');
}

// Drag & drop
const uploadArea = $('uploadArea');
uploadArea.addEventListener('dragover', (e) => {
  e.preventDefault();
  uploadArea.style.borderColor = 'var(--accent-2)';
  uploadArea.style.background = 'rgba(99,102,241,0.08)';
});
uploadArea.addEventListener('dragleave', () => {
  uploadArea.style.borderColor = '';
  uploadArea.style.background = '';
});
uploadArea.addEventListener('drop', (e) => {
  e.preventDefault();
  uploadArea.style.borderColor = '';
  uploadArea.style.background = '';
  const file = e.dataTransfer.files[0];
  if (file && file.name.endsWith('.txt')) {
    const reader = new FileReader();
    reader.onload = (ev) => {
      inputText.value = ev.target.result;
      updateInputStats();
    };
    reader.readAsText(file, 'utf-8');
  }
});

// ===== Core Process =====
function startProcess() {
  const text = inputText.value.trim();
  if (!text) {
    shakeButton();
    return;
  }
  if (isProcessing) return;

  isProcessing = true;
  btnRun.classList.add('loading');

  const intensity = parseInt(intensitySlider.value);
  const cfg = moduleConfig[currentModule];

  // Show progress
  progressContainer.classList.add('active');
  progressBar.style.width = '0%';

  // Simulate progressive processing
  const steps = cfg.progressSteps;
  let stepIdx = 0;

  const stepInterval = setInterval(() => {
    if (stepIdx < steps.length) {
      progressText.textContent = steps[stepIdx];
      progressBar.style.width = ((stepIdx + 1) / steps.length * 80) + '%';
      stepIdx++;
    }
  }, 400);

  // Process after brief delay for UX
  setTimeout(() => {
    let result;
    if (currentModule === 'rewrite') {
      const lang = langSelect.value;
      result = lang === 'zh'
        ? ChineseRewriter.rewrite(text, intensity)
        : EnglishRewriter.rewrite(text, intensity);
    } else {
      result = AntiAIRewriter.rewrite(text, intensity);
    }

    clearInterval(stepInterval);
    progressBar.style.width = '100%';
    progressText.textContent = '✅ 改写完成！';

    setTimeout(() => {
      lastOutputText = result;
      displayResult(text, result);
      updateStats(text, result);
      progressContainer.classList.remove('active');
      btnRun.classList.remove('loading');
      isProcessing = false;
    }, 500);
  }, 1800);
}

// ===== Display Result with Diff Highlighting =====
function displayResult(original, rewritten) {
  // Simple word-level diff for highlighting
  outputContent.innerHTML = '';

  if (isChineseText(original)) {
    // Character-level comparison for Chinese
    const origChars = [...original];
    const newChars = [...rewritten];
    let html = '';
    const maxLen = Math.max(origChars.length, newChars.length);

    // Simple approach: just show the rewritten text with changed parts highlighted
    const origSet = new Set();
    // Build n-gram set from original
    for (let i = 0; i < origChars.length - 1; i++) {
      origSet.add(origChars[i] + origChars[i + 1]);
    }

    let i = 0;
    while (i < newChars.length) {
      if (i < newChars.length - 1) {
        const bigram = newChars[i] + newChars[i + 1];
        if (!origSet.has(bigram) && !/\s/.test(newChars[i])) {
          html += `<span class="changed">${escapeHtml(newChars[i])}</span>`;
        } else {
          html += escapeHtml(newChars[i]);
        }
      } else {
        html += escapeHtml(newChars[i]);
      }
      i++;
    }
    outputContent.innerHTML = html;
  } else {
    // Word-level comparison for English
    const origWords = new Set(original.toLowerCase().split(/\s+/));
    const newWords = rewritten.split(/(\s+)/);
    let html = '';

    for (const w of newWords) {
      if (/^\s+$/.test(w)) {
        html += w;
      } else {
        const clean = w.replace(/[.,!?;:'"()\[\]{}]/g, '').toLowerCase();
        if (clean && !origWords.has(clean)) {
          html += `<span class="changed">${escapeHtml(w)}</span>`;
        } else {
          html += escapeHtml(w);
        }
      }
    }
    outputContent.innerHTML = html;
  }
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

function isChineseText(text) {
  const chineseChars = (text.match(/[\u4e00-\u9fff]/g) || []).length;
  return chineseChars / text.replace(/\s/g, '').length > 0.3;
}

// ===== Stats =====
function updateStats(original, rewritten) {
  const origLen = isChineseText(original) ? original.replace(/\s/g, '').length : original.split(/\s+/).length;
  const newLen = isChineseText(rewritten) ? rewritten.replace(/\s/g, '').length : rewritten.split(/\s+/).length;

  // Calculate change rate
  let changes = 0;
  if (isChineseText(original)) {
    const origChars = [...original.replace(/\s/g, '')];
    const newChars = [...rewritten.replace(/\s/g, '')];
    const origBigrams = new Set();
    for (let i = 0; i < origChars.length - 1; i++) {
      origBigrams.add(origChars[i] + origChars[i + 1]);
    }
    for (let i = 0; i < newChars.length - 1; i++) {
      if (!origBigrams.has(newChars[i] + newChars[i + 1])) changes++;
    }
    var rate = Math.min(Math.round((changes / Math.max(newChars.length, 1)) * 100), 95);
  } else {
    const origWords = new Set(original.toLowerCase().split(/\s+/));
    const newWords = rewritten.toLowerCase().split(/\s+/);
    for (const w of newWords) {
      const clean = w.replace(/[.,!?;:'"()\[\]{}]/g, '');
      if (clean && !origWords.has(clean)) changes++;
    }
    var rate = Math.min(Math.round((changes / Math.max(newWords.length, 1)) * 100), 95);
  }

  // Animate stat values
  animateNumber($('statOriginal'), origLen);
  animateNumber($('statRewritten'), newLen);
  $('statRate').textContent = rate + '%';

  // Effect estimation
  let effect;
  if (rate >= 50) effect = '优秀';
  else if (rate >= 35) effect = '良好';
  else if (rate >= 20) effect = '一般';
  else effect = '较弱';
  $('statEffect').textContent = effect;
}

function animateNumber(el, target) {
  let current = 0;
  const step = Math.max(1, Math.floor(target / 30));
  const timer = setInterval(() => {
    current += step;
    if (current >= target) {
      current = target;
      clearInterval(timer);
    }
    el.textContent = current.toLocaleString();
  }, 25);
}

function updateInputStats() {
  const text = inputText.value.trim();
  const count = isChineseText(text) ? text.replace(/\s/g, '').length : text.split(/\s+/).filter(w => w).length;
  $('statOriginal').textContent = count.toLocaleString();
}

inputText.addEventListener('input', updateInputStats);

// ===== Actions =====
function clearInput() {
  inputText.value = '';
  outputContent.innerHTML = `
    <div class="output-placeholder">
      <span class="placeholder-icon">✨</span>
      <p>改写结果将在这里显示</p>
      <p style="font-size:0.82rem;">输入文本后点击「开始改写」</p>
    </div>`;
  lastOutputText = '';
  $('statOriginal').textContent = '0';
  $('statRewritten').textContent = '0';
  $('statRate').textContent = '0%';
  $('statEffect').textContent = '--';
}

async function pasteText() {
  try {
    const text = await navigator.clipboard.readText();
    inputText.value = text;
    updateInputStats();
  } catch {
    inputText.focus();
  }
}

function copyOutput() {
  if (!lastOutputText) return;
  navigator.clipboard.writeText(lastOutputText).then(() => {
    const btn = $('btnCopy');
    btn.classList.add('copied');
    btn.textContent = '✅ 已复制';
    setTimeout(() => {
      btn.classList.remove('copied');
      btn.textContent = '📋 复制';
    }, 2000);
  });
}

function exportTxt() {
  if (!lastOutputText) return;
  const blob = new Blob([lastOutputText], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `paperrefine_${currentModule}_${Date.now()}.txt`;
  a.click();
  URL.revokeObjectURL(url);
}

function shakeButton() {
  btnRun.style.animation = 'shake 0.4s ease';
  setTimeout(() => { btnRun.style.animation = ''; }, 400);
}

// Add shake keyframes dynamically
const shakeStyle = document.createElement('style');
shakeStyle.textContent = `
  @keyframes shake {
    0%, 100% { transform: translateX(0); }
    25% { transform: translateX(-6px); }
    50% { transform: translateX(6px); }
    75% { transform: translateX(-4px); }
  }
`;
document.head.appendChild(shakeStyle);

// ===== Init =====
applyModuleConfig();
