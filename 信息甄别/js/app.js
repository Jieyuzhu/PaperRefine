// app.js - 应用主入口与全局状态

// ─── 全局状态 ───────────────────────────────────────────────────────────────
const AppState = {
  _history: [],
  _stats: { total: 0, real: 0, fake: 0, uncertain: 0 },

  addHistory(item) {
    this._history.unshift(item);
    if (this._history.length > 50) this._history.pop();
    this._stats.total++;
    if (item.score >= 70) this._stats.real++;
    else if (item.score <= 35) this._stats.fake++;
    else this._stats.uncertain++;
    // 刷新仪表盘
    if (typeof Dashboard !== 'undefined') Dashboard.refresh();
  },

  getHistory() { return this._history; },
  getStats() {
    return {
      total: this._stats.total + 156,
      real: this._stats.real + 89,
      fake: this._stats.fake + 42,
      uncertain: this._stats.uncertain + 25
    };
  },

  getVerifiedItems() {
    return [
      {
        type: 'tweet', typeLabel: '推文',
        content: '据世界卫生组织最新数据，2025年全球新冠疫苗接种率已超过72%，相关住院率同比下降38%。数据来源于WHO官方统计报告。',
        score: 94, source: 'WHO官方账号', time: '2小时前'
      },
      {
        type: 'image', typeLabel: '图片',
        content: '联合国气候峰会现场照片，多家媒体同步发布，元数据完整，设备信息吻合，未发现AI生成或篡改痕迹。',
        score: 91, source: 'Reuters通讯社', time: '5小时前'
      },
      {
        type: 'video', typeLabel: '视频',
        content: '地震救援现场视频，经过帧分析和音频验证，时间线连贯，未发现剪辑拼接或深度伪造特征。',
        score: 88, source: '央视新闻', time: '1天前'
      },
      {
        type: 'tweet', typeLabel: '推文',
        content: '科学家在Nature期刊发表新研究，证实特定蛋白质与阿尔茨海默病的关联机制，研究经同行评审。',
        score: 96, source: 'Nature官方账号', time: '2天前'
      },
      {
        type: 'image', typeLabel: '图片',
        content: '城市洪涝灾害卫星遥感图像，由NASA地球观测系统发布，坐标、时间戳及发布渠道均经核实。',
        score: 93, source: 'NASA Earth', time: '3天前'
      }
    ];
  }
};

// ─── 路由 / 导航 ─────────────────────────────────────────────────────────────
const Router = {
  current: 'dashboard',
  pages: ['dashboard', 'image', 'tweet', 'video'],

  navigate(page) {
    if (!this.pages.includes(page)) return;
    // 隐藏所有页面
    this.pages.forEach(p => {
      const el = document.getElementById(`page-${p}`);
      if (el) { el.classList.remove('page-active'); el.classList.add('page-hidden'); }
    });
    // 激活目标页面
    const target = document.getElementById(`page-${page}`);
    if (target) {
      target.classList.remove('page-hidden');
      setTimeout(() => target.classList.add('page-active'), 10);
    }
    // 更新导航高亮
    document.querySelectorAll('.nav-item').forEach(el => el.classList.remove('active'));
    const navItem = document.querySelector(`.nav-item[data-page="${page}"]`);
    if (navItem) navItem.classList.add('active');

    // 更新页面标题
    const titles = { dashboard: '综合仪表盘', image: 'AI图片检测', tweet: '推文可信度分析', video: '视频真实性验证' };
    const titleEl = document.getElementById('page-title');
    if (titleEl) titleEl.textContent = titles[page] || '';

    this.current = page;
  }
};

// ─── 应用初始化 ───────────────────────────────────────────────────────────────
function initApp() {
  // 绑定导航
  document.querySelectorAll('.nav-item').forEach(el => {
    el.addEventListener('click', () => {
      const page = el.dataset.page;
      if (page) Router.navigate(page);
    });
  });

  // 侧边栏收缩
  const sidebarToggle = document.getElementById('sidebar-toggle');
  const sidebar = document.getElementById('sidebar');
  sidebarToggle?.addEventListener('click', () => {
    sidebar.classList.toggle('collapsed');
  });

  // 初始化各模块
  Dashboard.init();
  ImageDetect.init();
  TweetAnalyze.init();
  VideoVerify.init();

  // 默认显示仪表盘
  Router.navigate('dashboard');

  // 加载欢迎提示
  setTimeout(() => {
    Utils.showToast('信息甄别系统已就绪，请选择功能模块开始分析', 'success', 4000);
  }, 800);
}

document.addEventListener('DOMContentLoaded', initApp);

window.AppState = AppState;
window.Router = Router;
