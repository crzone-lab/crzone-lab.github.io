
// ==========================================================================
// 6. 물리 엔진 기반 사방팔방 오색 파티클 폭발 시스템
// ==========================================================================
const particles = [];
const pCtx = dom.particleCanvas.getContext('2d');

function resizeParticleCanvas() {
  dom.particleCanvas.width = dom.gameBoard.clientWidth;
  dom.particleCanvas.height = dom.gameBoard.clientHeight;
}

window.addEventListener('resize', resizeParticleCanvas);
resizeParticleCanvas();

function spawnParticleExplosion(x, y, isSpecial) {
  const pCount = isSpecial ? 38 : 20;
  const colors = isSpecial 
    ? ['#fbbf24', '#f59e0b', '#fffbeb', '#a855f7', '#00f0ff']
    : ['#ffb703', '#fb8500', '#219ebc', '#023047', '#ffb5a7', '#ffffff'];
    
  for (let i = 0; i < pCount; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = Math.random() * 7 + 6; 
    
    particles.push({
      x: x,
      y: y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - (Math.random() * 4 + 3), 
      size: Math.random() * 19 + 16, 
      color: colors[Math.floor(Math.random() * colors.length)],
      alpha: 1,
      decay: Math.random() * 0.016 + 0.012, 
      rotation: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() * 0.22 - 0.11),
      type: Math.random() > 0.45 ? 'star' : 'clay' 
    });
  }
}

function updateParticles() {
  pCtx.clearRect(0, 0, dom.particleCanvas.width, dom.particleCanvas.height);
  
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    
    p.x += p.vx;
    p.y += p.vy;
    p.vy += 0.25; 
    p.vx *= 0.97; 
    p.rotation += p.rotSpeed;
    p.alpha -= p.decay;
    
    if (p.alpha <= 0) {
      particles.splice(i, 1);
      continue;
    }
    
    pCtx.save();
    pCtx.translate(p.x, p.y);
    pCtx.rotate(p.rotation);
    pCtx.globalAlpha = p.alpha;
    
    const pRad = p.size;
    const pGrad = pCtx.createRadialGradient(-pRad * 0.2, -pRad * 0.2, 1, 0, 0, pRad);
    pGrad.addColorStop(0, '#ffffff');
    pGrad.addColorStop(0.3, p.color);
    pGrad.addColorStop(1, darkenColor(p.color, 45));
    pCtx.fillStyle = pGrad;
    
    pCtx.strokeStyle = 'rgba(15, 8, 30, 0.45)';
    pCtx.lineWidth = 2.2;
    
    if (p.type === 'star') {
      drawStarPath(pCtx, 0, 0, 5, pRad, pRad * 0.4);
      pCtx.fill();
      pCtx.stroke();
    } else {
      pCtx.beginPath();
      pCtx.arc(0, 0, pRad * 0.8, 0, Math.PI * 2);
      pCtx.fill();
      pCtx.stroke();
    }
    
    pCtx.restore();
  }
  
  requestAnimationFrame(updateParticles);
}

function drawStarPath(ctx, cx, cy, spikes, outerRadius, innerRadius) {
  let rot = Math.PI / 2 * 3;
  let x = cx;
  let y = cy;
  const step = Math.PI / spikes;

  ctx.beginPath();
  ctx.moveTo(cx, cy - outerRadius);
  for (let i = 0; i < spikes; i++) {
    x = cx + Math.cos(rot) * outerRadius;
    y = cy + Math.sin(rot) * outerRadius;
    ctx.lineTo(x, y);
    rot += step;

    x = cx + Math.cos(rot) * innerRadius;
    y = cy + Math.sin(rot) * innerRadius;
    ctx.lineTo(x, y);
    rot += step;
  }
  ctx.lineTo(cx, cy - outerRadius);
  ctx.closePath();
}

function darkenColor(hex, percent) {
  let num = parseInt(hex.replace("#",""), 16),
      amt = Math.round(2.55 * percent),
      R = (num >> 16) - amt,
      G = (num >> 8 & 0x00FF) - amt,
      B = (num & 0x0000FF) - amt;
  return "#" + (0x1000000 + (R<0?0:R>255?255:R)*0x10000 + (G<0?0:G>255?255:G)*0x100 + (B<0?0:B>255?255:B)).toString(16).slice(1);
}

updateParticles();
