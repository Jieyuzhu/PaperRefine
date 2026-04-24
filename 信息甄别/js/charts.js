// charts.js - Canvas 图表绘制工具

const Charts = {

  // 环形图
  drawDonut(canvas, value, max = 100, color = '#6366f1', bgColor = 'rgba(99,102,241,0.15)') {
    const ctx = canvas.getContext('2d');
    const cx = canvas.width / 2, cy = canvas.height / 2;
    const r = Math.min(cx, cy) - 10;
    const start = -Math.PI / 2;
    const end = start + (value / max) * 2 * Math.PI;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // BG arc
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, 2 * Math.PI);
    ctx.strokeStyle = bgColor;
    ctx.lineWidth = 12;
    ctx.stroke();

    // Value arc
    ctx.beginPath();
    ctx.arc(cx, cy, r, start, end);
    ctx.strokeStyle = color;
    ctx.lineWidth = 12;
    ctx.lineCap = 'round';
    ctx.stroke();

    // Center text
    ctx.fillStyle = '#e2e8f0';
    ctx.font = `bold ${Math.round(r * 0.45)}px Inter, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(value + '%', cx, cy);
  },

  // 带动画的环形图
  animateDonut(canvas, targetValue, max = 100, color = '#6366f1') {
    let current = 0;
    const step = () => {
      current = Math.min(current + 2, targetValue);
      Charts.drawDonut(canvas, current, max, color);
      if (current < targetValue) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  },

  // 雷达图
  drawRadar(canvas, labels, values, color = '#6366f1') {
    const ctx = canvas.getContext('2d');
    const cx = canvas.width / 2, cy = canvas.height / 2;
    const r = Math.min(cx, cy) - 30;
    const n = labels.length;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const angle = (i) => (i / n) * 2 * Math.PI - Math.PI / 2;

    // Grid rings
    for (let ring = 1; ring <= 4; ring++) {
      ctx.beginPath();
      for (let i = 0; i < n; i++) {
        const a = angle(i);
        const rx = cx + Math.cos(a) * r * (ring / 4);
        const ry = cy + Math.sin(a) * r * (ring / 4);
        i === 0 ? ctx.moveTo(rx, ry) : ctx.lineTo(rx, ry);
      }
      ctx.closePath();
      ctx.strokeStyle = 'rgba(148,163,184,0.15)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    // Spokes
    for (let i = 0; i < n; i++) {
      const a = angle(i);
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
      ctx.strokeStyle = 'rgba(148,163,184,0.2)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    // Data polygon
    ctx.beginPath();
    for (let i = 0; i < n; i++) {
      const a = angle(i);
      const val = (values[i] / 100) * r;
      const px = cx + Math.cos(a) * val;
      const py = cy + Math.sin(a) * val;
      i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fillStyle = color.replace(')', ', 0.25)').replace('rgb', 'rgba');
    ctx.fill();
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.stroke();

    // Labels
    ctx.fillStyle = '#94a3b8';
    ctx.font = '11px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (let i = 0; i < n; i++) {
      const a = angle(i);
      const px = cx + Math.cos(a) * (r + 18);
      const py = cy + Math.sin(a) * (r + 18);
      ctx.fillText(labels[i], px, py);
    }

    // Dots
    for (let i = 0; i < n; i++) {
      const a = angle(i);
      const val = (values[i] / 100) * r;
      ctx.beginPath();
      ctx.arc(cx + Math.cos(a) * val, cy + Math.sin(a) * val, 4, 0, 2 * Math.PI);
      ctx.fillStyle = color;
      ctx.fill();
    }
  },

  // 折线图
  drawLine(canvas, labels, datasets, options = {}) {
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;
    const pad = { top: 20, right: 20, bottom: 35, left: 40 };
    const iW = W - pad.left - pad.right;
    const iH = H - pad.top - pad.bottom;

    ctx.clearRect(0, 0, W, H);

    const allVals = datasets.flatMap(d => d.data);
    const minV = 0, maxV = Math.max(...allVals, 100);

    const xStep = iW / (labels.length - 1 || 1);
    const yScale = iH / (maxV - minV);

    // Grid lines
    for (let i = 0; i <= 4; i++) {
      const y = pad.top + iH - (i / 4) * iH;
      ctx.beginPath();
      ctx.moveTo(pad.left, y);
      ctx.lineTo(pad.left + iW, y);
      ctx.strokeStyle = 'rgba(148,163,184,0.1)';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.fillStyle = '#64748b';
      ctx.font = '10px Inter';
      ctx.textAlign = 'right';
      ctx.fillText(Math.round(minV + (i / 4) * (maxV - minV)), pad.left - 5, y + 4);
    }

    // X labels
    ctx.fillStyle = '#64748b';
    ctx.font = '10px Inter';
    ctx.textAlign = 'center';
    labels.forEach((label, i) => {
      ctx.fillText(label, pad.left + i * xStep, H - 8);
    });

    // Lines
    datasets.forEach(ds => {
      ctx.beginPath();
      ds.data.forEach((val, i) => {
        const x = pad.left + i * xStep;
        const y = pad.top + iH - (val - minV) * yScale;
        i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      });
      ctx.strokeStyle = ds.color || '#6366f1';
      ctx.lineWidth = 2;
      ctx.lineJoin = 'round';
      ctx.stroke();

      // Area fill
      ctx.lineTo(pad.left + (ds.data.length - 1) * xStep, pad.top + iH);
      ctx.lineTo(pad.left, pad.top + iH);
      ctx.closePath();
      const grad = ctx.createLinearGradient(0, pad.top, 0, pad.top + iH);
      const c = ds.color || '#6366f1';
      grad.addColorStop(0, c.replace(')', ', 0.3)').replace('rgb', 'rgba'));
      grad.addColorStop(1, c.replace(')', ', 0.0)').replace('rgb', 'rgba'));
      ctx.fillStyle = grad;
      ctx.fill();
    });
  },

  // 柱状图
  drawBar(canvas, labels, values, colors = []) {
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;
    const pad = { top: 15, right: 15, bottom: 35, left: 35 };
    const iW = W - pad.left - pad.right;
    const iH = H - pad.top - pad.bottom;
    const maxV = Math.max(...values, 1);
    const barW = (iW / values.length) * 0.6;
    const gap = iW / values.length;

    ctx.clearRect(0, 0, W, H);

    const defaultColors = ['#6366f1','#8b5cf6','#3b82f6','#10b981','#f59e0b','#ef4444'];

    values.forEach((val, i) => {
      const x = pad.left + i * gap + (gap - barW) / 2;
      const barH = (val / maxV) * iH;
      const y = pad.top + iH - barH;
      const color = colors[i] || defaultColors[i % defaultColors.length];

      const grad = ctx.createLinearGradient(x, y, x, y + barH);
      grad.addColorStop(0, color);
      grad.addColorStop(1, color + '88');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.roundRect(x, y, barW, barH, 4);
      ctx.fill();

      ctx.fillStyle = '#94a3b8';
      ctx.font = '10px Inter';
      ctx.textAlign = 'center';
      ctx.fillText(labels[i], x + barW / 2, H - 8);

      ctx.fillStyle = '#e2e8f0';
      ctx.fillText(val, x + barW / 2, y - 5);
    });
  }
};

window.Charts = Charts;
