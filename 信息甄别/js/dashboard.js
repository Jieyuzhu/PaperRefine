// dashboard.js - 仪表盘模块

const Dashboard = {
  trendChart: null,
  typeChart: null,

  init() {
    this.renderStats();
    this.renderTrendChart();
    this.renderTypeChart();
    this.renderVerifiedFeed();
    this.renderHistory();
  },

  renderStats() {
    const stats = AppState.getStats();
    const statEls = [
      { id: 'stat-total', val: stats.total },
      { id: 'stat-real', val: stats.real },
      { id: 'stat-fake', val: stats.fake },
      { id: 'stat-uncertain', val: stats.uncertain }
    ];
    statEls.forEach(({ id, val }) => {
      const el = document.getElementById(id);
      if (el) Utils.animateNumber(el, 0, val, 1200);
    });
  },

  renderTrendChart() {
    const canvas = document.getElementById('trend-chart');
    if (!canvas) return;
    const labels = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];
    Charts.drawLine(canvas, labels, [
      { data: [12, 19, 14, 22, 18, 25, 31], color: '#6366f1' },
      { data: [4, 7, 5, 9, 6, 11, 14], color: '#ef4444' }
    ]);
  },

  renderTypeChart() {
    const canvas = document.getElementById('type-chart');
    if (!canvas) return;
    Charts.drawBar(canvas,
      ['图片', '推文', '视频', '链接', '文档'],
      [42, 35, 18, 27, 11],
      ['#6366f1', '#3b82f6', '#8b5cf6', '#10b981', '#f59e0b']
    );
  },

  renderVerifiedFeed() {
    const feed = document.getElementById('verified-feed');
    if (!feed) return;
    const items = AppState.getVerifiedItems();
    feed.innerHTML = items.map(item => `
      <div class="feed-card glass-card">
        <div class="feed-header">
          <span class="feed-type-badge feed-type-${item.type}">${item.typeLabel}</span>
          <span class="feed-time">${item.time}</span>
          <span class="score-badge badge-safe">✓ 已验证</span>
        </div>
        <div class="feed-content">${item.content}</div>
        <div class="feed-footer">
          <span class="feed-score">可信度 <strong>${item.score}%</strong></span>
          <span class="feed-source">来源: ${item.source}</span>
        </div>
      </div>
    `).join('');
  },

  renderHistory() {
    const list = document.getElementById('history-list');
    if (!list) return;
    const history = AppState.getHistory();
    if (history.length === 0) {
      list.innerHTML = '<div class="empty-state">暂无检测记录，请开始使用各功能模块进行分析。</div>';
      return;
    }
    const icons = { image: '🖼️', tweet: '🐦', video: '🎬' };
    list.innerHTML = history.map(h => `
      <div class="history-item glass-card">
        <div class="history-icon">${icons[h.type] || '📄'}</div>
        <div class="history-info">
          <div class="history-name">${h.name}</div>
          <div class="history-time">${h.time}</div>
        </div>
        <div class="history-score">
          <span class="score-badge badge-${h.label.cls}">${h.label.text}</span>
          <span class="history-pct">${h.score}%</span>
        </div>
      </div>
    `).join('');
  },

  refresh() {
    this.renderStats();
    this.renderHistory();
  }
};

window.Dashboard = Dashboard;
