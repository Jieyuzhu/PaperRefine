// videoVerify.js - 视频真实性验证模块

const VideoVerify = {
  currentVideo: null,
  analysisResult: null,

  init() {
    this.bindEvents();
  },

  bindEvents() {
    const dropZone = document.getElementById('video-dropzone');
    const fileInput = document.getElementById('video-file-input');
    const analyzeBtn = document.getElementById('video-analyze-btn');
    const clearBtn = document.getElementById('video-clear-btn');
    const urlInput = document.getElementById('video-url-input');
    const urlBtn = document.getElementById('video-url-btn');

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
      if (file && file.type.startsWith('video/')) this.loadVideo(file);
      else Utils.showToast('请上传视频文件', 'warning');
    });
    fileInput.addEventListener('change', () => {
      if (fileInput.files[0]) this.loadVideo(fileInput.files[0]);
    });
    analyzeBtn?.addEventListener('click', () => this.analyze());
    clearBtn?.addEventListener('click', () => this.clear());
    urlBtn?.addEventListener('click', () => {
      if (urlInput.value.trim()) {
        Utils.showToast('URL输入已记录，将进行模拟分析', 'info');
        this.loadVideoFromURL(urlInput.value.trim());
      }
    });
  },

  async loadVideo(file) {
    this.currentVideo = file;
    const videoEl = document.getElementById('video-preview');
    const dropZone = document.getElementById('video-dropzone');
    const info = document.getElementById('video-file-info');
    const url = URL.createObjectURL(file);

    videoEl.src = url;
    videoEl.style.display = 'block';
    dropZone.classList.add('has-video');
    info.innerHTML = `<strong>${file.name}</strong> &nbsp;|&nbsp; ${Utils.formatFileSize(file.size)} &nbsp;|&nbsp; ${file.type}`;
    document.getElementById('video-analyze-btn').disabled = false;
    document.getElementById('video-result-area').style.display = 'none';
  },

  loadVideoFromURL(url) {
    this.currentVideo = { name: url, size: Utils.randInt(1000000, 50000000), type: 'video/mp4', isURL: true };
    const info = document.getElementById('video-file-info');
    info.innerHTML = `<strong>URL:</strong> ${Utils.truncate(url, 60)}`;
    document.getElementById('video-analyze-btn').disabled = false;
    document.getElementById('video-result-area').style.display = 'none';
  },

  async analyze() {
    if (!this.currentVideo) return;
    const btn = document.getElementById('video-analyze-btn');
    btn.disabled = true;

    const progressArea = document.getElementById('video-progress-area');
    const resultArea = document.getElementById('video-result-area');
    progressArea.style.display = 'block';
    resultArea.style.display = 'none';

    const steps = [
      '提取视频元数据...',
      '分析视频帧序列...',
      '检测音视频同步性...',
      '扫描深度伪造特征...',
      '检测剪辑拼接痕迹...',
      '分析压缩编码特征...',
      '核查发布来源信息...',
      '生成验证报告...'
    ];

    await Utils.simulateProgress(steps, (step, pct) => {
      document.getElementById('video-progress-text').textContent = step;
      document.getElementById('video-progress-bar').style.width = pct + '%';
      document.getElementById('video-progress-pct').textContent = pct + '%';
    });

    const result = this.generateMockResult(this.currentVideo);
    this.analysisResult = result;
    this.renderResult(result);

    progressArea.style.display = 'none';
    resultArea.style.display = 'block';
    btn.disabled = false;

    AppState.addHistory({
      type: 'video',
      name: Utils.truncate(this.currentVideo.name, 30),
      score: result.authScore,
      label: Utils.scoreToLabel(result.authScore),
      time: Utils.formatTime()
    });
  },

  generateMockResult(file) {
    const seed = (file.size || Date.now()) % 100;
    const isFake = seed > 55;
    const authScore = isFake ? Utils.randInt(12, 45) : Utils.randInt(60, 92);

    const dims = ['帧一致性', '音频同步', '压缩特征', '元数据', '人脸自然度', '背景真实性'];
    const scores = isFake
      ? dims.map(() => Utils.randInt(10, 50))
      : dims.map(() => Utils.randInt(60, 95));

    const suspects = [];
    if (isFake) {
      suspects.push({ icon: '🚨', text: '检测到Deepfake人脸替换特征，置信度 87%', level: 'high' });
      suspects.push({ icon: '🚨', text: '音频与唇形同步出现明显偏差', level: 'high' });
      suspects.push({ icon: '⚠️', text: '视频帧率在 00:12-00:18 段出现异常波动', level: 'medium' });
      suspects.push({ icon: '⚠️', text: '编码元数据与声称拍摄设备不匹配', level: 'medium' });
    } else {
      suspects.push({ icon: '🔍', text: '部分帧压缩率略高于正常范围', level: 'low' });
      suspects.push({ icon: 'ℹ️', text: 'GPS位置元数据缺失，无法核实拍摄地点', level: 'low' });
    }
    suspects.push({ icon: 'ℹ️', text: '视频发布平台元数据与文件内部时间戳存在细微差异', level: 'low' });

    // 时间线标注
    const duration = Utils.randInt(30, 180);
    const timeline = [];
    if (isFake) {
      const t1 = Utils.randInt(5, 20);
      const t2 = Utils.randInt(t1 + 10, 60);
      timeline.push({ time: `00:${String(t1).padStart(2,'0')}`, type: 'danger', label: '疑似篡改片段' });
      timeline.push({ time: `00:${String(t2).padStart(2,'0')}`, type: 'warning', label: '音频同步异常' });
    }
    timeline.push({ time: '00:00', type: 'info', label: '分析起点' });
    timeline.push({ time: `00:${String(duration).padStart(2,'0')}`, type: 'info', label: '分析终点' });
    timeline.sort((a, b) => a.time.localeCompare(b.time));

    return { authScore, dims, scores, suspects, timeline, isFake, duration };
  },

  renderResult(result) {
    const label = Utils.scoreToLabel(result.authScore);
    const color = Utils.scoreToColor(result.authScore);

    document.getElementById('video-auth-score').textContent = result.authScore;
    document.getElementById('video-auth-label').textContent = label.text;
    document.getElementById('video-auth-label').className = `score-badge badge-${label.cls}`;
    document.getElementById('video-overall-desc').textContent =
      result.authScore >= 70 ? '该视频经过多维度分析，未发现明显篡改或深度伪造痕迹，真实性较高。' :
      result.authScore >= 50 ? '该视频存在部分可疑特征，建议结合原始来源进行核实。' :
      result.authScore >= 30 ? '该视频检测到多处可疑篡改痕迹，可能经过深度伪造处理。' :
      '该视频高度疑似经过深度伪造或严重篡改，请勿轻信传播。';

    // 雷达图
    const radarCanvas = document.getElementById('video-radar-chart');
    if (radarCanvas) Charts.drawRadar(radarCanvas, result.dims, result.scores, color);

    // 环形图
    const donutCanvas = document.getElementById('video-donut-chart');
    if (donutCanvas) Charts.animateDonut(donutCanvas, result.authScore, 100, color);

    // 时间线
    const timeline = document.getElementById('video-timeline');
    timeline.innerHTML = result.timeline.map(t => `
      <div class="timeline-item timeline-${t.type}">
        <span class="timeline-time">${t.time}</span>
        <div class="timeline-dot"></div>
        <span class="timeline-label">${t.label}</span>
      </div>
    `).join('');

    // 可疑点
    const suspectList = document.getElementById('video-suspect-list');
    suspectList.innerHTML = result.suspects.map(s => `
      <div class="suspect-item suspect-${s.level}">
        <span class="suspect-icon">${s.icon}</span>
        <span>${s.text}</span>
      </div>
    `).join('');
  },

  clear() {
    this.currentVideo = null;
    this.analysisResult = null;
    const videoEl = document.getElementById('video-preview');
    videoEl.src = '';
    videoEl.style.display = 'none';
    document.getElementById('video-dropzone').classList.remove('has-video');
    document.getElementById('video-file-info').innerHTML = '';
    document.getElementById('video-analyze-btn').disabled = true;
    document.getElementById('video-result-area').style.display = 'none';
    document.getElementById('video-progress-area').style.display = 'none';
    document.getElementById('video-file-input').value = '';
    document.getElementById('video-url-input').value = '';
  }
};

window.VideoVerify = VideoVerify;
