/* ── DOM references ── */
const canvas = document.getElementById('badgeCanvas');
const ctx = canvas.getContext('2d');
const voterName = document.getElementById('voterName');
const voterPhoto = document.getElementById('voterPhoto');
const generateBtn = document.getElementById('generateBtn');
const downloadBtn = document.getElementById('downloadBtn');
const shareBtn = document.getElementById('shareBtn');
const statusBar = document.getElementById('statusBar');
const placeholder = document.getElementById('placeholder');

/* ── Design constants (logical pixels at 1080×1080) ── */
const LOGICAL = 1080;           // badge side length
const BORDER_W = 36;             // gold border thickness
const INNER_PAD = 64;             // extra padding inside border
const SAFE_WIDTH = LOGICAL - 2 * (BORDER_W + INNER_PAD); // usable name width

/* ── Colour palette ── */
const INK_BLUE = '#002147';
const INK_DARK = '#001030';
const GOLD = '#D4AF37';
const GOLD_LIGHT = '#F0D060';
const GOLD_DARK = '#A88B1A';
const WHITE = '#FFFFFF';
const OFF_WHITE = '#EDE8DD';


const dpr = window.devicePixelRatio || 1;
canvas.width = LOGICAL * dpr;   // actual buffer width  (e.g. 2160 on Retina)
canvas.height = LOGICAL * dpr;   // actual buffer height
ctx.scale(dpr, dpr);             // all draw calls still use 0–1080 coordinates


function fitFontSize(text, maxSize, minSize, targetWidth, fontFamily) {
  let size = maxSize;
  ctx.font = `900 ${size}px '${fontFamily}'`;

  // Step down by 3px until the text fits or we hit minSize
  while (ctx.measureText(text).width > targetWidth && size > minSize) {
    size -= 3;
    ctx.font = `900 ${size}px '${fontFamily}'`;
  }
  return size; // returns the winning font size
}


function roundRect(x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.arcTo(x + w, y, x + w, y + r, r);
  ctx.lineTo(x + w, y + h - r);
  ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
  ctx.lineTo(x + r, y + h);
  ctx.arcTo(x, y + h, x, y + h - r, r);
  ctx.lineTo(x, y + r);
  ctx.arcTo(x, y, x + r, y, r);
  ctx.closePath();
}


function drawBadge(name, photoImg) {
  const S = LOGICAL; // shorthand — 1080

  /* 1. Clear canvas */
  ctx.clearRect(0, 0, S, S);

  /* 2. Background — deep navy gradient */
  const bgGrad = ctx.createLinearGradient(0, 0, S, S);
  bgGrad.addColorStop(0, '#001A3A');
  bgGrad.addColorStop(0.5, INK_BLUE);
  bgGrad.addColorStop(1, '#001030');
  ctx.fillStyle = bgGrad;
  roundRect(0, 0, S, S, 24);
  ctx.fill();

  /* 3. Subtle radial glow at top-center */
  const glowGrad = ctx.createRadialGradient(S / 2, 0, 0, S / 2, 0, S * 0.65);
  glowGrad.addColorStop(0, 'rgba(212,175,55,0.10)');
  glowGrad.addColorStop(0.5, 'rgba(212,175,55,0.03)');
  glowGrad.addColorStop(1, 'transparent');
  ctx.fillStyle = glowGrad;
  roundRect(0, 0, S, S, 24);
  ctx.fill();

  /* 4. Decorative grid lines (very subtle) */
  ctx.save();
  ctx.strokeStyle = 'rgba(212,175,55,0.04)';
  ctx.lineWidth = 1;
  for (let i = 0; i < S; i += 72) {
    ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, S); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(S, i); ctx.stroke();
  }
  ctx.restore();

  /* 5. Outer border — thick gold gradient */
  const borderGrad = ctx.createLinearGradient(0, 0, S, S);
  borderGrad.addColorStop(0, GOLD_LIGHT);
  borderGrad.addColorStop(0.35, GOLD);
  borderGrad.addColorStop(0.65, GOLD_DARK);
  borderGrad.addColorStop(1, GOLD_LIGHT);
  ctx.strokeStyle = borderGrad;
  ctx.lineWidth = BORDER_W;
  roundRect(BORDER_W / 2, BORDER_W / 2, S - BORDER_W, S - BORDER_W, 16);
  ctx.stroke();

  /* 6. Inner thin border line */
  ctx.strokeStyle = 'rgba(212,175,55,0.3)';
  ctx.lineWidth = 2;
  const ins = BORDER_W + 14;
  roundRect(ins, ins, S - ins * 2, S - ins * 2, 8);
  ctx.stroke();

  /* ── TOP SECTION ── */

  /* 7. "I VOTED!" — large display text */
  const iVotedY = 210;
  ctx.font = `900 108px 'Poppins'`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Gold gradient fill for "I VOTED!"
  const iVotedGrad = ctx.createLinearGradient(S / 2 - 220, 0, S / 2 + 220, 0);
  iVotedGrad.addColorStop(0, GOLD_LIGHT);
  iVotedGrad.addColorStop(0.5, GOLD);
  iVotedGrad.addColorStop(1, GOLD_DARK);
  ctx.fillStyle = iVotedGrad;
  ctx.fillText('I VOTED!', S / 2, iVotedY);

  /* 8. Decorative thin divider below "I VOTED!" */
  const divY = iVotedY + 66;
  ctx.save();
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 1.5;
  ctx.globalAlpha = 0.45;
  const divHalf = 180;
  ctx.beginPath();
  ctx.moveTo(S / 2 - divHalf, divY); ctx.lineTo(S / 2 - 18, divY);
  ctx.moveTo(S / 2 + 18, divY); ctx.lineTo(S / 2 + divHalf, divY);
  ctx.stroke();
  // small diamond in the centre
  ctx.globalAlpha = 0.7;
  ctx.fillStyle = GOLD;
  ctx.beginPath();
  ctx.moveTo(S / 2, divY - 7);
  ctx.lineTo(S / 2 + 7, divY);
  ctx.lineTo(S / 2, divY + 7);
  ctx.lineTo(S / 2 - 7, divY);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  /* 9. "TAMIL NADU 2026" subtitle */
  const subtitleY = divY + 46;
  ctx.font = `700 38px 'Poppins'`;
  ctx.fillStyle = OFF_WHITE;
  ctx.globalAlpha = 0.88;
  ctx.letterSpacing = '0.12em'; // not all browsers support this on canvas; use manual spacing below
  ctx.fillText('TAMIL NADU 2026', S / 2, subtitleY);
  ctx.globalAlpha = 1;

  /* 10. Ink-finger / voter stamp icon (drawn with canvas arcs) */
  drawVoterStamp(S / 2, subtitleY + 80, 44);

  /* ── CENTRE — VOTER NAME ── */

  /* 11. Name label */
  const nameLabelY = 590;
  ctx.font = `400 26px 'Poppins'`;
  ctx.fillStyle = 'rgba(212,175,55,0.65)';
  ctx.textBaseline = 'middle';
  ctx.fillText('PROUD VOTER', S / 2, nameLabelY - 34);


  const finalSize = fitFontSize(name, 110, 36, SAFE_WIDTH, 'Poppins');

  ctx.font = `900 ${finalSize}px 'Poppins'`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // White glow shadow for the name
  ctx.shadowColor = 'rgba(212,175,55,0.25)';
  ctx.shadowBlur = 28;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 0;
  ctx.fillStyle = WHITE;
  ctx.fillText(name, S / 2, nameLabelY + finalSize * 0.55);
  ctx.shadowBlur = 0; // reset shadow

  /* 13. Thin gold underline under name */
  const nameBottom = nameLabelY + finalSize * 1.15;
  const underW = Math.min(ctx.measureText(name).width + 40, SAFE_WIDTH + 40);
  const underGrad = ctx.createLinearGradient(S / 2 - underW / 2, 0, S / 2 + underW / 2, 0);
  underGrad.addColorStop(0, 'transparent');
  underGrad.addColorStop(0.2, GOLD);
  underGrad.addColorStop(0.8, GOLD);
  underGrad.addColorStop(1, 'transparent');
  ctx.strokeStyle = underGrad;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(S / 2 - underW / 2, nameBottom);
  ctx.lineTo(S / 2 + underW / 2, nameBottom);
  ctx.stroke();

  /* ── BOTTOM SECTION ── */

  /* 14. Gold horizontal rule above bottom text */
  const ruleY = S - 210;
  ctx.strokeStyle = 'rgba(212,175,55,0.3)';
  ctx.lineWidth = 1;
  const ruleHalf = 220;
  ctx.beginPath();
  ctx.moveTo(S / 2 - ruleHalf, ruleY); ctx.lineTo(S / 2 + ruleHalf, ruleY);
  ctx.stroke();

  /* 15. "My Vote, My Voice" — elegant italic footer */
  ctx.font = `600 italic 44px 'Poppins'`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const footerGrad = ctx.createLinearGradient(S / 2 - 260, 0, S / 2 + 260, 0);
  footerGrad.addColorStop(0, GOLD_DARK);
  footerGrad.addColorStop(0.5, GOLD_LIGHT);
  footerGrad.addColorStop(1, GOLD_DARK);
  ctx.fillStyle = footerGrad;
  ctx.fillText('My Vote, My Voice', S / 2, ruleY + 58);

  /* 16. Small star row decoration */
  ctx.font = `400 20px 'Poppins'`;
  ctx.fillStyle = 'rgba(212,175,55,0.4)';
  ctx.fillText('✦  ✦  ✦', S / 2, ruleY + 108);

  /* 17. Bottom caption */
  ctx.font = `300 22px 'Poppins'`;
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.fillText('Tamil Nadu Assembly Election 2026', S / 2, S - 68);

  /* 18. Draw uploaded photo (if any) */
  if (photoImg) {
    const photoRadius = 120;
    const photoX = S - 180;
    const photoY = S - 180;

    ctx.save();

    // Draw gold border with subtle shadow
    ctx.beginPath();
    ctx.arc(photoX, photoY, photoRadius + 12, 0, Math.PI * 2);
    ctx.shadowColor = 'rgba(0,0,0,0.5)';
    ctx.shadowBlur = 15;
    ctx.fillStyle = GOLD;
    ctx.fill();
    ctx.shadowBlur = 0;

    // Clip for photo
    ctx.beginPath();
    ctx.arc(photoX, photoY, photoRadius, 0, Math.PI * 2);
    ctx.clip();

    // Draw image centered and scaled to cover
    const imgAspect = photoImg.width / photoImg.height;
    let drawW = photoRadius * 2;
    let drawH = photoRadius * 2;
    if (imgAspect > 1) {
      drawW = drawH * imgAspect;
    } else {
      drawH = drawW / imgAspect;
    }
    ctx.drawImage(photoImg, photoX - drawW / 2, photoY - drawH / 2, drawW, drawH);

    ctx.restore();
  }
}


function drawVoterStamp(cx, cy, r) {
  ctx.save();
  ctx.translate(cx, cy);

  // Outer circle (gold ring)
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  const ringGrad = ctx.createRadialGradient(0, 0, r * 0.4, 0, 0, r);
  ringGrad.addColorStop(0, 'rgba(212,175,55,0.18)');
  ringGrad.addColorStop(1, 'rgba(212,175,55,0.06)');
  ctx.fillStyle = ringGrad;
  ctx.fill();
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 2.5;
  ctx.globalAlpha = 0.6;
  ctx.stroke();
  ctx.globalAlpha = 1;

  // Inner checkmark (✔)
  ctx.font = `700 ${r * 1.05}px 'Poppins'`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = GOLD;
  ctx.globalAlpha = 0.9;
  ctx.fillText('✔', 0, 2);
  ctx.globalAlpha = 1;

  ctx.restore();
}


function generateBadge() {
  const name = voterName.value.trim();

  if (!name) {
    showStatus('⚠ Please enter your name first.', 'warn');
    voterName.focus();
    return;
  }

  // Pulse animation on button
  generateBtn.classList.add('pulsing');
  setTimeout(() => generateBtn.classList.remove('pulsing'), 500);

  const file = voterPhoto.files[0];
  if (file) {
    const img = new Image();
    img.onload = () => {
      drawBadge(name, img);
      finishGeneration();
    };
    img.src = URL.createObjectURL(file);
  } else {
    drawBadge(name, null);
    finishGeneration();
  }
}

function finishGeneration() {
  // Reveal canvas, hide placeholder
  placeholder.style.display = 'none';
  canvas.classList.add('visible');

  // Enable buttons
  downloadBtn.disabled = false;
  shareBtn.disabled = false;
  showStatus('✦ Badge generated!', 'ok');
}


function downloadBadge() {
  if (downloadBtn.disabled) return;

  /* toDataURL serialises the canvas pixels → Base64 PNG string */
  const dataURL = canvas.toDataURL('image/png');

  /* Create a temporary <a> element to trigger browser download */
  const link = document.createElement('a');
  link.href = dataURL;              // data:image/png;base64,…
  link.download = `TN2026_VoterBadge_${voterName.value.trim().replace(/\s+/g, '_')}.png`;
  document.body.appendChild(link);
  link.click();                           // programmatic click → download dialog
  document.body.removeChild(link);        // clean up the DOM

  showStatus('✅ Badge downloaded! Share it proudly.', 'ok');
}


async function shareBadge() {
  if (shareBtn.disabled) return;

  const dataURL = canvas.toDataURL('image/png');

  try {
    const response = await fetch(dataURL);
    const blob = await response.blob();
    const file = new File([blob], 'voter_badge.png', { type: 'image/png' });

    if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
      await navigator.share({
        title: 'My Voter Pride Badge',
        text: 'I voted! #TamilNadu2026',
        files: [file]
      });
      showStatus('✅ Shared successfully!', 'ok');
    } else {
      showStatus('⚠ Share API not supported on this device/browser.', 'warn');
    }
  } catch (err) {
    if (err.name !== 'AbortError') {
      console.error(err);
      showStatus('⚠ Error sharing image.', 'warn');
    }
  }
}


function showStatus(msg, type) {
  statusBar.textContent = msg;
  statusBar.style.color = type === 'warn' ? '#f0a' : 'var(--gold)';
  statusBar.classList.add('show');
  setTimeout(() => statusBar.classList.remove('show'), 3800);
}


voterName.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') generateBadge();
});


let debounceTimer;
voterName.addEventListener('input', () => {
  clearTimeout(debounceTimer);
  if (!canvas.classList.contains('visible')) return; // only if badge already showing
  debounceTimer = setTimeout(() => {
    if (voterName.value.trim()) generateBadge();
  }, 400);
});


voterPhoto.addEventListener('change', () => {
  if (canvas.classList.contains('visible') && voterName.value.trim()) {
    generateBadge();
  }
});
