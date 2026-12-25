/* =====================
   Rendering
   Starship CAD
   ===================== */

/* ============================= image cache ============================= */
const imageCache = {}; // src → HTMLImageElement (or 'loading' / 'error')

function loadImage(src){
  if (imageCache[src]) return imageCache[src];
  imageCache[src] = 'loading';
  const img = new Image();
  img.onload  = () => { imageCache[src] = img; renderCanvas(); };
  img.onerror = () => { imageCache[src] = 'error'; renderCanvas(); };
  img.src = src;
  return 'loading';
}

function drawImageShape(s, toScreen){
  const cached = loadImage(s.src);
  const [sx1, sy1] = toScreen(s.x1, s.y1);
  const [sx2, sy2] = toScreen(s.x2, s.y2);
  const left = Math.min(sx1,sx2), top = Math.min(sy1,sy2);
  const w = Math.abs(sx2-sx1), h = Math.abs(sy2-sy1);
  if (w < 1 || h < 1) return;

  ctx.save();
  if (cached instanceof HTMLImageElement){
    ctx.drawImage(cached, left, top, w, h);
  } else if (cached === 'loading'){
    // placeholder while loading
    ctx.strokeStyle = 'rgba(95,201,166,0.4)';
    ctx.lineWidth = 1;
    ctx.setLineDash([4,3]);
    ctx.strokeRect(left, top, w, h);
    ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(95,201,166,0.15)';
    ctx.fillRect(left, top, w, h);
    ctx.fillStyle = '#5f7a73';
    ctx.font = '10px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('loading…', left + w/2, top + h/2);
  } else {
    // error
    ctx.strokeStyle = 'rgba(217,119,106,0.6)';
    ctx.lineWidth = 1;
    ctx.setLineDash([4,3]);
    ctx.strokeRect(left, top, w, h);
    ctx.setLineDash([]);
    ctx.fillStyle = '#d9776a';
    ctx.font = '10px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const name = s.src.split('/').pop();
    ctx.fillText(`⚠ ${name}`, left + w/2, top + h/2);
  }
  ctx.restore();
}


function niceStep(scale, gridSize){
  // Pick a ruler tick step that gives readable round numbers.
  // Prefer multiples of 5; target ~90px between ticks.
  const targetPx = 90;
  const rawStep = targetPx / scale;
  const niceSteps = [0.5,1,2,2.5,5,10,15,20,25,50,100,150,200,250,500,1000];
  let best = niceSteps[0], bestScore = Infinity;
  for (const s of niceSteps){
    const dist = Math.abs(Math.log(s / rawStep));
    const penalty = (s % 5 === 0 || s % 2.5 === 0) ? 0 : 0.3;
    if (dist + penalty < bestScore){ bestScore = dist + penalty; best = s; }
  }
  return best;
}

function fitCanvas(){
  const host = el.canvasHost;
  const dpr = window.devicePixelRatio || 1;
  const w = host.clientWidth, h = host.clientHeight;
  el.canvas.width = Math.max(1, Math.floor(w * dpr));
  el.canvas.height = Math.max(1, Math.floor(h * dpr));
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { w, h };
}

function renderCanvas(){
  const { w:cssW, h:cssH } = fitCanvas();
  ctx.clearRect(0, 0, cssW, cssH);

  if (!currentDoc || !currentDoc.world){
    viewport = null;
    ctx.save();
    ctx.fillStyle = '#3a4a46';
    ctx.font = '12px ' + getComputedStyle(document.body).fontFamily;
    ctx.textAlign = 'center';
    ctx.fillText('define a world: x1, y1, x2, y2 to begin', cssW/2, cssH/2);
    ctx.restore();
    el.worldStatus.textContent = 'world undefined';
    el.scaleStatus.textContent = '';
    drawHoverGuides();
    return;
  }

  const { x1, y1, x2, y2 } = currentDoc.world;
  const worldW = Math.max(x2 - x1, 1e-6);
  const worldH = Math.max(y2 - y1, 1e-6);

  const pad = { top:34, right:18, bottom:18, left:40 };
  const availW = cssW - pad.left - pad.right;
  const availH = cssH - pad.top - pad.bottom;
  const fitScale = Math.max(0.0001, Math.min(availW / worldW, availH / worldH));
  const scale = fitScale * zoomLevel;
  const drawW = worldW * scale, drawH = worldH * scale;
  const offsetX = pad.left + (availW - drawW) / 2 + panX;
  const offsetY = pad.top  + (availH - drawH) / 2 + panY;

  viewport = { x1, y1, x2, y2, scale, offsetX, offsetY, cssW, cssH };

  const toScreen = (wx, wy) => [ offsetX + (wx - x1) * scale, offsetY + (y2 - wy) * scale ];

  // rulers
  drawRulers(toScreen, x1, y1, x2, y2, scale, offsetX, offsetY, drawW, drawH, currentDoc.gridSize);

  // Helper — filter out staff-only shapes when showStaff is false
  const vis = s => showStaff || !s.staffOnly;

  // images first (below structures)
  currentDoc.shapes
    .filter(s => s.type === 'image' && vis(s))
    .forEach(s => drawImageShape(s, toScreen));

  // compute elevation range for tinting
  const elevShapes = currentDoc.shapes.filter(s => s.elev !== undefined);
  const elevMin = elevShapes.length ? Math.min(...elevShapes.map(s => s.elev)) : 0;
  const elevMax = elevShapes.length ? Math.max(...elevShapes.map(s => s.elev)) : 0;
  const elevRange = Math.max(elevMax - elevMin, 1);

  // structures first (fill + grid + outline)
  currentDoc.shapes
    .filter(s => (s.type === 'rect' || s.type === 'oval' || s.type === 'semicircle' || s.type === 'polyroom') && vis(s))
    .forEach(s => drawStructure(s, toScreen, scale, currentDoc.gridSize, currentDoc.wallWidth, currentDoc.wallColor, elevMin, elevRange));

  // arcs (curves / wedges)
  currentDoc.shapes
    .filter(s => s.type === 'arc' && vis(s))
    .forEach(s => drawArc(s, toScreen, scale, currentDoc.wallWidth, currentDoc.wallColor));

  // walls on top
  currentDoc.shapes
    .filter(s => s.type === 'wall' && vis(s))
    .forEach(s => drawWall(s, toScreen, scale, currentDoc.wallWidth, currentDoc.wallColor));

  // doors on top of walls
  currentDoc.shapes
    .filter(s => s.type === 'door' && vis(s))
    .forEach(s => drawDoor(s, toScreen, scale, currentDoc.wallWidth, currentDoc.wallColor, currentDoc.featureThickness));

  // stairs
  currentDoc.shapes
    .filter(s => s.type === 'stairs' && vis(s))
    .forEach(s => drawStairs(s, toScreen, scale, currentDoc.wallWidth, currentDoc.wallColor));

  // hatch fills
  currentDoc.shapes
    .filter(s => s.type === 'hatch' && vis(s))
    .forEach(s => drawHatch(s, toScreen, scale, currentDoc.wallWidth, currentDoc.wallColor));

  // labels on top of everything
  currentDoc.shapes
    .filter(s => s.type === 'label' && vis(s))
    .forEach(s => drawLabel(s, toScreen, scale, hoverWx, hoverWy, currentDoc.wallColor));

  // icons
  currentDoc.shapes
    .filter(s => s.type === 'icon' && vis(s))
    .forEach(s => drawIcon(s, toScreen, scale, currentDoc.wallColor));

  // component placements
  if (currentDoc.placements.length){
    drawPlacements(currentDoc.placements, currentDoc.parsedComponents,
                   toScreen, scale, currentDoc.wallWidth, currentDoc.wallColor,
                   currentDoc.featureThickness, currentDoc.componentThickness);
  }

  // selection highlight rings (always visible when something is selected)
  if (selectedIndices.size && currentDoc.placements){
    ctx.save();
    for (const idx of selectedIndices){
      const p = currentDoc.placements[idx];
      if (!p) continue;
      const [sx, sy] = toScreen(p.x, p.y);
      ctx.strokeStyle = '#5fc9a6';
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 3]);
      ctx.beginPath();
      ctx.arc(sx, sy, 18, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    ctx.restore();
  }

  // debug anchors
  if (showAnchors){
    currentDoc.shapes.forEach(s => drawAnchors(s, toScreen, hoverWx, hoverWy));
    // component placement centres
    currentDoc.placements.forEach(p => {
      const [sx, sy] = toScreen(p.x, p.y);
      const HOT_DIST = 18;
      const hasHover = hoverWx !== null && viewport;
      let hot = false;
      if (hasHover){
        const [hsx, hsy] = toScreen(hoverWx, hoverWy);
        hot = Math.hypot(sx - hsx, sy - hsy) < HOT_DIST;
      }
      const SIZE = hot ? 10 : 7;
      ctx.save();
      ctx.strokeStyle = hot ? '#ff8080' : '#e05050';
      ctx.lineWidth = hot ? 2 : 1.5;
      // crosshair
      ctx.beginPath();
      ctx.moveTo(sx - SIZE, sy); ctx.lineTo(sx + SIZE, sy);
      ctx.moveTo(sx, sy - SIZE); ctx.lineTo(sx, sy + SIZE);
      ctx.stroke();
      // small circle around centre
      ctx.beginPath();
      ctx.arc(sx, sy, SIZE * 0.45, 0, Math.PI * 2);
      ctx.stroke();
      // orientation arrow — points in direction of local +X axis (angle=0 faces right)
      const arrowLen = SIZE * 2.2;
      // local +X in screen space: rotate (1,0) by angle, then flip Y for canvas
      const ax = Math.cos(p.angle);
      const ay = Math.sin(p.angle);
      // toScreen maps world, but we just need screen direction: +X is right, +Y is up (flipped)
      const ex = sx + ax * arrowLen;
      const ey = sy - ay * arrowLen; // subtract because canvas Y is flipped
      ctx.save();
      ctx.strokeStyle = hot ? '#ff8080' : '#e05050';
      ctx.lineWidth = hot ? 2 : 1.5;
      ctx.setLineDash([3, 2]);
      ctx.beginPath();
      ctx.moveTo(sx, sy); ctx.lineTo(ex, ey);
      ctx.stroke();
      ctx.setLineDash([]);
      // arrowhead
      const headLen = 5, headAngle = 0.4;
      const ang = Math.atan2(ey - sy, ex - sx);
      ctx.beginPath();
      ctx.moveTo(ex, ey);
      ctx.lineTo(ex - headLen * Math.cos(ang - headAngle), ey - headLen * Math.sin(ang - headAngle));
      ctx.moveTo(ex, ey);
      ctx.lineTo(ex - headLen * Math.cos(ang + headAngle), ey - headLen * Math.sin(ang + headAngle));
      ctx.stroke();
      ctx.restore();
      ctx.restore(); // outer save from crosshair
    });
  }

  // cursor highlight — only when cursor is on a shape line or a ^ line after a shape
  if (cursorLineNum > 0 && currentDoc.shapes){
    const scriptLines = el.script.value.split('\n');
    const cursorLine = (scriptLines[cursorLineNum - 1] || '').trim();
    const SHAPE_CMDS = new Set(['rect','oval','semicircle','arc','wall','door','stairs','image','label','text','hatch','place','polyroom']);

    const isShapeLine = (l) => {
      const key = l.trim().toLowerCase().split(/[\s:]/)[0];
      return SHAPE_CMDS.has(key);
    };
    const isCaretLine = (l) => l.trim().startsWith('^');

    // Only proceed if cursor is on a shape line OR a ^ line
    let targetLineNum = null;
    if (isShapeLine(cursorLine)){
      targetLineNum = cursorLineNum;
    } else if (isCaretLine(cursorLine)){
      // Walk backwards to find the shape line this ^ belongs to
      for (let i = cursorLineNum - 2; i >= 0; i--){
        const prev = (scriptLines[i] || '').trim();
        if (prev === '' || prev.startsWith('#')) break; // gap — not connected
        if (isShapeLine(prev)){ targetLineNum = i + 1; break; }
        if (!isCaretLine(prev)) break; // unexpected command — stop
      }
    }

    if (targetLineNum !== null){
      const hit = currentDoc.shapes.find(s =>
        s.lineNum === targetLineNum &&
        ['rect','oval','semicircle','arc','wall','door','stairs','image','hatch','polyroom'].includes(s.type)
      );
      if (hit){
        const [hx1, hy1] = toScreen(hit.x1, hit.y1);
        const [hx2, hy2] = toScreen(hit.x2, hit.y2);
        const left = Math.min(hx1,hx2) - 4, top  = Math.min(hy1,hy2) - 4;
        const w    = Math.abs(hx2-hx1) + 8, h    = Math.abs(hy2-hy1) + 8;
        ctx.save();
        ctx.strokeStyle = 'rgba(251,173,96,0.9)';
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 3]);
        ctx.strokeRect(left, top, w, h);
        ctx.setLineDash([]);
        ctx.restore();
      }
    }
  }

  // world border — thin teal hairline at exact world extents
  {
    const [bx1, by1] = toScreen(x1, y2); // top-left in screen space
    const [bx2, by2] = toScreen(x2, y1); // bottom-right in screen space
    ctx.save();
    ctx.strokeStyle = 'rgba(95,201,166,0.45)';
    ctx.lineWidth = 1;
    ctx.strokeRect(bx1, by1, bx2 - bx1, by2 - by1);
    ctx.restore();
  }

  el.worldStatus.innerHTML = `world <span>${fmt(x1)}, ${fmt(y1)}</span> to <span>${fmt(x2)}, ${fmt(y2)}</span> &nbsp;·&nbsp; units <span>${currentDoc.units || '—'}</span> &nbsp;·&nbsp; grid <span>${currentDoc.gridSize}</span>`;
  el.scaleStatus.textContent = `zoom ${Math.round(zoomLevel * 100)}% · 1 unit ≈ ${scale.toFixed(1)} px`;
  drawHoverGuides();

  // measure tool overlay (drawn on top of everything)
  if (measureMode || (measurePoints && measurePoints.length)){
    drawMeasureOverlay(toScreen);
  }
  // wall tool overlay
  if (wallMode && wallPoints && wallPoints.length){
    drawWallOverlay(toScreen);
  }
}

/* wall-tool overlay: green rubber-band polyline with per-segment lengths,
   previewing the connected walls before they are written to the script. */
function drawWallOverlay(toScreen){
  const GREEN = 'rgba(38,160,90,0.95)';
  const pts = wallPoints.map(p => toScreen(p.wx, p.wy));
  const all = wallPoints.slice();
  let rubber = null;
  if (wallHoverWorld){ rubber = toScreen(wallHoverWorld.wx, wallHoverWorld.wy); }

  ctx.save();
  ctx.font = '11px monospace';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  const labelBox = (text, sx, sy) => {
    const w = ctx.measureText(text).width;
    ctx.save();
    ctx.fillStyle = 'rgba(20,28,26,0.85)';
    ctx.fillRect(sx - 3, sy - 8, w + 6, 16);
    ctx.fillStyle = GREEN;
    ctx.fillText(text, sx, sy + 1);
    ctx.restore();
  };

  // placed segments
  if (pts.length > 1){
    ctx.strokeStyle = GREEN; ctx.lineWidth = 2; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.stroke();
  }
  // rubber band to the cursor
  if (rubber && pts.length){
    ctx.save();
    ctx.setLineDash([5, 4]);
    ctx.strokeStyle = GREEN; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(pts[pts.length - 1][0], pts[pts.length - 1][1]);
    ctx.lineTo(rubber[0], rubber[1]);
    ctx.stroke();
    ctx.restore();
  }
  // vertex dots
  ctx.fillStyle = GREEN;
  pts.forEach(p => { ctx.beginPath(); ctx.arc(p[0], p[1], 3.5, 0, 2 * Math.PI); ctx.fill(); });
  // per-segment length labels
  for (let i = 1; i < all.length; i++){
    const d = Math.hypot(all[i].wx - all[i-1].wx, all[i].wy - all[i-1].wy);
    const mx = (pts[i][0] + pts[i-1][0]) / 2, my = (pts[i][1] + pts[i-1][1]) / 2;
    labelBox(`${d.toFixed(2)} m`, mx + 4, my);
  }
  if (rubber && all.length){
    const last = all[all.length - 1];
    const d = Math.hypot(wallHoverWorld.wx - last.wx, wallHoverWorld.wy - last.wy);
    const mx = (rubber[0] + pts[pts.length - 1][0]) / 2, my = (rubber[1] + pts[pts.length - 1][1]) / 2;
    labelBox(`${d.toFixed(2)} m`, mx + 4, my);
  }
  ctx.restore();
}

/* measure-tool overlay: amber polyline, per-segment lengths, and a running
   total in metres and inches (1.5 m = 1 in). Points are world-space. */
function drawMeasureOverlay(toScreen){
  const AMBER = 'rgba(251,173,96,0.95)';
  if (!measurePoints || !measurePoints.length){ return; }
  const pts = measurePoints.map(p => toScreen(p.wx, p.wy));

  ctx.save();
  ctx.font = '11px monospace';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';

  const labelBox = (text, sx, sy) => {
    const w = ctx.measureText(text).width;
    ctx.save();
    ctx.fillStyle = 'rgba(20,28,26,0.85)';
    ctx.fillRect(sx - 3, sy - 8, w + 6, 16);
    ctx.fillStyle = AMBER;
    ctx.fillText(text, sx, sy + 1);
    ctx.restore();
  };

  // committed segments
  ctx.strokeStyle = AMBER;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.stroke();

  // rubber-band segment to the cursor while still drawing
  let rubber = null;
  if (measureHoverWorld && !measureDone){
    rubber = toScreen(measureHoverWorld.wx, measureHoverWorld.wy);
    ctx.save();
    ctx.setLineDash([5, 4]);
    ctx.beginPath();
    ctx.moveTo(pts[pts.length - 1][0], pts[pts.length - 1][1]);
    ctx.lineTo(rubber[0], rubber[1]);
    ctx.stroke();
    ctx.restore();
  }

  // vertex dots
  ctx.fillStyle = AMBER;
  pts.forEach(p => { ctx.beginPath(); ctx.arc(p[0], p[1], 3.5, 0, 2 * Math.PI); ctx.fill(); });

  // per-segment length labels + running total (world metres)
  let total = 0;
  for (let i = 1; i < measurePoints.length; i++){
    const d = Math.hypot(measurePoints[i].wx - measurePoints[i-1].wx,
                         measurePoints[i].wy - measurePoints[i-1].wy);
    total += d;
    const mx = (pts[i][0] + pts[i-1][0]) / 2, my = (pts[i][1] + pts[i-1][1]) / 2;
    labelBox(`${d.toFixed(2)} m`, mx + 4, my);
  }

  // live segment length while drawing
  let liveTotal = total;
  if (rubber){
    const last = measurePoints[measurePoints.length - 1];
    const d = Math.hypot(measureHoverWorld.wx - last.wx, measureHoverWorld.wy - last.wy);
    liveTotal += d;
    const mx = (rubber[0] + pts[pts.length - 1][0]) / 2, my = (rubber[1] + pts[pts.length - 1][1]) / 2;
    labelBox(`${d.toFixed(2)} m`, mx + 4, my);
  }

  // total badge (metres + inches) anchored at the active end
  if (measurePoints.length >= 2 || rubber){
    const anchor = rubber || pts[pts.length - 1];
    const text = `Σ ${liveTotal.toFixed(2)} m  ·  ${(liveTotal / 1.5).toFixed(2)} in`;
    const w = ctx.measureText(text).width;
    const bx = anchor[0] + 10, by = anchor[1] - 16;
    ctx.fillStyle = 'rgba(20,28,26,0.92)';
    ctx.fillRect(bx - 4, by - 9, w + 8, 18);
    ctx.strokeStyle = AMBER;
    ctx.lineWidth = 1;
    ctx.strokeRect(bx - 4, by - 9, w + 8, 18);
    ctx.fillStyle = AMBER;
    ctx.fillText(text, bx, by);
  }

  ctx.restore();
}

/* Hover guides: a thin light-orange horizontal and vertical line through the pointer,
   plus a stronger orange tick (half the length of the ruler ticks) and a "-12m" / "+15m"
   label on the top and left rulers. Drawn on its own overlay canvas so moving the mouse
   never redraws the drawing, and never part of the PNG export. */
function drawHoverGuides(){
  const c = el.hoverCanvas;
  if (!c) return;
  const dpr = window.devicePixelRatio || 1;
  const w = el.canvasHost.clientWidth, h = el.canvasHost.clientHeight;
  const pw = Math.max(1, Math.floor(w * dpr)), ph = Math.max(1, Math.floor(h * dpr));
  if (c.width !== pw || c.height !== ph){ c.width = pw; c.height = ph; }
  const g = c.getContext('2d');
  g.setTransform(dpr, 0, 0, dpr, 0, 0);
  g.clearRect(0, 0, w, h);
  if (!viewport || !currentDoc || hoverSx === null || hoverSy === null) return;

  const { x1, y1, x2, y2, scale, offsetX, offsetY } = viewport;
  const drawW = (x2 - x1) * scale, drawH = (y2 - y1) * scale;
  const sx = hoverSx, sy = hoverSy;

  g.save();
  g.lineWidth = 1;
  g.strokeStyle = 'rgba(255,170,90,0.5)';
  g.beginPath();
  g.moveTo(Math.round(sx) + 0.5, 0); g.lineTo(Math.round(sx) + 0.5, h);
  g.moveTo(0, Math.round(sy) + 0.5); g.lineTo(w, Math.round(sy) + 0.5);
  g.stroke();

  const wx = x1 + (sx - offsetX) / scale;
  const wy = y2 - (sy - offsetY) / scale;
  const inX = sx >= offsetX && sx <= offsetX + drawW;
  const inY = sy >= offsetY && sy <= offsetY + drawH;
  const lab = v => {
    const n = Math.round(showInches ? v / 1.5 : v);
    return (n > 0 ? '+' : '') + n + (showInches ? '"' : 'm');
  };
  g.font = 'bold 9px ' + getComputedStyle(document.body).fontFamily;
  g.textBaseline = 'middle';
  g.strokeStyle = 'rgba(232,115,26,0.95)';
  g.fillStyle = '#f0903c';
  g.lineWidth = 1.5;

  if (inX){
    g.beginPath(); g.moveTo(sx, offsetY - 3); g.lineTo(sx, offsetY); g.stroke();
    const t = lab(wx), tw = g.measureText(t).width;
    g.save(); g.fillStyle = '#151c20';
    g.fillRect(sx - tw/2 - 3, offsetY - 16, tw + 6, 12); g.restore();
    g.textAlign = 'center';
    g.fillText(t, sx, offsetY - 10);
  }
  if (inY){
    g.beginPath(); g.moveTo(offsetX - 3, sy); g.lineTo(offsetX, sy); g.stroke();
    const t = lab(wy), tw = g.measureText(t).width;
    g.save(); g.fillStyle = '#151c20';
    g.fillRect(offsetX - 10 - tw - 3, sy - 6, tw + 6, 12); g.restore();
    g.textAlign = 'right';
    g.fillText(t, offsetX - 10, sy);
  }
  g.restore();
}

function drawRulers(toScreen, x1, y1, x2, y2, scale, offsetX, offsetY, drawW, drawH, gridSize){
  const step = niceStep(scale, gridSize);
  ctx.save();
  ctx.strokeStyle = 'rgba(73,165,134,0.35)';
  ctx.fillStyle = '#5f7a73';
  ctx.font = '9px ' + getComputedStyle(document.body).fontFamily;
  ctx.lineWidth = 1;

  // top ruler
  ctx.textAlign = 'center';
  let start = Math.ceil(x1/step)*step;
  for (let gx = start; gx <= x2 + 1e-9; gx += step){
    const [sx] = toScreen(gx, y2);
    ctx.beginPath();
    ctx.moveTo(sx, offsetY - 6);
    ctx.lineTo(sx, offsetY);
    ctx.stroke();
    const lxLabel = showInches ? fmt(gx / 1.5) + '"' : fmt(gx);
    ctx.fillText(lxLabel, sx, offsetY - 10);
  }
  // left ruler
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  start = Math.ceil(y1/step)*step;
  for (let gy = start; gy <= y2 + 1e-9; gy += step){
    const [, sy] = toScreen(x1, gy);
    ctx.beginPath();
    ctx.moveTo(offsetX - 6, sy);
    ctx.lineTo(offsetX, sy);
    ctx.stroke();
    const lyLabel = showInches ? fmt(gy / 1.5) + '"' : fmt(gy);
    ctx.fillText(lyLabel, offsetX - 10, sy);
  }
  ctx.restore();
}

function shapePath(s, toScreen, scale){
  ctx.beginPath();
  if (s.type === 'rect'){
    const [sx1, sy1] = toScreen(s.x1, s.y1);
    const [sx2, sy2] = toScreen(s.x2, s.y2);
    const x = Math.min(sx1, sx2), y = Math.min(sy1, sy2);
    const w = Math.abs(sx2 - sx1), h = Math.abs(sy2 - sy1);
    ctx.rect(x, y, w, h);
  } else if (s.type === 'oval'){
    const cx = (s.x1 + s.x2) / 2, cy = (s.y1 + s.y2) / 2;
    const [scx, scy] = toScreen(cx, cy);
    const rx = Math.abs(s.x2 - s.x1) / 2 * scale;
    const ry = Math.abs(s.y2 - s.y1) / 2 * scale;
    ctx.ellipse(scx, scy, Math.max(rx,0.01), Math.max(ry,0.01), 0, 0, Math.PI * 2);
  } else if (s.type === 'polyroom'){
    s.loops.forEach(loop => {
      loop.forEach((pt, i) => {
        const [sx, sy] = toScreen(pt.x, pt.y);
        if (i === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
      });
      ctx.closePath();
    });
  } else if (s.type === 'semicircle'){
    // bounding box corners in screen space
    const [sx1, sy1] = toScreen(s.x1, s.y1);
    const [sx2, sy2] = toScreen(s.x2, s.y2);
    const left = Math.min(sx1, sx2), right = Math.max(sx1, sx2);
    const top  = Math.min(sy1, sy2), bottom = Math.max(sy1, sy2);
    const cx = (left + right) / 2, cy = (top + bottom) / 2;
    const hw = (right - left) / 2, hh = (bottom - top) / 2;
    // dir = which side the flat edge is on
    const dir = s.dir || 'right';
    if (dir === 'right'){
      // flat edge on right, dome opens left
      ctx.moveTo(cx, top);
      ctx.ellipse(cx, cy, hw, hh, 0, -Math.PI/2, Math.PI/2, true);
      ctx.lineTo(cx, bottom);
      ctx.closePath();
    } else if (dir === 'left'){
      // flat edge on left, dome opens right
      ctx.moveTo(cx, top);
      ctx.ellipse(cx, cy, hw, hh, 0, -Math.PI/2, Math.PI/2, false);
      ctx.lineTo(cx, bottom);
      ctx.closePath();
    } else if (dir === 'bottom'){
      // flat edge on bottom, dome opens up
      ctx.moveTo(left, cy);
      ctx.ellipse(cx, cy, hw, hh, 0, Math.PI, 0, true);
      ctx.lineTo(right, cy);
      ctx.closePath();
    } else { // top
      // flat edge on top, dome opens down
      ctx.moveTo(left, cy);
      ctx.ellipse(cx, cy, hw, hh, 0, Math.PI, 0, false);
      ctx.lineTo(right, cy);
      ctx.closePath();
    }
  }
}

function drawStructure(s, toScreen, scale, gridSize, wallWidth, docWallColor, elevMin, elevRange){
  const color = s.color || docWallColor || WALL_COLOR;
  const lw = s.wallWidth !== undefined ? s.wallWidth : wallWidth;

  // Elevation tinting — higher = lighter, lower = darker
  // Blend range: ±25% lightness shift maximum
  let fillColor = PAPER_COLOR;
  if (s.bgColor){
    fillColor = s.bgColor;
  } else if (s.elev !== undefined && elevRange > 0){
    // Normalise 0..1 over the elevation range
    const t = (s.elev - elevMin) / elevRange; // 0 = lowest, 1 = highest
    // Lighten toward #ffffff (high) or darken toward #c8d8e0 (low)
    const light = Math.round(255 - (1 - t) * 40);  // 215..255
    fillColor = `rgb(${light},${light + Math.round(t*8)},${light + Math.round(t*16)})`;
  }
  ctx.save();
  if (s.opacity !== undefined) ctx.globalAlpha = s.opacity;
  shapePath(s, toScreen, scale);
  ctx.fillStyle = fillColor;
  ctx.fill(s.type === 'polyroom' ? 'evenodd' : 'nonzero');

  // Background image on top of fill, clipped to shape
  if (s.bgImage){
    ctx.save();
    shapePath(s, toScreen, scale);
    ctx.clip();
    const cached = loadImage(s.bgImage);
    if (cached instanceof HTMLImageElement){
      const [sx1, sy1] = toScreen(s.x1, s.y1);
      const [sx2, sy2] = toScreen(s.x2, s.y2);
      const left = Math.min(sx1,sx2), top = Math.min(sy1,sy2);
      const w = Math.abs(sx2-sx1), h = Math.abs(sy2-sy1);
      ctx.drawImage(cached, left, top, w, h);
    }
    ctx.restore();
  }

  ctx.save();
  shapePath(s, toScreen, scale);
  ctx.clip(s.type === 'polyroom' ? 'evenodd' : 'nonzero');
  drawGrid(s, toScreen, gridSize);
  ctx.restore();
  // Keep globalAlpha for outline — opacity applies to whole shape including walls

  if (s.type === 'semicircle' && !s.nowall){
    const [sx1, sy1] = toScreen(s.x1, s.y1);
    const [sx2, sy2] = toScreen(s.x2, s.y2);
    const left = Math.min(sx1,sx2), right = Math.max(sx1,sx2);
    const top  = Math.min(sy1,sy2), bottom = Math.max(sy1,sy2);
    const cx = (left+right)/2, cy = (top+bottom)/2;
    const hw = (right-left)/2, hh = (bottom-top)/2;
    const dir = s.dir || 'right';
    const slw = Math.max(0.5, lw * scale);
    ctx.lineWidth = slw;
    ctx.strokeStyle = color;

    const suppressDomeArc = (dir==='right'  && s.noleft)   ||
                             (dir==='left'   && s.noright)  ||
                             (dir==='bottom' && s.notop)    ||
                             (dir==='top'    && s.nobottom);
    const suppressFlatEdge = s.noflatwall ||
                             (dir==='right'  && s.noright)  ||
                             (dir==='left'   && s.noleft)   ||
                             (dir==='bottom' && s.nobottom) ||
                             (dir==='top'    && s.notop);

    if (!suppressDomeArc){
      ctx.beginPath();
      if (dir==='right')       ctx.ellipse(cx, cy, hw, hh, 0, -Math.PI/2, Math.PI/2, true);
      else if (dir==='left')   ctx.ellipse(cx, cy, hw, hh, 0, -Math.PI/2, Math.PI/2, false);
      else if (dir==='bottom') ctx.ellipse(cx, cy, hw, hh, 0, Math.PI, 0, true);
      else                     ctx.ellipse(cx, cy, hw, hh, 0, Math.PI, 0, false);
      ctx.stroke();
    }
    if (!suppressFlatEdge){
      ctx.beginPath();
      if (dir==='right' || dir==='left'){ ctx.moveTo(cx, top); ctx.lineTo(cx, bottom); }
      else                              { ctx.moveTo(left, cy); ctx.lineTo(right, cy); }
      ctx.stroke();
    }
  } else if (!s.nowall){
    ctx.lineWidth = Math.max(0.5, lw * scale);
    ctx.strokeStyle = color;
    ctx.lineCap = 'square';

    // Check if any side is suppressed — if so draw sides individually
    if (s.type === 'rect' && (s.noleft || s.noright || s.notop || s.nobottom)){
      const [sx1, sy1] = toScreen(s.x1, s.y1);
      const [sx2, sy2] = toScreen(s.x2, s.y2);
      const left2  = Math.min(sx1, sx2), right2 = Math.max(sx1, sx2);
      const top2   = Math.min(sy1, sy2), bot2   = Math.max(sy1, sy2);
      // Determine which screen edge maps to which logical side
      // x1<x2 → left=x1, right=x2; y1>y2 (world Y flipped) → top=y1, bottom=y2
      // top = highest world Y (min screen Y due to flip), bottom = lowest world Y (max screen Y)
      const highY = Math.max(s.y1, s.y2);
      const lowY  = Math.min(s.y1, s.y2);
      // noleft/noright always refer to screen-left (lower X) and screen-right (higher X)
      const leftSup   = s.noleft;
      const rightSup  = s.noright;
      const topSup    = s.notop;    // highest world Y = top of map (lowest screen Y)
      const bottomSup = s.nobottom; // lowest world Y = bottom of map (highest screen Y)
      // Recalculate which screen edge is top/bottom based on world Y
      const [, sHighY] = toScreen(0, highY);
      const [, sLowY]  = toScreen(0, lowY);
      const screenTop    = Math.min(sHighY, sLowY); // highest world Y → lowest screen Y
      const screenBottom = Math.max(sHighY, sLowY);
      if (!leftSup)   { ctx.beginPath(); ctx.moveTo(left2,  top2); ctx.lineTo(left2,  bot2);  ctx.stroke(); }
      if (!rightSup)  { ctx.beginPath(); ctx.moveTo(right2, top2); ctx.lineTo(right2, bot2);  ctx.stroke(); }
      if (!topSup)    { ctx.beginPath(); ctx.moveTo(left2,  screenTop);    ctx.lineTo(right2, screenTop);    ctx.stroke(); }
      if (!bottomSup) { ctx.beginPath(); ctx.moveTo(left2,  screenBottom); ctx.lineTo(right2, screenBottom); ctx.stroke(); }
    } else {
      shapePath(s, toScreen, scale);
      ctx.stroke();
    }
  }
  ctx.restore();
}

/* Arc: a stroked ellipse arc from startDeg to endDeg (CCW, 0 = +X, 90 = +Y).
   mode 'open' strokes just the curve; 'pie' closes to the centre and fills;
   'chord' closes endpoint-to-endpoint and fills. */
function drawArc(s, toScreen, scale, defaultWidth, docWallColor){
  const color = s.color || docWallColor || WALL_COLOR;
  const lw = s.wallWidth !== undefined ? s.wallWidth : defaultWidth;
  const startR = s.start * Math.PI / 180, endR = s.end * Math.PI / 180;
  const sweep = endR - startR;
  const steps = Math.max(2, Math.ceil(Math.abs(s.end - s.start) / 4));
  const pts = [];
  for (let i = 0; i <= steps; i++){
    const a = startR + sweep * i / steps;
    pts.push(toScreen(s.cx + s.rx * Math.cos(a), s.cy + s.ry * Math.sin(a)));
  }
  const [ccx, ccy] = toScreen(s.cx, s.cy);

  const tracePath = () => {
    ctx.beginPath();
    if (s.mode === 'pie'){ ctx.moveTo(ccx, ccy); ctx.lineTo(pts[0][0], pts[0][1]); }
    else ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    if (s.mode === 'pie' || s.mode === 'chord') ctx.closePath();
  };

  ctx.save();
  if (s.opacity !== undefined) ctx.globalAlpha = s.opacity;
  if (s.mode === 'pie' || s.mode === 'chord'){
    tracePath();
    ctx.fillStyle = s.bgColor || PAPER_COLOR;
    ctx.fill();
  }
  if (!s.nowall){
    ctx.lineWidth = Math.max(0.5, lw * scale);
    ctx.strokeStyle = color;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    tracePath();
    ctx.stroke();
  }
  ctx.restore();
}

function drawGrid(s, toScreen, gridSize){
  const minX = Math.min(s.x1, s.x2), maxX = Math.max(s.x1, s.x2);
  const minY = Math.min(s.y1, s.y2), maxY = Math.max(s.y1, s.y2);
  ctx.strokeStyle = GRID_COLOR;
  ctx.lineWidth = 1;

  let startX = Math.floor(minX / gridSize) * gridSize;
  for (let gx = startX; gx <= maxX + 1e-9; gx += gridSize){
    const [sx1, sy1] = toScreen(gx, minY);
    const [sx2, sy2] = toScreen(gx, maxY);
    ctx.beginPath(); ctx.moveTo(sx1, sy1); ctx.lineTo(sx2, sy2); ctx.stroke();
  }
  let startY = Math.floor(minY / gridSize) * gridSize;
  for (let gy = startY; gy <= maxY + 1e-9; gy += gridSize){
    const [sx1, sy1] = toScreen(minX, gy);
    const [sx2, sy2] = toScreen(maxX, gy);
    ctx.beginPath(); ctx.moveTo(sx1, sy1); ctx.lineTo(sx2, sy2); ctx.stroke();
  }
}

function drawWall(s, toScreen, scale, defaultWidth, docWallColor){
  const [sx1, sy1] = toScreen(s.x1, s.y1);
  const [sx2, sy2] = toScreen(s.x2, s.y2);
  const width = s.wallWidth !== undefined ? s.wallWidth : (s.width || defaultWidth);
  const color = s.color || docWallColor || WALL_COLOR;
  const dpr = window.devicePixelRatio || 1;
  const lw = Math.max(0.5 / dpr, width * scale);
  ctx.save();
  if (s.opacity !== undefined) ctx.globalAlpha = s.opacity;
  ctx.strokeStyle = color;
  ctx.lineWidth = lw;
  ctx.lineCap = 'square';
  ctx.beginPath();
  ctx.moveTo(sx1, sy1);
  ctx.lineTo(sx2, sy2);
  ctx.stroke();
  ctx.restore();
}

function drawDoor(s, toScreen, scale, wallWidth, docWallColor, featureThickness){
  const WALL_T  = wallWidth || 0.177;
  const DOOR_T  = WALL_T * 1.51;
  const INSET   = 0.3;
  const FEAT_T  = featureThickness || DEFAULT_FEATURE_THICKNESS;
  const color   = s.color || docWallColor || WALL_COLOR;

  const dx = s.x2 - s.x1, dy = s.y2 - s.y1;
  const len = Math.hypot(dx, dy);
  if (len < 1e-6) return;
  const ux = dx / len, uy = dy / len;
  const nx = -uy,  ny = ux;

  // Apply opacity if set
  const [sx1, sy1] = toScreen(s.x1, s.y1);
  const [sx2, sy2] = toScreen(s.x2, s.y2);
  ctx.save();
  if (s.opacity !== undefined) ctx.globalAlpha = s.opacity;
  ctx.strokeStyle = color;
  ctx.lineCap = 'square';
  ctx.lineWidth = Math.max(2, WALL_T * scale);
  ctx.beginPath();
  ctx.moveTo(sx1, sy1); ctx.lineTo(sx2, sy2);
  ctx.stroke();

  // ── 2. Door panel hollow rect ────────────────────────────────────
  // Panel runs from (inset along axis) to (len - inset along axis)
  // and extends DOOR_T/2 on each side of the wall centre line
  const half = DOOR_T / 2;

  // Four corners in world space
  const p = (t, side) => {
    const wx = s.x1 + ux * t + nx * side;
    const wy = s.y1 + uy * t + ny * side;
    return toScreen(wx, wy);
  };
  const corners = [
    p(INSET,       -half),
    p(len - INSET, -half),
    p(len - INSET,  half),
    p(INSET,        half),
  ];

  ctx.fillStyle = PAPER_COLOR;
  ctx.beginPath();
  ctx.moveTo(...corners[0]);
  corners.slice(1).forEach(c => ctx.lineTo(...c));
  ctx.closePath();
  ctx.fill();

  // Outline the panel using featureThickness
  ctx.lineWidth = Math.max(0.5, FEAT_T * scale);
  ctx.lineCap = 'square';
  ctx.strokeStyle = color;
  ctx.beginPath();
  ctx.moveTo(...corners[0]);
  corners.slice(1).forEach(c => ctx.lineTo(...c));
  ctx.closePath();
  ctx.stroke();

  // Padlock symbol for locked doors
  if (s.locked){
    const [ax1, ay1] = toScreen(s.x1, s.y1);
    const [ax2, ay2] = toScreen(s.x2, s.y2);
    const mx = (ax1 + ax2) / 2, my = (ay1 + ay2) / 2;
    const r = Math.max(4, Math.min(10, Math.hypot(ax2-ax1, ay2-ay1) * 0.22));
    const isVertical = Math.abs(s.y2 - s.y1) > Math.abs(s.x2 - s.x1) * 2;
    ctx.save();
    ctx.translate(mx, my);
    if (isVertical) ctx.rotate(-Math.PI / 2);
    ctx.strokeStyle = color;
    ctx.fillStyle = PAPER_COLOR;
    ctx.lineWidth = Math.max(1, FEAT_T * scale * 0.6);
    // shackle (arc on top)
    ctx.beginPath();
    ctx.arc(0, -r * 0.4, r * 0.55, Math.PI, 0);
    ctx.stroke();
    // body (small rect)
    ctx.beginPath();
    ctx.roundRect(-r * 0.7, -r * 0.3, r * 1.4, r * 1.1, 2);
    ctx.fill();
    ctx.stroke();
    // keyhole dot
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(0, r * 0.15, r * 0.22, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  ctx.restore();
}

function drawStairs(s, toScreen, scale, wallWidth, docWallColor){
  if (!s.corners || s.corners.length < 4) return;
  const color = s.color || docWallColor || WALL_COLOR;
  const outerLw = Math.max(1.5, (s.wallWidth || wallWidth) * scale);
  const treadLw = Math.max(0.5, Math.min(1.2, scale * 0.015)); // very thin, scale-relative

  const c = s.corners; // [0..3] in order given

  // Find the two edges: each edge connects two adjacent corners (0-1, 1-2, 2-3, 3-0)
  // The "low" edge is the one whose average Z is smallest, "high" is largest.
  const edges = [
    { a: c[0], b: c[1] },
    { a: c[1], b: c[2] },
    { a: c[2], b: c[3] },
    { a: c[3], b: c[0] },
  ].map(e => ({ ...e, avgZ: (e.a.z + e.b.z) / 2 }));

  // Sort edges by avgZ to find low and high
  const sorted = [...edges].sort((a,b) => a.avgZ - b.avgZ);
  const lowEdge  = sorted[0];
  const highEdge = sorted[sorted.length - 1];

  // Screen coords for low and high edge endpoints
  const [laX, laY] = toScreen(lowEdge.a.x,  lowEdge.a.y);
  const [lbX, lbY] = toScreen(lowEdge.b.x,  lowEdge.b.y);
  const [haX, haY] = toScreen(highEdge.a.x, highEdge.a.y);
  const [hbX, hbY] = toScreen(highEdge.b.x, highEdge.b.y);

  // Match endpoints: pair each low endpoint with the nearer high endpoint
  // so tread lines go straight across without crossing
  const d00 = Math.hypot(laX-haX, laY-haY) + Math.hypot(lbX-hbX, lbY-hbY);
  const d01 = Math.hypot(laX-hbX, laY-hbY) + Math.hypot(lbX-haX, lbY-haY);
  let slLx, slLy, slRx, slRy, shLx, shLy, shRx, shRy;
  if (d00 <= d01){
    [slLx,slLy] = [laX,laY]; [slRx,slRy] = [lbX,lbY];
    [shLx,shLy] = [haX,haY]; [shRx,shRy] = [hbX,hbY];
  } else {
    [slLx,slLy] = [laX,laY]; [slRx,slRy] = [lbX,lbY];
    [shLx,shLy] = [hbX,hbY]; [shRx,shRy] = [haX,haY];
  }

  // Gradient fill — from a tinted colour at the low end to near-white at the high end
  const midLowX = (slLx + slRx) / 2, midLowY = (slLy + slRy) / 2;
  const midHiX  = (shLx + shRx) / 2, midHiY  = (shLy + shRy) / 2;
  const grad = ctx.createLinearGradient(midLowX, midLowY, midHiX, midHiY);
  // Low end: a soft tint of the wall colour
  grad.addColorStop(0, 'rgba(168,200,220,0.55)');
  // High end: near white
  grad.addColorStop(1, 'rgba(255,255,255,0.92)');

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(slLx,slLy); ctx.lineTo(slRx,slRy);
  ctx.lineTo(shRx,shRy); ctx.lineTo(shLx,shLy);
  ctx.closePath();
  ctx.fillStyle = PAPER_COLOR;
  ctx.fill();
  ctx.fillStyle = grad;
  ctx.fill();

  // Tread count based on standard riser height (0.19m max per building code)
  const RISER_HEIGHT = 0.19;
  const zLow  = lowEdge.avgZ;
  const zHigh = highEdge.avgZ;
  const zDiff = Math.max(Math.abs(zHigh - zLow), 0.01);
  const nTreads = Math.max(2, Math.ceil(zDiff / RISER_HEIGHT));

  ctx.strokeStyle = color;
  ctx.lineWidth = treadLw;
  ctx.lineCap = 'butt';

  // Draw nTreads-1 interior lines (the low and high edges are the outer frame)
  for (let i = 1; i < nTreads; i++){
    const t = i / nTreads;
    const lx = slLx + (shLx - slLx) * t;
    const ly = slLy + (shLy - slLy) * t;
    const rx = slRx + (shRx - slRx) * t;
    const ry = slRy + (shRy - slRy) * t;
    ctx.beginPath();
    ctx.moveTo(lx, ly); ctx.lineTo(rx, ry);
    ctx.stroke();
  }

  // Direction arrow — small triangle at the low end, pointing toward high end
  const dx = midHiX - midLowX, dy = midHiY - midLowY;
  const dlen = Math.hypot(dx, dy) || 1;
  const ux = dx/dlen, uy = dy/dlen;
  const nx2 = -uy, ny2 = ux;
  const aLen = Math.min(dlen * 0.25, 14);
  const aW   = aLen * 0.45;
  const ax   = midLowX + ux * aLen * 0.25;
  const ay   = midLowY + uy * aLen * 0.25;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(ax + ux*aLen, ay + uy*aLen);
  ctx.lineTo(ax + nx2*aW,  ay + ny2*aW);
  ctx.lineTo(ax - nx2*aW,  ay - ny2*aW);
  ctx.closePath();
  ctx.fill();

  // Outer frame
  if (!s.nowall){
    ctx.lineWidth = outerLw;
    ctx.strokeStyle = color;
    ctx.lineCap = 'square';
    ctx.lineJoin = 'miter';
    ctx.beginPath();
    ctx.moveTo(slLx,slLy); ctx.lineTo(slRx,slRy);
    ctx.lineTo(shRx,shRy); ctx.lineTo(shLx,shLy);
    ctx.closePath();
    ctx.stroke();
  }

  ctx.restore();
}

function drawHatch(s, toScreen, scale, wallWidth, docWallColor){
  const color = s.color || docWallColor || WALL_COLOR;
  const lw = Math.max(0.6, Math.min(1.5, scale * 0.012));
  const frameLw = Math.max(0.5, (s.wallWidth !== undefined ? s.wallWidth : wallWidth) * scale); // thin lines
  const spacing = Math.max(0.01, s.spacing || 0.5);
  const angleDeg = s.angle || 45;
  const angleRad = angleDeg * Math.PI / 180;

  const [sx1, sy1] = toScreen(s.x1, s.y1);
  const [sx2, sy2] = toScreen(s.x2, s.y2);
  const left  = Math.min(sx1, sx2), right  = Math.max(sx1, sx2);
  const top   = Math.min(sy1, sy2), bottom = Math.max(sy1, sy2);
  const w = right - left, h = bottom - top;
  if (w < 1 || h < 1) return;

  const spacingPx = spacing * scale;

  ctx.save();
  // White base fill
  ctx.fillStyle = PAPER_COLOR;
  ctx.fillRect(left, top, w, h);

  // Clip to rect
  ctx.beginPath();
  ctx.rect(left, top, w, h);
  ctx.clip();

  ctx.strokeStyle = color;
  ctx.lineWidth = lw;
  ctx.lineCap = 'butt';

  // Draw lines across a region large enough to cover the rect at any angle
  const diag = Math.hypot(w, h);
  const cx = left + w / 2, cy = top + h / 2;
  const cos = Math.cos(angleRad), sin = Math.sin(angleRad);
  // Perpendicular unit to the line direction
  const px = -sin, py = cos;

  // Step through offsets along the perpendicular
  const nLines = Math.ceil(diag / spacingPx) + 2;
  for (let i = -nLines; i <= nLines; i++){
    const ox = cx + px * i * spacingPx;
    const oy = cy + py * i * spacingPx;
    // Line through (ox,oy) in direction (cos,sin), long enough to cross the rect
    ctx.beginPath();
    ctx.moveTo(ox - cos * diag, oy - sin * diag);
    ctx.lineTo(ox + cos * diag, oy + sin * diag);
    ctx.stroke();
  }

  // Outer frame
  ctx.restore();
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = frameLw;
  ctx.lineCap = 'square';
  ctx.strokeRect(left, top, w, h);
  ctx.restore();
}


function drawLabel(s, toScreen, scale, hoverWx, hoverWy, docWallColor){
  const baseColor = s.color || docWallColor || WALL_COLOR;
  const [sx1, sy1] = toScreen(s.x1, s.y1);
  const [sx2, sy2] = toScreen(s.x2, s.y2);
  const left = Math.min(sx1, sx2), right = Math.max(sx1, sx2);
  const top = Math.min(sy1, sy2), bottom = Math.max(sy1, sy2);
  const boxW = right - left, boxH = bottom - top;
  // Only skip if the box is genuinely degenerate in world space (not just small on screen)
  const worldW = Math.abs(s.x2 - s.x1), worldH = Math.abs(s.y2 - s.y1);
  if (worldW < 0.01 && worldH < 0.01) return;

  // check if mouse is inside the label box (in world coords)
  const minX = Math.min(s.x1, s.x2), maxX = Math.max(s.x1, s.x2);
  const minY = Math.min(s.y1, s.y2), maxY = Math.max(s.y1, s.y2);
  const hot = hoverWx !== null &&
    hoverWx >= minX && hoverWx <= maxX &&
    hoverWy >= minY && hoverWy <= maxY;

  const text = s.text.toUpperCase();
  const cx = (left + right) / 2 + (s.textOffsetX || 0) * scale;
  const cy = (top + bottom) / 2 - (s.textOffsetY || 0) * scale; // Y flipped

  // Auto-rotate text for vertical shapes (doors/walls) when no explicit rotation is set
  let textRotation = s.textRotation;
  if (textRotation === undefined){
    const worldW = Math.abs(s.x2 - s.x1);
    const worldH = Math.abs(s.y2 - s.y1);
    if (s.type === 'door' || s.type === 'wall'){
      if (worldH > worldW * 2) textRotation = Math.PI / 2;  // vertical → rotate 90°
    }
  }
  const worldBoxH = Math.abs(s.y2 - s.y1);
  const fontSize = worldBoxH * scale * (s.secondary ? 0.28 : 0.35);
  if (fontSize < 2) return;

  ctx.save();

  // highlight box outline on hover
  if (hot){
    ctx.strokeStyle = '#ff8080';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([4, 3]);
    ctx.strokeRect(left, top, boxW, boxH);
    ctx.setLineDash([]);
  }

  ctx.fillStyle = hot ? '#ff8080' : baseColor;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `${LABEL_WEIGHT} ${fontSize}px ${LABEL_FONT}`;
  if (textRotation){
    ctx.translate(cx, cy);
    ctx.rotate(-textRotation);
    ctx.fillText(text, 0, fontSize * 0.03);
  } else {
    ctx.fillText(text, cx, cy + fontSize * 0.03);
  }
  ctx.restore();
}

function drawIcon(s, toScreen, scale, docWallColor){
  const [sx, sy] = toScreen(s.x, s.y);
  const r = Math.max(5, Math.min(18, scale * 0.6)); // icon radius in px
  const color = s.color || docWallColor || WALL_COLOR;
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = Math.max(1, r * 0.12);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  switch(s.icon){
    case 'eye': {
      // Almond eye shape with pupil
      ctx.beginPath();
      ctx.moveTo(sx - r, sy);
      ctx.bezierCurveTo(sx - r * 0.5, sy - r * 0.6, sx + r * 0.5, sy - r * 0.6, sx + r, sy);
      ctx.bezierCurveTo(sx + r * 0.5, sy + r * 0.6, sx - r * 0.5, sy + r * 0.6, sx - r, sy);
      ctx.closePath();
      ctx.stroke();
      // Pupil
      ctx.beginPath();
      ctx.arc(sx, sy, r * 0.35, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'camera': {
      // Camera body
      const bw = r * 1.6, bh = r * 1.1;
      ctx.strokeRect(sx - bw/2, sy - bh/2, bw, bh);
      // Lens circle
      ctx.beginPath();
      ctx.arc(sx, sy, r * 0.38, 0, Math.PI * 2);
      ctx.stroke();
      // Viewfinder bump on top
      ctx.fillRect(sx - r * 0.3, sy - bh/2 - r * 0.28, r * 0.6, r * 0.28);
      break;
    }
    case 'restricted':
    case 'no-entry': {
      // Circle with horizontal bar (no-entry symbol)
      ctx.beginPath();
      ctx.arc(sx, sy, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.lineWidth = Math.max(2, r * 0.28);
      ctx.beginPath();
      ctx.moveTo(sx - r * 0.6, sy); ctx.lineTo(sx + r * 0.6, sy);
      ctx.stroke();
      break;
    }
    case 'star': {
      // 5-point star
      ctx.beginPath();
      for (let i = 0; i < 5; i++){
        const a = (i * 4 * Math.PI / 5) - Math.PI / 2;
        const b = a + 2 * Math.PI / 10;
        if (i === 0) ctx.moveTo(sx + r * Math.cos(a), sy + r * Math.sin(a));
        else ctx.lineTo(sx + r * Math.cos(a), sy + r * Math.sin(a));
        ctx.lineTo(sx + r * 0.4 * Math.cos(b), sy + r * 0.4 * Math.sin(b));
      }
      ctx.closePath();
      ctx.fill();
      break;
    }
    case 'warning': {
      // Triangle with exclamation
      ctx.beginPath();
      ctx.moveTo(sx, sy - r);
      ctx.lineTo(sx + r * 0.9, sy + r * 0.6);
      ctx.lineTo(sx - r * 0.9, sy + r * 0.6);
      ctx.closePath();
      ctx.stroke();
      ctx.fillRect(sx - r * 0.08, sy - r * 0.4, r * 0.16, r * 0.7);
      ctx.beginPath();
      ctx.arc(sx, sy + r * 0.45, r * 0.1, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
  }
  ctx.restore();
}


function drawAnchors(s, toScreen, hoverWx, hoverWy){
  const CROSS = 5;
  const CROSS_HOT = 8;
  const HOT_DIST = 18; // screen pixels
  const points = [];

  if (s.type === 'rect' || s.type === 'oval' || s.type === 'label'){
    // For rotated labels, show anchors at the rotated visual extents
    if (s.type === 'label' && s.textRotation){
      // Centre + rotated corner anchors
      const cx = (s.x1+s.x2)/2, cy = (s.y1+s.y2)/2;
      const hw = Math.abs(s.y2-s.y1)/2;  // rotated: height becomes width
      const hh = Math.abs(s.x2-s.x1)/2;  // rotated: width becomes height
      points.push([cx-hw, cy-hh],[cx+hw, cy-hh],[cx-hw, cy+hh],[cx+hw, cy+hh]);
      points.push([cx, cy]);
    } else {
      points.push([s.x1, s.y1], [s.x2, s.y1], [s.x1, s.y2], [s.x2, s.y2]);
      points.push([(s.x1+s.x2)/2, (s.y1+s.y2)/2]);
    }
  } else if (s.type === 'semicircle'){
    // corners of bounding box + center + midpoints of each edge
    const cx = (s.x1+s.x2)/2, cy = (s.y1+s.y2)/2;
    points.push([s.x1, s.y1], [s.x2, s.y1], [s.x1, s.y2], [s.x2, s.y2]);
    points.push([cx, cy]);
    points.push([cx, s.y1], [cx, s.y2], [s.x1, cy], [s.x2, cy]);
  } else if (s.type === 'polyroom'){
    s.loops.forEach(l => l.forEach(pt => points.push([pt.x, pt.y])));
  } else if (s.type === 'wall' || s.type === 'door'){
    points.push([s.x1, s.y1], [s.x2, s.y2]);
    points.push([(s.x1+s.x2)/2, (s.y1+s.y2)/2]);
  }

  ctx.save();
  ctx.lineWidth = 1.5;
  const hasHover = hoverWx !== null && viewport;
  const [hsx, hsy] = hasHover ? toScreen(hoverWx, hoverWy) : [0, 0];
  for (const [wx, wy] of points){
    const [sx, sy] = toScreen(wx, wy);
    const hot = hasHover && Math.hypot(sx - hsx, sy - hsy) < HOT_DIST;
    const size = hot ? CROSS_HOT : CROSS;
    ctx.strokeStyle = hot ? '#ff8080' : '#e05050';
    ctx.lineWidth = hot ? 2.5 : 1.5;
    ctx.beginPath();
    ctx.moveTo(sx - size, sy); ctx.lineTo(sx + size, sy);
    ctx.moveTo(sx, sy - size); ctx.lineTo(sx, sy + size);
    ctx.stroke();
  }
  ctx.restore();
}

function fmt(n){
  const r = Math.round(n * 100) / 100;
  return (Object.is(r,-0)?0:r).toString();
}
