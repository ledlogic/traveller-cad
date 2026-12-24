/* =====================
   Script Parser
   Starship CAD
   ===================== */

/* ============================= parser ============================= */
/* ============================= polyroom ============================= */
// Builds a filled polygon room from a list of interconnected wall shapes.
// Every wall endpoint must meet exactly one other wall endpoint, so the walls form
// one or more closed loops. Several loops are allowed: a loop inside another becomes a hole.
function buildPolyroom(walls){
  const r6 = v => Math.round(v * 1e6) / 1e6;
  const verts = new Map();
  const vert = (x, y) => {
    const k = r6(x) + ',' + r6(y);
    if (!verts.has(k)) verts.set(k, { x: r6(x), y: r6(y), edges: [] });
    return verts.get(k);
  };
  const edges = [];
  walls.forEach(w => {
    const a = vert(w.x1, w.y1), b = vert(w.x2, w.y2);
    if (a === b) return;                       // zero-length wall, ignore
    const e = { a, b, used: false };
    edges.push(e); a.edges.push(e); b.edges.push(e);
  });
  if (edges.length < 3) throw new Error('polyroom needs at least 3 walls');
  for (const v of verts.values()){
    if (v.edges.length !== 2)
      throw new Error(`polyroom walls do not form a closed loop: the point (${v.x}, ${v.y}) joins ${v.edges.length} wall(s), expected exactly 2`);
  }
  const loops = [];
  for (const start of edges){
    if (start.used) continue;
    const pts = [];
    let e = start, cur = start.a;
    for (;;){
      e.used = true;
      pts.push({ x: cur.x, y: cur.y });
      const nxt = (e.a === cur) ? e.b : e.a;
      const ne = nxt.edges.find(x => x !== e);
      cur = nxt;
      if (ne === start || ne.used) break;
      e = ne;
    }
    if (pts.length < 3) throw new Error('polyroom has a loop with fewer than 3 points');
    loops.push(pts);
  }
  const xs = [], ys = [];
  loops.forEach(l => l.forEach(p => { xs.push(p.x); ys.push(p.y); }));
  return { type: 'polyroom', loops, nowall: true, walls,
           x1: Math.min(...xs), y1: Math.min(...ys), x2: Math.max(...xs), y2: Math.max(...ys) };
}

// ^ commands that take an argument. The colon after the name is optional:
// "^text Bridge" and "^text: Bridge" mean the same thing.
const CARET_ARG_COMMANDS = ['text','text2','textcolor','textoffset','rotate-text','opacity','elev',
                            'wallwidth','wallcolor','bg','img','translate','rotate','icon'];

function parseNumbers(str, count){
  const parts = str.split(/[\s,]+/).filter(Boolean);
  if (parts.length < count) throw new Error(`expected ${count} numbers, got ${parts.length}`);
  return parts.slice(0, count).map(p => {
    const v = parseFloat(p);
    if (Number.isNaN(v)) throw new Error(`"${p}" is not a number`);
    return v;
  });
}

function parseScript(text){
  const doc = { title:'', units:'', world:null, gridSize:DEFAULT_GRID, wallWidth:DEFAULT_WALL_WIDTH, featureThickness:DEFAULT_FEATURE_THICKNESS, componentThickness:DEFAULT_COMPONENT_THICKNESS, wallColor:DEFAULT_WALL_COLOR, shapes:[], components:{}, placements:[] };
  const errors = [];
  const lines = text.split('\n');

  // ── first pass: extract component blocks ──────────────────────────
  // component blocks are:
  //   @component name
  //   ... shape commands in local coords ...
  //   @end
  const scriptLines = [];
  let inComponent = null, componentLines = [];
  for (const raw of lines){
    const trimmed = raw.trim();
    if (trimmed.toLowerCase().startsWith('@component')){
      const name = trimmed.split(/\s+/).slice(1).join('_').toLowerCase();
      inComponent = name;
      componentLines = [];
    } else if (trimmed.toLowerCase() === '@end' && inComponent){
      doc.components[inComponent] = componentLines.join('\n');
      inComponent = null;
      componentLines = [];
    } else if (inComponent){
      componentLines.push(raw);
    } else {
      scriptLines.push(raw);
    }
  }

  // ── parse component shape lists (using a lightweight sub-parser) ──
  function parseComponentShapes(text){
    const shapes = [];
    for (const raw of text.split('\n')){
      const line = raw.trim();
      if (!line || line.startsWith('#') || line.startsWith('//')) continue;
      const m = line.match(/^([A-Za-z_]+)\s*:?\s*(.*)$/);
      if (!m) continue;
      const key = m[1].toLowerCase(), rest = m[2].trim();
      try {
        if (key === 'rect'){
          const n = parseNumbers(rest, 4);
          const nowall = /\bnowall\b/i.test(rest);
          const cm = rest.match(/#([0-9a-fA-F]{3,6})\b/);
          shapes.push({ type:'rect', x1:n[0],y1:n[1],x2:n[2],y2:n[3], nowall, color: cm?parseHex(cm[1]):null });
        } else if (key === 'wall'){
          const n = parseNumbers(rest, 4);
          const cm = rest.match(/#([0-9a-fA-F]{3,6})\b/);
          shapes.push({ type:'wall', x1:n[0],y1:n[1],x2:n[2],y2:n[3], color: cm?parseHex(cm[1]):null });
        } else if (key === 'line'){
          const n = parseNumbers(rest, 4);
          const cm = rest.match(/#([0-9a-fA-F]{3,6})\b/);
          shapes.push({ type:'line', x1:n[0],y1:n[1],x2:n[2],y2:n[3], color: cm?parseHex(cm[1]):null });
        } else if (key === 'oval'){
          const n = parseNumbers(rest, 4);
          const nowall = /\bnowall\b/i.test(rest);
          const cm = rest.match(/#([0-9a-fA-F]{3,6})\b/);
          shapes.push({ type:'oval', x1:n[0],y1:n[1],x2:n[2],y2:n[3], nowall, color: cm?parseHex(cm[1]):null });
        } else if (key === 'arc'){
          const toks = rest.split(/[\s,]+/).filter(Boolean);
          const nums = [];
          for (const t of toks){ const v = parseFloat(t); if (!Number.isNaN(v) && /^[-+.\d]/.test(t)) nums.push(v); else break; }
          let cx, cy, rx, ry, start, end;
          if (nums.length >= 6){ [cx, cy, rx, ry, start, end] = nums; }
          else if (nums.length >= 5){ cx = nums[0]; cy = nums[1]; rx = ry = nums[2]; start = nums[3]; end = nums[4]; }
          else continue;
          const mode = /\bpie\b/i.test(rest) ? 'pie' : /\bchord\b/i.test(rest) ? 'chord' : 'open';
          const nowall = /\bnowall\b/i.test(rest);
          const cm = rest.match(/#([0-9a-fA-F]{3,6})\b/);
          shapes.push({ type:'arc', cx, cy, rx:Math.abs(rx), ry:Math.abs(ry), start, end, mode, nowall, color: cm?parseHex(cm[1]):null });
        } else if (key === 'label' || key === 'text'){
          const lm = rest.match(/^\s*(-?\d+(?:\.\d+)?)[\s,]+(-?\d+(?:\.\d+)?)[\s,]+(-?\d+(?:\.\d+)?)[\s,]+(-?\d+(?:\.\d+)?)\s*,?\s*(.*)$/);
          if (lm) shapes.push({ type:'label', x1:parseFloat(lm[1]),y1:parseFloat(lm[2]),x2:parseFloat(lm[3]),y2:parseFloat(lm[4]), text:lm[5].trim() });
        }
      } catch(e){ /* skip bad lines in components */ }
    }
    return shapes;
  }

  // Pre-parse all user-defined components
  const parsedComponents = {};
  for (const [name, src] of Object.entries(doc.components)){
    parsedComponents[name] = parseComponentShapes(src);
  }
  // Merge built-in components
  for (const [name, shapes] of Object.entries(BUILTIN_COMPONENTS)){
    if (!parsedComponents[name]) parsedComponents[name] = shapes;
  }
  doc.parsedComponents = parsedComponents;

  // ── second pass: parse main script ───────────────────────────────
  let polyOpen = null;   // open polyroom block: { lineNum, walls }
  scriptLines.forEach((raw, idx) => {
    const lineNum = idx + 1;
    const line = raw.trim();
    if (!line) return;
    if (line.startsWith('#') || line.startsWith('//')) return;

    // ^ command — auto-label, background colour, or background image on the previous shape
    if (line.startsWith('^')){
      let rest = line.slice(1).trim();
      if (!rest){ errors.push({lineNum, msg:'^ needs text, #hex, img:, ^translate:, or ^rotate:'}); return; }
      // the colon after a ^ command name is optional: "^text Bridge" == "^text: Bridge"
      const caret = rest.match(/^([A-Za-z][A-Za-z0-9-]*)\s*:?\s*(.*)$/);
      if (caret && CARET_ARG_COMMANDS.includes(caret[1].toLowerCase())){
        rest = caret[1].toLowerCase() + ':' + (caret[2] ? ' ' + caret[2] : '');
      }

      // find last non-label shape so chained ^ commands all target the same rect/oval/etc
      const prev = [...doc.shapes].reverse().find(s =>
        ['rect','oval','semicircle','wall','door','image','hatch','stairs','polyroom'].includes(s.type));
      if (!prev){ errors.push({lineNum, msg:'^ has no preceding shape'}); return; }
      // a polyroom passes colour, opacity, wall width and staff visibility on to its walls too
      const targets = prev.type === 'polyroom' ? [prev, ...prev.walls] : [prev];

      // ^nowall / ^noleft / ^noright / ^notop / ^nobottom — suppress outline sides
      const restLc = rest.toLowerCase();
      if (restLc === 'nowall'){   prev.nowall   = true; return; }
      if (restLc === 'noleft'){   prev.noleft   = true; return; }
      if (restLc === 'noright'){  prev.noright  = true; return; }
      if (restLc === 'notop'){    prev.notop    = true; return; }
      if (restLc === 'nobottom'){ prev.nobottom = true; return; }

      // ^locked — marks the previous door as locked; draws a padlock symbol
      if (rest.toLowerCase() === 'locked' || rest.toLowerCase().startsWith('locked')){
        if (prev.type !== 'door') errors.push({lineNum, msg:'^locked only applies to door shapes'});
        else prev.locked = true;
        return;
      }

      // ^wallcolor: #hex — override outline/wall colour for the previous shape only
      if (rest.toLowerCase().startsWith('wallcolor:')){
        try {
          const hex = rest.slice(10).trim().replace(/^#/,'');
          const wc = parseHex(hex);
          targets.forEach(t => { t.color = wc; });
        } catch(e){ errors.push({lineNum, msg: e.message}); }
        return;
      }

      // ^bg: #hex — background colour
      if (rest.toLowerCase().startsWith('bg:')){
        try { prev.bgColor = parseHex(rest.slice(3).trim().replace(/^#/,'')); }
        catch(e) { errors.push({lineNum, msg: e.message}); }
        return;
      }

      // legacy ^#hex — still accepted for backwards compat
      if (/^#[0-9a-fA-F]{3,6}$/.test(rest)){
        try { prev.bgColor = parseHex(rest.slice(1)); } catch(e) { errors.push({lineNum, msg: e.message}); }
        return;
      }

      // ^textcolor: #hex — sets text colour on the most recent label
      if (rest.toLowerCase().startsWith('textcolor:')){
        try {
          const color = parseHex(rest.slice(10).trim().replace(/^#/,''));
          const prevLabel = [...doc.shapes].reverse().find(s => s.type === 'label');
          if (!prevLabel) throw new Error('no preceding label');
          prevLabel.color = color;
        } catch(e){ errors.push({lineNum, msg: e.message}); }
        return;
      }

      // ^img: url — background image
      if (rest.toLowerCase().startsWith('img:')){
        prev.bgImage = rest.slice(4).trim();
        return;
      }

      // ^translate: dx, dy — shift in world coordinates
      if (rest.toLowerCase().startsWith('translate:')){
        try {
          const n = parseNumbers(rest.slice(10).trim(), 2);
          prev.x1 += n[0]; prev.x2 += n[0];
          prev.y1 += n[1]; prev.y2 += n[1];
        } catch(e){ errors.push({lineNum, msg: e.message}); }
        return;
      }

      // ^opacity: 0..1 — fill opacity for the previous shape (0=transparent, 1=opaque)
      if (rest.toLowerCase().startsWith('opacity:')){
        try {
          const v = parseFloat(rest.slice(8).trim());
          if (Number.isNaN(v)) throw new Error('opacity must be a number 0..1');
          targets.forEach(t => { t.opacity = Math.max(0, Math.min(1, v)); });
        } catch(e){ errors.push({lineNum, msg: e.message}); }
        return;
      }

      // ^elev: meters — set elevation on previous shape; affects fill lightness
      if (rest.toLowerCase().startsWith('elev:')){
        try {
          const v = parseFloat(rest.slice(5).trim());
          if (Number.isNaN(v)) throw new Error('elevation must be a number');
          prev.elev = v;
        } catch(e){ errors.push({lineNum, msg: e.message}); }
        return;
      }

      // ^wallwidth: value — override wall thickness for the previous shape
      if (rest.toLowerCase().startsWith('wallwidth:')){
        try {
          const v = parseFloat(rest.slice(10).trim());
          if (Number.isNaN(v) || v <= 0) throw new Error('wallwidth must be a positive number');
          targets.forEach(t => { t.wallWidth = v; });
        } catch(e){ errors.push({lineNum, msg: e.message}); }
        return;
      }

      // ^textoffset: dx, dy — shift the label centre before rotation (world units)
      if (rest.toLowerCase().startsWith('textoffset:')){
        try {
          const n = parseNumbers(rest.slice(11).trim(), 2);
          const prevLabel = [...doc.shapes].reverse().find(s => s.type === 'label');
          if (!prevLabel) throw new Error('no preceding label');
          prevLabel.textOffsetX = (prevLabel.textOffsetX || 0) + n[0];
          prevLabel.textOffsetY = (prevLabel.textOffsetY || 0) + n[1];
        } catch(e){ errors.push({lineNum, msg: e.message}); }
        return;
      }

      // ^rotate-text: angleDeg — rotates just the label text, not the shape
      if (rest.toLowerCase().startsWith('rotate-text:')){
        try {
          const deg = parseFloat(rest.slice(12).trim());
          if (Number.isNaN(deg)) throw new Error('invalid angle');
          // find the most recent label shape
          const prevLabel = [...doc.shapes].reverse().find(s => s.type === 'label');
          if (!prevLabel) throw new Error('no preceding label to rotate');
          prevLabel.textRotation = deg * Math.PI / 180;
        } catch(e){ errors.push({lineNum, msg: e.message}); }
        return;
      }

      // ^rotate: angleDeg [, cx, cy]
      if (rest.toLowerCase().startsWith('rotate:')){
        try {
          const parts = rest.slice(7).trim().split(/[\s,]+/).filter(Boolean);
          if (!parts.length) throw new Error('expected: angleDeg [, cx, cy]');
          const angleDeg = parseFloat(parts[0]);
          if (Number.isNaN(angleDeg)) throw new Error('invalid angle');
          const angle = angleDeg * Math.PI / 180;
          const cos = Math.cos(angle), sin = Math.sin(angle);
          const pcx = parts.length >= 3 ? parseFloat(parts[1]) : (prev.x1 + prev.x2) / 2;
          const pcy = parts.length >= 3 ? parseFloat(parts[2]) : (prev.y1 + prev.y2) / 2;
          const rotPt = (x, y) => [pcx+(x-pcx)*cos-(y-pcy)*sin, pcy+(x-pcx)*sin+(y-pcy)*cos];
          const corners = [rotPt(prev.x1,prev.y1),rotPt(prev.x2,prev.y1),rotPt(prev.x1,prev.y2),rotPt(prev.x2,prev.y2)];
          prev.x1 = Math.min(...corners.map(p=>p[0])); prev.x2 = Math.max(...corners.map(p=>p[0]));
          prev.y1 = Math.min(...corners.map(p=>p[1])); prev.y2 = Math.max(...corners.map(p=>p[1]));
        } catch(e){ errors.push({lineNum, msg: e.message}); }
        return;
      }

      // ^text: text — auto-label centred on previous shape
      if (rest.toLowerCase().startsWith('text:')){
        const text = rest.slice(5).trim();
        const cx = (prev.x1 + prev.x2) / 2;
        const cy = (prev.y1 + prev.y2) / 2;
        const xSpan = Math.abs(prev.x2 - prev.x1);
        const ySpan = Math.abs(prev.y2 - prev.y1);
        const hw = Math.max(xSpan, ySpan) / 2;
        doc.shapes.push({
          type:'label',
          x1: cx - hw, y1: cy - 1, x2: cx + hw, y2: cy + 1,
          text, lineNum, staffOnly: prev.staffOnly || false
        });
        return;
      }

      // ^text2: text — smaller secondary label, placed below ^text:
      if (rest.toLowerCase().startsWith('text2:')){
        const text = rest.slice(6).trim();
        const cx = (prev.x1 + prev.x2) / 2;
        const cy = (prev.y1 + prev.y2) / 2;
        const xSpan = Math.abs(prev.x2 - prev.x1);
        const ySpan = Math.abs(prev.y2 - prev.y1);
        const hw = Math.max(xSpan, ySpan) / 2;
        // Inherit textRotation from the most recent primary label on this shape
        const prevLabel = [...doc.shapes].reverse().find(s => s.type === 'label' && !s.secondary);
        const textRotation = prevLabel ? prevLabel.textRotation : undefined;
        // Place below centre — 1m tall box (half the size of ^text:)
        doc.shapes.push({
          type:'label',
          x1: cx - hw, y1: cy - 2.2, x2: cx + hw, y2: cy - 1.2,
          text, lineNum, secondary: true, textRotation, staffOnly: prev.staffOnly || false
        });
        return;
      }

      // ^icon: name — draw a small icon centred on the previous shape
      if (rest.toLowerCase().startsWith('icon:')){
        const iconName = rest.slice(5).trim().toLowerCase();
        const cx = (prev.x1 + prev.x2) / 2;
        const cy = (prev.y1 + prev.y2) / 2;
        // eye icon marks this shape and its parent as staff-only
        if (iconName === 'eye') targets.forEach(t => { t.staffOnly = true; });
        // Don't draw eye icon on doors — visibility is handled by staffOnly flag alone
        if (iconName === 'eye' && prev.type === 'door') return;
        doc.shapes.push({ type:'icon', x: cx, y: cy, icon: iconName, lineNum,
          staffOnly: iconName === 'eye' || prev.staffOnly || false });
        return;
      }

      // Unknown ^ command
      errors.push({lineNum, msg:`unknown ^ command "${rest.split(':')[0]}"`});
      return;
    }

    const m = line.match(/^([A-Za-z_]+)\s*:?\s*(.*)$/);
    if (!m){ errors.push({lineNum, msg:`could not parse "${raw.trim()}"`}); return; }
    const key = m[1].toLowerCase();
    const rest = m[2].trim();

    try{
      switch(key){
        case 'title':
          doc.title = rest;
          break;
        case 'units':
          doc.units = rest;
          break;
        case 'world': {
          const n = parseNumbers(rest, 4);
          doc.world = { x1:Math.min(n[0],n[2]), y1:Math.min(n[1],n[3]), x2:Math.max(n[0],n[2]), y2:Math.max(n[1],n[3]) };
          break;
        }
        case 'grid': {
          const v = parseFloat(rest);
          if (Number.isNaN(v) || v <= 0) throw new Error(`grid spacing must be a positive number`);
          doc.gridSize = v;
          break;
        }
        case 'wallwidth': {
          const v = parseFloat(rest);
          if (Number.isNaN(v) || v <= 0) throw new Error(`wallwidth must be a positive number`);
          doc.wallWidth = v;
          break;
        }
        case 'wallcolor':
        case 'wallcolour': {
          doc.wallColor = parseHex(rest);
          break;
        }
        case 'featurethickness': {
          const v = parseFloat(rest);
          if (Number.isNaN(v) || v <= 0) throw new Error(`featurethickness must be a positive number`);
          doc.featureThickness = v;
          break;
        }
        case 'componentthickness': {
          const v = parseFloat(rest);
          if (Number.isNaN(v) || v <= 0) throw new Error(`componentthickness must be a positive number`);
          doc.componentThickness = v;
          break;
        }
        case 'rect': {
          const n = parseNumbers(rest, 4);
          const nowall   = /\bnowall\b/i.test(rest);
          const noleft   = /\bnoleft\b/i.test(rest);
          const noright  = /\bnoright\b/i.test(rest);
          const notop    = /\bnotop\b/i.test(rest);
          const nobottom = /\bnobottom\b/i.test(rest);
          const cm = rest.match(/#([0-9a-fA-F]{3,6})\b/);
          const color = cm ? parseHex(cm[1]) : null;
          doc.shapes.push({ type:'rect', x1:n[0], y1:n[1], x2:n[2], y2:n[3],
            nowall, noleft, noright, notop, nobottom, color, lineNum });
          break;
        }
        case 'oval': {
          const n = parseNumbers(rest, 4);
          const nowall = /\bnowall\b/i.test(rest);
          const cm = rest.match(/#([0-9a-fA-F]{3,6})\b/);
          const color = cm ? parseHex(cm[1]) : null;
          doc.shapes.push({ type:'oval', x1:n[0], y1:n[1], x2:n[2], y2:n[3], nowall, color, lineNum });
          break;
        }
        case 'semicircle':
        case 'semi': {
          const n = parseNumbers(rest, 4);
          const parts = rest.split(/[\s,]+/).filter(Boolean);
          const dir = (parts[4] || 'right').toLowerCase();
          if (!['left','right','top','bottom'].includes(dir))
            throw new Error(`direction must be left, right, top, or bottom`);
          const nowall    = /\bnowall\b/i.test(rest);
          const noleft    = nowall || /\bnoleftwall\b/i.test(rest);
          const noright   = nowall || /\bnorightwall\b/i.test(rest);
          const notop     = nowall || /\bnotopwall\b/i.test(rest);
          const nobottom  = nowall || /\bnobottomwall\b/i.test(rest);
          const noflatwall = /\bnoflatwall\b/i.test(rest);
          const cm = rest.match(/#([0-9a-fA-F]{3,6})\b/);
          const color = cm ? parseHex(cm[1]) : null;
          doc.shapes.push({ type:'semicircle', x1:n[0], y1:n[1], x2:n[2], y2:n[3], dir,
            nowall, noleft, noright, notop, nobottom, noflatwall, color, lineNum });
          break;
        }
        case 'arc': {
          // arc cx, cy, r, startDeg, endDeg [, #hex]            (circular)
          // arc cx, cy, rx, ry, startDeg, endDeg [, #hex]       (elliptical, 6 numbers)
          // flags: pie (fill wedge to centre), chord (fill chord), nowall (no outline)
          // angles are degrees, CCW, 0 = +X (east), 90 = +Y (north)
          const toks = rest.split(/[\s,]+/).filter(Boolean);
          const nums = [];
          for (const t of toks){ const v = parseFloat(t); if (!Number.isNaN(v) && /^[-+.\d]/.test(t)) nums.push(v); else break; }
          let cx, cy, rx, ry, start, end;
          if (nums.length >= 6){ [cx, cy, rx, ry, start, end] = nums; }
          else if (nums.length >= 5){ cx = nums[0]; cy = nums[1]; rx = ry = nums[2]; start = nums[3]; end = nums[4]; }
          else throw new Error('arc: expected cx, cy, r, startDeg, endDeg');
          const mode = /\bpie\b/i.test(rest) ? 'pie' : /\bchord\b/i.test(rest) ? 'chord' : 'open';
          const nowall = /\bnowall\b/i.test(rest);
          const cm = rest.match(/#([0-9a-fA-F]{3,6})\b/);
          const color = cm ? parseHex(cm[1]) : null;
          doc.shapes.push({ type:'arc', cx, cy, rx:Math.abs(rx), ry:Math.abs(ry), start, end, mode,
            nowall, color, lineNum,
            x1:cx-Math.abs(rx), y1:cy-Math.abs(ry), x2:cx+Math.abs(rx), y2:cy+Math.abs(ry) });
          break;
        }
        case 'wall': {
          const n = parseNumbers(rest, 4);
          const parts = rest.split(/[\s,]+/).filter(Boolean);
          let width = null;
          if (parts.length >= 5){
            const w = parseFloat(parts[4]);
            if (!Number.isNaN(w) && w > 0) width = w;
          }
          const cm = rest.match(/#([0-9a-fA-F]{3,6})\b/);
          const color = cm ? parseHex(cm[1]) : null;
          const wallShape = { type:'wall', x1:n[0], y1:n[1], x2:n[2], y2:n[3], width, color, lineNum };
          doc.shapes.push(wallShape);
          if (polyOpen) polyOpen.walls.push(wallShape);
          break;
        }
        case 'door': {
          const n = parseNumbers(rest, 4);
          const cm = rest.match(/#([0-9a-fA-F]{3,6})\b/);
          const color = cm ? parseHex(cm[1]) : null;
          doc.shapes.push({ type:'door', x1:n[0], y1:n[1], x2:n[2], y2:n[3], color, lineNum });
          break;
        }
        case 'polyroom': {
          // polyroom ... endpolyroom: the wall: lines between them are interconnected walls that
          // enclose a room; the enclosed area is filled and gridded like a rect.
          if (polyOpen) throw new Error(`polyroom already open (started on line ${polyOpen.lineNum}); close it with endpolyroom`);
          polyOpen = { lineNum, walls: [] };
          break;
        }
        case 'endpolyroom': {
          if (!polyOpen) throw new Error('endpolyroom without a matching polyroom');
          const open = polyOpen; polyOpen = null;
          const room = buildPolyroom(open.walls);
          room.lineNum = open.lineNum;
          doc.shapes.push(room);
          break;
        }
        case 'hatch': {
          // hatch: x1, y1, x2, y2, angle, spacing [, #hex]
          const n = parseNumbers(rest, 6);
          const cm = rest.match(/#([0-9a-fA-F]{3,6})\b/);
          const color = cm ? parseHex(cm[1]) : null;
          doc.shapes.push({
            type:'hatch', x1:n[0], y1:n[1], x2:n[2], y2:n[3],
            angle:n[4], spacing:n[5], color, lineNum
          });
          break;
        }
        case 'stairs':
        case 'stair': {
          // stairs: x1,y1,z1, x2,y2,z2, x3,y3,z3, x4,y4,z4 [, treadDepth]
          const parts = rest.split(/[\s,]+/).filter(Boolean).map(parseFloat);
          if (parts.length < 12) throw new Error(`stairs: expected x1,y1,z1, x2,y2,z2, x3,y3,z3, x4,y4,z4`);
          const corners = [
            { x: parts[0],  y: parts[1],  z: parts[2]  },
            { x: parts[3],  y: parts[4],  z: parts[5]  },
            { x: parts[6],  y: parts[7],  z: parts[8]  },
            { x: parts[9],  y: parts[10], z: parts[11] },
          ];
          const treadDepth = parts[12] || 0.3;
          const nowall = /\bnowall\b/i.test(rest);
          const cm = rest.match(/#([0-9a-fA-F]{3,6})\b/);
          const color = cm ? parseHex(cm[1]) : null;
          doc.shapes.push({ type:'stairs', corners, treadDepth, nowall, color, lineNum,
            // bbox for anchor/info purposes
            x1: Math.min(...corners.map(c=>c.x)), y1: Math.min(...corners.map(c=>c.y)),
            x2: Math.max(...corners.map(c=>c.x)), y2: Math.max(...corners.map(c=>c.y)) });
          break;
        }
        case 'place': {
          // place: componentName, x, y [, scale [, angleDeg]]
          // x,y = world position of component origin
          // scale = uniform scale factor (default 1)
          // angleDeg = rotation CCW from +X axis (default 0)
          const parts = rest.split(/[\s,]+/).filter(Boolean);
          if (parts.length < 3) throw new Error(`expected: componentName, x, y [, scale [, angle]]`);
          const name  = parts[0].toLowerCase();
          const px    = parseFloat(parts[1]);
          const py    = parseFloat(parts[2]);
          const sc    = parts.length >= 4 ? parseFloat(parts[3]) : 1.0;
          const angle = parts.length >= 5 ? parseFloat(parts[4]) * Math.PI / 180 : 0;
          if (Number.isNaN(px)||Number.isNaN(py)) throw new Error(`invalid position`);
          doc.placements.push({ name, x:px, y:py, scale:sc, angle, lineNum });
          break;
        }
        case 'label':
        case 'text': {
          const m2 = rest.match(/^\s*(-?\d+(?:\.\d+)?)[\s,]+(-?\d+(?:\.\d+)?)[\s,]+(-?\d+(?:\.\d+)?)[\s,]+(-?\d+(?:\.\d+)?)\s*,?\s*(.*)$/);
          if (!m2) throw new Error(`expected: x1, y1, x2, y2, text`);
          const text = m2[5].trim();
          if (!text) throw new Error(`label text is empty`);
          doc.shapes.push({
            type:'label',
            x1:parseFloat(m2[1]), y1:parseFloat(m2[2]), x2:parseFloat(m2[3]), y2:parseFloat(m2[4]),
            text, lineNum
          });
          break;
        }
        case 'image':
        case 'img': {
          // image: x1, y1, x2, y2, url-or-filename
          const m2 = rest.match(/^\s*(-?\d+(?:\.\d+)?)[\s,]+(-?\d+(?:\.\d+)?)[\s,]+(-?\d+(?:\.\d+)?)[\s,]+(-?\d+(?:\.\d+)?)\s*,?\s*(.*)$/);
          if (!m2) throw new Error(`expected: x1, y1, x2, y2, url`);
          const src = m2[5].trim();
          if (!src) throw new Error(`image url/filename is empty`);
          doc.shapes.push({
            type:'image',
            x1:parseFloat(m2[1]), y1:parseFloat(m2[2]), x2:parseFloat(m2[3]), y2:parseFloat(m2[4]),
            src, img:null, lineNum
          });
          break;
        }
        default:
          errors.push({lineNum, msg:`unknown command "${key}"`});
      }
    }catch(e){
      errors.push({lineNum, msg:e.message});
    }
  });
  if (polyOpen) errors.push({lineNum: polyOpen.lineNum, msg:'polyroom is never closed: add endpolyroom'});

  return { doc, errors };
}
