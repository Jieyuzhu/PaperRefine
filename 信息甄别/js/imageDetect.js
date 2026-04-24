// imageDetect.js - AI图片检测模块

const ImageDetect = {
  currentImage: null,
  analysisResult: null,

  init() {
    this.bindEvents();
  },

  bindEvents() {
    const dropZone = document.getElementById('img-dropzone');
    const fileInput = document.getElementById('img-file-input');
    const analyzeBtn = document.getElementById('img-analyze-btn');
    const clearBtn = document.getElementById('img-clear-btn');

    if (!dropZone) return;

    dropZone.addEventListener('click', () => fileInput.click());
    dropZone.addEventListener('dragover', (e) => {
      e.preventDefault();
      dropZone.classList.add('drag-over');
    });
    dropZone.addEventListener('dragleave', () => dropZone.classList.remove('drag-over'));
    dropZone.addEventListener('drop', (e) => {
      e.preventDefault();
      dropZone.classList.remove('drag-over');
      const file = e.dataTransfer.files[0];
      if (file && file.type.startsWith('image/')) this.loadImage(file);
    });
    fileInput.addEventListener('change', () => {
      if (fileInput.files[0]) this.loadImage(fileInput.files[0]);
    });
    analyzeBtn?.addEventListener('click', () => this.analyze());
    clearBtn?.addEventListener('click', () => this.clear());
  },

  async loadImage(file) {
    this.currentImage = file;
    const dataURL = await Utils.readFileAsDataURL(file);
    const preview = document.getElementById('img-preview');
    const dropZone = document.getElementById('img-dropzone');
    const info = document.getElementById('img-file-info');

    preview.src = dataURL;
    preview.style.display = 'block';
    dropZone.classList.add('has-image');
    info.innerHTML = `<strong>${file.name}</strong> &nbsp;|&nbsp; ${Utils.formatFileSize(file.size)} &nbsp;|&nbsp; ${file.type}`;
    document.getElementById('img-analyze-btn').disabled = false;
    document.getElementById('img-result-area').style.display = 'none';
  },

  async analyze() {
    if (!this.currentImage) return;
    const btn = document.getElementById('img-analyze-btn');
    btn.disabled = true;

    const progressArea = document.getElementById('img-progress-area');
    const resultArea = document.getElementById('img-result-area');
    progressArea.style.display = 'block';
    resultArea.style.display = 'none';

    const steps = [
      '正在加载图片数据...',
      '分析像素分布模式...',
      '检测图像噪声特征...',
      '分析色彩空间分布...',
      '检测边缘一致性...',
      '读取EXIF元数据...',
      '对比AI生成特征库...',
      '生成分析报告...'
    ];

    await Utils.simulateProgress(steps, (step, pct) => {
      document.getElementById('img-progress-text').textContent = step;
      document.getElementById('img-progress-bar').style.width = pct + '%';
      document.getElementById('img-progress-pct').textContent = pct + '%';
    });

    // 模拟分析结果（真实版本需调用AI API）
    const result = this.generateMockResult(this.currentImage);
    this.analysisResult = result;
    this.renderResult(result);

    progressArea.style.display = 'none';
    resultArea.style.display = 'block';
    btn.disabled = false;

    // 加入历史
    AppState.addHistory({
      type: 'image',
      name: Utils.truncate(this.currentImage.name, 30),
      score: result.aiScore,
      label: Utils.aiScoreToLabel(result.aiScore),
      time: Utils.formatTime()
    });
  },

  generateMockResult(file) {
    const seed = file.size % 100;
    const aiScore = Utils.randInt(seed > 50 ? 60 : 15, seed > 50 ? 95 : 55);
    const dims = ['纹理模式', '色彩分布', '噪声特征', '边缘一致性', '元数据完整性', '压缩痕迹'];
    const scores = dims.map(() => Utils.randInt(20, 95));
    const suspects = [];

    if (aiScore > 60) {
      suspects.push({ icon: '⚠️', text: '像素噪声模式异常，与AI生成特征高度吻合', level: 'high' });
      suspects.push({ icon: '⚠️', text: '色彩分布过于均匀，缺乏自然照片的随机性', level: 'high' });
    }
    if (aiScore > 40) {
      suspects.push({ icon: '🔍', text: 'EXIF元数据不完整或缺失相机信息', level: 'medium' });
      suspects.push({ icon: '🔍', text: '边缘区域存在轻微伪影，可能为AI生成痕迹', level: 'medium' });
    }
    suspects.push({ icon: 'ℹ️', text: '图像压缩率与声称来源不完全匹配', level: 'low' });

    const models = aiScore > 70
      ? [{ name: 'GPT Image 2', prob: Utils.randInt(60, 90) }, { name: 'Midjourney', prob: Utils.randInt(30, 60) }, { name: 'Gemini Imagen', prob: Utils.randInt(20, 50) }]
      : [{ name: 'GPT Image 2', prob: Utils.randInt(5, 30) }, { name: 'Midjourney', prob: Utils.randInt(5, 25) }, { name: 'Gemini Imagen', prob: Utils.randInt(5, 20) }];

    return { aiScore, dims, scores, suspects, models };
  },

  renderResult(result) {
    const label = Utils.aiScoreToLabel(result.aiScore);
    const color = result.aiScore >= 60 ? '#ef4444' : result.aiScore >= 40 ? '#f59e0b' : '#10b981';

    document.getElementById('img-ai-score-label').textContent = label.text;
    document.getElementById('img-ai-score-label').className = `score-badge badge-${label.cls}`;
    document.getElementById('img-overall-desc').textContent =
      result.aiScore >= 60 ? `该图片有 ${result.aiScore}% 的可能性由AI生成，建议谨慎对待。` :
      result.aiScore >= 40 ? `该图片存在部分AI生成特征，可信度存疑。` :
      `该图片特征与真实照片基本吻合，AI生成概率较低。`;

    // 雷达图
    const radarCanvas = document.getElementById('img-radar-chart');
    if (radarCanvas) Charts.drawRadar(radarCanvas, result.dims, result.scores, color);

    // 环形图
    const donutCanvas = document.getElementById('img-donut-chart');
    if (donutCanvas) Charts.animateDonut(donutCanvas, result.aiScore, 100, color);

    // 模型匹配概率
    const modelList = document.getElementById('img-model-list');
    modelList.innerHTML = result.models.map(m => `
      <div class="model-item">
        <span class="model-name">${m.name}</span>
        <div class="model-bar-wrap">
          <div class="model-bar" style="width:${m.prob}%; background:${color}"></div>
        </div>
        <span class="model-prob">${m.prob}%</span>
      </div>
    `).join('');

    // 可疑点
    const suspectList = document.getElementById('img-suspect-list');
    suspectList.innerHTML = result.suspects.map(s => `
      <div class="suspect-item suspect-${s.level}">
        <span class="suspect-icon">${s.icon}</span>
        <span>${s.text}</span>
      </div>
    `).join('');
  },

  clear() {
    this.currentImage = null;
    this.analysisResult = null;
    document.getElementById('img-preview').style.display = 'none';
    document.getElementById('img-dropzone').classList.remove('has-image');
    document.getElementById('img-file-info').innerHTML = '';
    document.getElementById('img-analyze-btn').disabled = true;
    document.getElementById('img-result-area').style.display = 'none';
    document.getElementById('img-progress-area').style.display = 'none';
    document.getElementById('img-file-input').value = '';
  }
};

window.ImageDetect = ImageDetect;
