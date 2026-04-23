// ============================================
//  Drawing App — script.js
//  Spring 2026 · Assignment 2
// ============================================

// ── Element references ──────────────────────
const canvas      = document.getElementById('drawingCanvas');
const ctx         = canvas.getContext('2d');
const clearBtn    = document.getElementById('clearBtn');
const saveBtn     = document.getElementById('saveBtn');
const brushSizeEl = document.getElementById('brushSize');
const sizeDisplay = document.getElementById('sizeDisplay');
const colorPicker = document.getElementById('colorPicker');
const swatches    = document.querySelectorAll('.swatch');
const brushBtn    = document.getElementById('brushBtn');
const eraseBtn    = document.getElementById('eraseBtn');

// ── Canvas size ─────────────────────────────
canvas.width  = 700;
canvas.height = 420;

// ── State ────────────────────────────────────
let isDrawing   = false;
let currentColor = '#1a1a2e';
let brushSize    = 4;
let isErasing    = false;

// ── Drawing helpers ──────────────────────────

/** Get mouse/touch position relative to canvas */
function getPos(e) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width  / rect.width;
  const scaleY = canvas.height / rect.height;

  if (e.touches) {
    return {
      x: (e.touches[0].clientX - rect.left) * scaleX,
      y: (e.touches[0].clientY - rect.top)  * scaleY,
    };
  }
  return {
    x: (e.clientX - rect.left) * scaleX,
    y: (e.clientY - rect.top)  * scaleY,
  };
}

function applyStyle() {
  ctx.lineWidth   = isErasing ? brushSize * 3 : brushSize;
  ctx.strokeStyle = isErasing ? '#ffffff' : currentColor;
  ctx.lineCap     = 'round';
  ctx.lineJoin    = 'round';
  ctx.globalCompositeOperation = isErasing ? 'destination-out' : 'source-over';
}

// ── Mouse events ─────────────────────────────

canvas.addEventListener('mousedown', (e) => {
  isDrawing = true;
  const { x, y } = getPos(e);
  applyStyle();
  ctx.beginPath();
  ctx.moveTo(x, y);
});

canvas.addEventListener('mousemove', (e) => {
  if (!isDrawing) return;
  const { x, y } = getPos(e);
  ctx.lineTo(x, y);
  ctx.stroke();
});

canvas.addEventListener('mouseup', () => {
  isDrawing = false;
  ctx.beginPath(); // reset path
});

canvas.addEventListener('mouseleave', () => {
  isDrawing = false;
  ctx.beginPath();
});

// ── Touch events (mobile support) ────────────

canvas.addEventListener('touchstart', (e) => {
  e.preventDefault();
  isDrawing = true;
  const { x, y } = getPos(e);
  applyStyle();
  ctx.beginPath();
  ctx.moveTo(x, y);
}, { passive: false });

canvas.addEventListener('touchmove', (e) => {
  e.preventDefault();
  if (!isDrawing) return;
  const { x, y } = getPos(e);
  ctx.lineTo(x, y);
  ctx.stroke();
}, { passive: false });

canvas.addEventListener('touchend', () => {
  isDrawing = false;
  ctx.beginPath();
});

// ── Clear button ─────────────────────────────

clearBtn.addEventListener('click', () => {
  ctx.globalCompositeOperation = 'source-over';
  ctx.clearRect(0, 0, canvas.width, canvas.height);
});

// ── Save button ───────────────────────────────

saveBtn.addEventListener('click', () => {
  // Composite onto white background for PNG download
  const offscreen = document.createElement('canvas');
  offscreen.width  = canvas.width;
  offscreen.height = canvas.height;
  const offCtx = offscreen.getContext('2d');
  offCtx.fillStyle = '#ffffff';
  offCtx.fillRect(0, 0, offscreen.width, offscreen.height);
  offCtx.drawImage(canvas, 0, 0);

  const link = document.createElement('a');
  link.download = 'my-drawing.png';
  link.href = offscreen.toDataURL('image/png');
  link.click();
});

// ── Brush size slider ─────────────────────────

brushSizeEl.addEventListener('input', () => {
  brushSize = parseInt(brushSizeEl.value, 10);
  sizeDisplay.textContent = brushSize;
});

// ── Color swatches ────────────────────────────

swatches.forEach((swatch) => {
  swatch.addEventListener('click', () => {
    currentColor = swatch.dataset.color;
    colorPicker.value = currentColor;
    swatches.forEach(s => s.classList.remove('active'));
    swatch.classList.add('active');
    // Switch back to brush if erasing
    if (isErasing) setMode('brush');
  });
});

colorPicker.addEventListener('input', () => {
  currentColor = colorPicker.value;
  swatches.forEach(s => s.classList.remove('active'));
  if (isErasing) setMode('brush');
});

// ── Tool mode ─────────────────────────────────

function setMode(mode) {
  isErasing = (mode === 'erase');
  document.body.classList.toggle('erasing', isErasing);
  brushBtn.classList.toggle('active', !isErasing);
  eraseBtn.classList.toggle('active',  isErasing);
}

brushBtn.addEventListener('click', () => setMode('brush'));
eraseBtn.addEventListener('click', () => setMode('erase'));