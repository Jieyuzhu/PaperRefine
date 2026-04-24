/**
 * app.js - 主应用逻辑（含认证、文件上传、历史记录）
 */
const API = '';
let currentModule = 'rewrite';
let isProcessing = false;
let lastOutputText = '';
let currentUser = null;

const $ = id => document.getElementById(id);

// ===== Auth =====
function showAuth() { $('authOverlay').classList.add('active'); }
function hideAuth() { $('authOverlay').classList.remove('active'); }
function showLogin() { $('loginForm').style.display='block'; $('registerForm').style.display='none'; $('loginError').textContent=''; }
function showRegister() { $('loginForm').style.display='none'; $('registerForm').style.display='block'; $('regError').textContent=''; }

async function handleLogin() {
  const username = $('loginUsername').value.trim();
  const password = $('loginPassword').value;
  if (!username || !password) { $('loginError').textContent='请填写所有字段'; return; }
  try {
    const res = await fetch(API+'/api/auth/login', { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({username,password}) });
    const data = await res.json();
    if (!res.ok) { $('loginError').textContent = data.error; return; }
    localStorage.setItem('token', data.token);
    localStorage.setItem('user', JSON.stringify(data.user));
    onLoginSuccess(data.user);
  } catch(e) { $('loginError').textContent='网络错误，请重试'; }
}

async function handleRegister() {
  const username = $('regUsername').value.trim();
  const email = $('regEmail').value.trim();
  const password = $('regPassword').value;
  if (!username || !email || !password) { $('regError').textContent='请填写所有字段'; return; }
  if (password.length < 6) { $('regError').textContent='密码至少6位'; return; }
  try {
    const res = await fetch(API+'/api/auth/register', { method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({username,email,password}) });
    const data = await res.json();
    if (!res.ok) { $('regError').textContent = data.error; return; }
    localStorage.setItem('token', data.token);
    localStorage.setItem('user', JSON.stringify(data.user));
    onLoginSuccess(data.user);
  } catch(e) { $('regError').textContent='网络错误，请重试'; }
}

function onLoginSuccess(user) {
  currentUser = user;
  hideAuth();
  $('appContent').classList.add('visible');
  $('userName').textContent = user.username;
  $('userAvatar').textContent = user.username.charAt(0).toUpperCase();
  showToast('登录成功！欢迎 ' + user.username, 'success');
  loadHistory();
}

function handleLogout() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  currentUser = null;
  $('appContent').classList.remove('visible');
  showAuth();
}

async function checkAuth() {
  const token = localStorage.getItem('token');
  const user = localStorage.getItem('user');
  if (token && user) {
    try {
      const res = await fetch(API+'/api/auth/me', { headers:{'Authorization':'Bearer '+token} });
      if (res.ok) { onLoginSuccess(JSON.parse(user)); return; }
    } catch(e) {}
  }
  showAuth();
}

// ===== Toast =====
function showToast(msg, type='success') {
  const t = $('toast');
  t.textContent = msg;
  t.className = 'toast ' + type + ' show';
  setTimeout(() => t.classList.remove('show'), 3000);
}

// ===== Module Tabs =====
const moduleConfig = {
  rewrite: { title:'智能论文降重工具', desc:'基于先进的自然语言处理算法，智能改写论文内容，有效降低查重率', btn:'🚀 开始降重', showLang:true, steps:['分析原文结构...','同义词替换...','调整句式...','优化输出...'] },
  antiai: { title:'智能降AI率工具', desc:'智能打破 AI 生成文本的规律性特征，有效降低 AI 检测率', btn:'🚀 开始降AI率', showLang:false, steps:['检测AI特征词...','打破句式规律...','添加个性化表达...','优化自然度...'] },
};

document.querySelectorAll('.module-tab').forEach(tab => {
  tab.addEventListener('click', () => {
    if (isProcessing) return;
    document.querySelectorAll('.module-tab').forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    currentModule = tab.dataset.module;
    applyModuleConfig();
  });
});

function applyModuleConfig() {
  const c = moduleConfig[currentModule];
  $('heroTitle').textContent = c.title;
  $('heroDesc').textContent = c.desc;
  $('btnRun').querySelector('.btn-text').textContent = c.btn;
  $('langGroup').style.display = c.showLang ? 'flex' : 'none';
}

// ===== Intensity Slider =====
const intensityLabels = {1:'低',2:'中',3:'高'};
$('intensitySlider').addEventListener('input', () => {
  $('intensityValue').textContent = intensityLabels[$('intensitySlider').value];
});

// ===== File Upload =====
$('uploadArea').addEventListener('click', () => $('fileInput').click());
$('fileInput').addEventListener('change', handleFileUpload);
$('uploadArea').addEventListener('dragover', e => { e.preventDefault(); $('uploadArea').classList.add('dragover'); });
$('uploadArea').addEventListener('dragleave', () => $('uploadArea').classList.remove('dragover'));
$('uploadArea').addEventListener('drop', e => {
  e.preventDefault();
  $('uploadArea').classList.remove('dragover');
  const file = e.dataTransfer.files[0];
  if (file) uploadFile(file);
});

function handleFileUpload(e) {
  const file = e.target.files[0];
  if (file) uploadFile(file);
}

async function uploadFile(file) {
  const ext = file.name.split('.').pop().toLowerCase();
  if (!['txt','docx','pdf'].includes(ext)) {
    showToast('不支持的文件格式，仅支持 .txt / .docx / .pdf', 'error');
    return;
  }

  // For .txt files, read locally
  if (ext === 'txt') {
    const reader = new FileReader();
    reader.onload = e => { $('inputText').value = e.target.result; updateInputStats(); showToast('文件加载成功'); };
    reader.readAsText(file, 'utf-8');
    return;
  }

  // For .docx and .pdf, upload to server
  const token = localStorage.getItem('token');
  const formData = new FormData();
  formData.append('file', file);
  showToast('正在解析文件...');
  try {
    const res = await fetch(API+'/api/upload', { method:'POST', headers:{'Authorization':'Bearer '+token}, body:formData });
    const data = await res.json();
    if (!res.ok) { showToast(data.error || '文件解析失败', 'error'); return; }
    $('inputText').value = data.text;
    updateInputStats();
    showToast('文件 "' + data.filename + '" 解析成功');
  } catch(e) { showToast('上传失败，请重试', 'error'); }
}

// ===== Core Process =====
function startProcess() {
  const text = $('inputText').value.trim();
  if (!text) { $('btnRun').style.animation='shake 0.4s ease'; setTimeout(()=>$('btnRun').style.animation='',400); return; }
  if (isProcessing) return;
  isProcessing = true;
  $('btnRun').classList.add('loading');

  const intensity = parseInt($('intensitySlider').value);
  const cfg = moduleConfig[currentModule];
  $('progressContainer').classList.add('active');
  $('progressBar').style.width = '0%';

  let stepIdx = 0;
  const stepInterval = setInterval(() => {
    if (stepIdx < cfg.steps.length) {
      $('progressText').textContent = cfg.steps[stepIdx];
      $('progressBar').style.width = ((stepIdx+1)/cfg.steps.length*80)+'%';
      stepIdx++;
    }
  }, 400);

  setTimeout(() => {
    let result;
    if (currentModule === 'rewrite') {
      const lang = $('langSelect').value;
      result = lang === 'zh' ? ChineseRewriter.rewrite(text, intensity) : EnglishRewriter.rewrite(text, intensity);
    } else {
      result = AntiAIRewriter.rewrite(text, intensity);
    }
    clearInterval(stepInterval);
    $('progressBar').style.width = '100%';
    $('progressText').textContent = '✅ 改写完成！';

    setTimeout(() => {
      lastOutputText = result;
      displayResult(text, result);
      const rate = updateStats(text, result);
      $('progressContainer').classList.remove('active');
      $('btnRun').classList.remove('loading');
      isProcessing = false;
      saveHistory(text, result, rate);
    }, 500);
  }, 1800);
}

// ===== Display =====
function displayResult(original, rewritten) {
  const out = $('outputContent');
  out.innerHTML = '';
  const isCN = isChineseText(original);

  if (isCN) {
    const origSet = new Set();
    const oc = [...original];
    for (let i=0;i<oc.length-1;i++) origSet.add(oc[i]+oc[i+1]);
    const nc = [...rewritten];
    let html = '';
    for (let i=0;i<nc.length;i++) {
      if (i<nc.length-1 && !origSet.has(nc[i]+nc[i+1]) && !/\s/.test(nc[i])) {
        html += '<span class="changed">'+esc(nc[i])+'</span>';
      } else html += esc(nc[i]);
    }
    out.innerHTML = html;
  } else {
    const origWords = new Set(original.toLowerCase().split(/\s+/));
    let html = '';
    for (const w of rewritten.split(/(\s+)/)) {
      if (/^\s+$/.test(w)) { html+=w; continue; }
      const clean = w.replace(/[.,!?;:'"()\[\]{}]/g,'').toLowerCase();
      if (clean && !origWords.has(clean)) html+='<span class="changed">'+esc(w)+'</span>';
      else html+=esc(w);
    }
    out.innerHTML = html;
  }
}

function esc(s) { const d=document.createElement('div'); d.textContent=s; return d.innerHTML; }
function isChineseText(t) { return ((t.match(/[\u4e00-\u9fff]/g)||[]).length / t.replace(/\s/g,'').length) > 0.3; }

// ===== Stats =====
function updateStats(original, rewritten) {
  const isCN = isChineseText(original);
  const origLen = isCN ? original.replace(/\s/g,'').length : original.split(/\s+/).length;
  const newLen = isCN ? rewritten.replace(/\s/g,'').length : rewritten.split(/\s+/).length;

  let changes=0;
  if (isCN) {
    const obs = new Set();
    const oc=[...original.replace(/\s/g,'')];
    for(let i=0;i<oc.length-1;i++) obs.add(oc[i]+oc[i+1]);
    const nc=[...rewritten.replace(/\s/g,'')];
    for(let i=0;i<nc.length-1;i++) if(!obs.has(nc[i]+nc[i+1])) changes++;
    var rate = Math.min(Math.round(changes/Math.max(nc.length,1)*100),95);
  } else {
    const ow = new Set(original.toLowerCase().split(/\s+/));
    const nw = rewritten.toLowerCase().split(/\s+/);
    for(const w of nw) { const c=w.replace(/[.,!?;:'"()[\]{}]/g,''); if(c&&!ow.has(c)) changes++; }
    var rate = Math.min(Math.round(changes/Math.max(nw.length,1)*100),95);
  }

  animNum($('statOriginal'), origLen);
  animNum($('statRewritten'), newLen);
  $('statRate').textContent = rate+'%';
  $('statEffect').textContent = rate>=50?'优秀':rate>=35?'良好':rate>=20?'一般':'较弱';
  return rate;
}

function animNum(el, target) {
  let cur=0; const step=Math.max(1,Math.floor(target/30));
  const t=setInterval(()=>{cur+=step;if(cur>=target){cur=target;clearInterval(t);}el.textContent=cur.toLocaleString();},25);
}

function updateInputStats() {
  const t=$('inputText').value.trim();
  if(!t){$('statOriginal').textContent='0';return;}
  const c = isChineseText(t) ? t.replace(/\s/g,'').length : t.split(/\s+/).filter(w=>w).length;
  $('statOriginal').textContent = c.toLocaleString();
}
$('inputText').addEventListener('input', updateInputStats);

// ===== Actions =====
function clearInput() {
  $('inputText').value='';
  $('outputContent').innerHTML='<div class="output-placeholder"><span class="placeholder-icon">✨</span><p>改写结果将在这里显示</p></div>';
  lastOutputText='';
  $('statOriginal').textContent='0';$('statRewritten').textContent='0';$('statRate').textContent='0%';$('statEffect').textContent='--';
}

async function pasteText() {
  try { $('inputText').value = await navigator.clipboard.readText(); updateInputStats(); } catch{ $('inputText').focus(); }
}

function copyOutput() {
  if(!lastOutputText) return;
  navigator.clipboard.writeText(lastOutputText).then(()=>{
    const b=$('btnCopy'); b.classList.add('copied'); b.textContent='✅ 已复制';
    setTimeout(()=>{b.classList.remove('copied');b.textContent='📋 复制';},2000);
  });
}

function exportTxt() {
  if(!lastOutputText) return;
  const blob = new Blob([lastOutputText],{type:'text/plain;charset=utf-8'});
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `paperrefine_${currentModule}_${Date.now()}.txt`;
  a.click();
  URL.revokeObjectURL(a.href);
}

// ===== History =====
async function saveHistory(original, result, changeRate) {
  const token = localStorage.getItem('token');
  if(!token) return;
  try {
    await fetch(API+'/api/rewrite', {
      method:'POST', headers:{'Content-Type':'application/json','Authorization':'Bearer '+token},
      body:JSON.stringify({ text:original, result, module:currentModule, lang:$('langSelect').value, intensity:parseInt($('intensitySlider').value), changeRate })
    });
    loadHistory();
  } catch(e){}
}

async function loadHistory() {
  const token = localStorage.getItem('token');
  if(!token) return;
  try {
    const res = await fetch(API+'/api/history', { headers:{'Authorization':'Bearer '+token} });
    const data = await res.json();
    renderHistory(data.history || []);
  } catch(e){}
}

function renderHistory(list) {
  const el = $('historyList');
  if(!list.length) { el.innerHTML='<div class="history-empty">暂无历史记录</div>'; return; }
  el.innerHTML = list.map(h => `
    <div class="history-item" onclick="loadHistoryItem(${h.id})">
      <div class="history-meta">
        <span class="history-module ${h.module}">${h.module==='rewrite'?'降重':'降AI率'}</span>
      </div>
      <span class="history-preview">${esc(h.original_preview||'')}</span>
      <span class="history-time">${new Date(h.created_at).toLocaleString('zh-CN')}</span>
    </div>
  `).join('');
}

async function loadHistoryItem(id) {
  const token = localStorage.getItem('token');
  try {
    const res = await fetch(API+'/api/history/'+id, { headers:{'Authorization':'Bearer '+token} });
    const data = await res.json();
    if(data.record) {
      $('inputText').value = data.record.original_text||'';
      lastOutputText = data.record.rewritten_text||'';
      if(lastOutputText) displayResult(data.record.original_text, lastOutputText);
      updateInputStats();
      showToast('历史记录已加载');
    }
  } catch(e){}
}

function toggleHistory() {
  const list = $('historyList');
  const toggle = $('historyToggle');
  list.classList.toggle('open');
  toggle.textContent = list.classList.contains('open') ? '收起 ▲' : '展开 ▼';
}

// ===== Init =====
applyModuleConfig();
checkAuth();
