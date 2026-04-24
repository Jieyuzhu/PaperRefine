// tweetAnalyze.js - 推文可信度分析模块

const TweetAnalyze = {
  currentText: '',

  init() {
    this.bindEvents();
  },

  bindEvents() {
    const textarea = document.getElementById('tweet-input');
    const analyzeBtn = document.getElementById('tweet-analyze-btn');
    const clearBtn = document.getElementById('tweet-clear-btn');
    const charCount = document.getElementById('tweet-char-count');

    if (!textarea) return;

    textarea.addEventListener('input', () => {
      this.currentText = textarea.value.trim();
      charCount.textContent = textarea.value.length;
      analyzeBtn.disabled = this.currentText.length < 10;
    });

    analyzeBtn?.addEventListener('click', () => this.analyze());
    clearBtn?.addEventListener('click', () => this.clear());

    // 示例推文按钮
    document.querySelectorAll('.tweet-example-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        textarea.value = btn.dataset.text;
        textarea.dispatchEvent(new Event('input'));
      });
    });
  },

  async analyze() {
    if (this.currentText.length < 10) return;
    const btn = document.getElementById('tweet-analyze-btn');
    btn.disabled = true;

    const progressArea = document.getElementById('tweet-progress-area');
    const resultArea = document.getElementById('tweet-result-area');
    progressArea.style.display = 'block';
    resultArea.style.display = 'none';

    const steps = [
      '解析推文文本结构...',
      '分析语言模式与风格...',
      '检测情感极端性...',
      '核查关键事实声明...',
      '评估信息来源可靠性...',
      '分析传播模式特征...',
      '比对已知虚假信息库...',
      '生成可信度报告...'
    ];

    await Utils.simulateProgress(steps, (step, pct) => {
      document.getElementById('tweet-progress-text').textContent = step;
      document.getElementById('tweet-progress-bar').style.width = pct + '%';
      document.getElementById('tweet-progress-pct').textContent = pct + '%';
    });

    const result = this.analyzeText(this.currentText);
    this.renderResult(result);

    progressArea.style.display = 'none';
    resultArea.style.display = 'block';
    btn.disabled = false;

    AppState.addHistory({
      type: 'tweet',
      name: Utils.truncate(this.currentText, 30),
      score: result.credScore,
      label: Utils.scoreToLabel(result.credScore),
      time: Utils.formatTime()
    });
  },

  analyzeText(text) {
    // 模拟NLP分析
    const len = text.length;
    const hasExclaim = (text.match(/!|！/g) || []).length;
    const hasQuestion = (text.match(/\?|？/g) || []).length;
    const hasAllCaps = (text.match(/[A-Z]{3,}/g) || []).length;
    const hasNumbers = (text.match(/\d+/g) || []).length;
    const hasLinks = (text.match(/https?:\/\//g) || []).length;
    const hasHashtag = (text.match(/#\S+/g) || []).length;

    // 基础可信度计算
    let credScore = Utils.randInt(45, 85);
    if (hasExclaim > 3) credScore -= 15;
    if (hasAllCaps > 2) credScore -= 10;
    if (hasHashtag > 5) credScore -= 8;
    if (hasLinks > 0) credScore += 5;
    if (hasNumbers > 2) credScore += 5;
    credScore = Math.max(10, Math.min(95, credScore));

    const sentiment = hasExclaim > 2 ? '强烈负面' : hasExclaim > 0 ? '轻微负面' : '中性';
    const sentimentScore = hasExclaim > 2 ? 20 : hasExclaim > 0 ? 45 : 70;

    const risks = [];
    if (hasExclaim > 3) risks.push({ icon: '⚠️', text: '使用过多感叹号，情绪化表达特征显著', level: 'high' });
    if (hasAllCaps > 2) risks.push({ icon: '⚠️', text: '含有大量全大写词语，可能有煽动性意图', level: 'high' });
    if (hasHashtag > 5) risks.push({ icon: '🔍', text: `含有 ${hasHashtag} 个话题标签，传播意图明显`, level: 'medium' });
    if (!hasLinks) risks.push({ icon: '🔍', text: '缺乏可验证的信息来源链接', level: 'medium' });
    risks.push({ icon: 'ℹ️', text: '部分声明无法通过现有数据库核实', level: 'low' });
    if (len < 50) risks.push({ icon: 'ℹ️', text: '内容过短，缺乏必要的背景信息', level: 'low' });

    const factors = [
      { name: '语言客观性', score: credScore > 70 ? Utils.randInt(65, 90) : Utils.randInt(20, 55) },
      { name: '来源可靠性', score: hasLinks ? Utils.randInt(55, 85) : Utils.randInt(20, 50) },
      { name: '事实核查', score: Utils.randInt(40, 80) },
      { name: '情感中性度', score: sentimentScore },
      { name: '内容完整性', score: len > 100 ? Utils.randInt(60, 90) : Utils.randInt(30, 60) },
      { name: '传播合理性', score: hasHashtag < 3 ? Utils.randInt(60, 85) : Utils.randInt(25, 55) }
    ];

    return { credScore, sentiment, sentimentScore, risks, factors, hasLinks, hasHashtag };
  },

  renderResult(result) {
    const label = Utils.scoreToLabel(result.credScore);
    const color = Utils.scoreToColor(result.credScore);

    document.getElementById('tweet-cred-score').textContent = result.credScore;
    document.getElementById('tweet-cred-label').textContent = label.text;
    document.getElementById('tweet-cred-label').className = `score-badge badge-${label.cls}`;
    document.getElementById('tweet-overall-desc').textContent =
      result.credScore >= 75 ? '该推文内容具有较高可信度，语言客观，信息完整。' :
      result.credScore >= 55 ? '该推文内容基本可信，但存在部分需要核实的信息。' :
      result.credScore >= 35 ? '该推文存在多处可疑特征，建议谨慎对待并多方核实。' :
      '该推文可信度较低，存在明显的误导性或虚假信息特征。';

    // 雷达图
    const radarCanvas = document.getElementById('tweet-radar-chart');
    if (radarCanvas) {
      Charts.drawRadar(radarCanvas,
        result.factors.map(f => f.name),
        result.factors.map(f => f.score),
        color
      );
    }

    // 环形图
    const donutCanvas = document.getElementById('tweet-donut-chart');
    if (donutCanvas) Charts.animateDonut(donutCanvas, result.credScore, 100, color);

    // 因素列表
    const factorList = document.getElementById('tweet-factor-list');
    factorList.innerHTML = result.factors.map(f => `
      <div class="factor-item">
        <span class="factor-name">${f.name}</span>
        <div class="factor-bar-wrap">
          <div class="factor-bar" style="width:${f.score}%; background:${Utils.scoreToColor(f.score)}"></div>
        </div>
        <span class="factor-score">${f.score}</span>
      </div>
    `).join('');

    // 风险点
    const riskList = document.getElementById('tweet-risk-list');
    riskList.innerHTML = result.risks.map(r => `
      <div class="suspect-item suspect-${r.level}">
        <span class="suspect-icon">${r.icon}</span>
        <span>${r.text}</span>
      </div>
    `).join('');

    // 情感标签
    const sentimentEl = document.getElementById('tweet-sentiment');
    if (sentimentEl) {
      sentimentEl.textContent = result.sentiment;
      sentimentEl.className = `tag ${result.sentimentScore > 60 ? 'tag-safe' : result.sentimentScore > 40 ? 'tag-warning' : 'tag-danger'}`;
    }
  },

  clear() {
    document.getElementById('tweet-input').value = '';
    document.getElementById('tweet-char-count').textContent = '0';
    document.getElementById('tweet-analyze-btn').disabled = true;
    document.getElementById('tweet-result-area').style.display = 'none';
    document.getElementById('tweet-progress-area').style.display = 'none';
    this.currentText = '';
  }
};

window.TweetAnalyze = TweetAnalyze;
