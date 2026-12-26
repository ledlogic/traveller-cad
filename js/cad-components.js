/* =====================
   Components
   Starship CAD
   ===================== */

/* ============================= built-in components ============================= */
// All coordinates in LOCAL space: origin at component centre, units = meters.
// chair_rect: ~0.5m wide, ~0.5m deep. Seat + back + two armrests.
// Facing "up" (+Y) at angle=0.
const BUILTIN_COMPONENTS = {
  chair_rect: [
    // seat — full square
    { type:'rect', x1:-0.22, y1:-0.22, x2:0.22, y2:0.18, nowall:false },
    // back rest — thin rect at top
    { type:'rect', x1:-0.22, y1: 0.18, x2:0.22, y2:0.27, nowall:false },
    // left arm
    { type:'rect', x1:-0.27, y1:-0.15, x2:-0.22, y2:0.18, nowall:false },
    // right arm
    { type:'rect', x1: 0.22, y1:-0.15, x2:0.27, y2:0.18, nowall:false },
  ],

  // bed: 0.9m wide x 2.0m long. Origin at centre. Head faces +Y at angle=0.
  // Matches Traveller geomorph style: frame, sleeping field, mid rail, foot section, pillow oval.
  bed: [
    // outer frame
    { type:'rect', x1:-0.45, y1:-1.00, x2:0.45, y2:1.00, nowall:false },
    // sleeping field (head side — top 60%)
    { type:'rect', x1:-0.38, y1:-0.00, x2:0.38, y2:0.88, nowall:true },
    // mid rail — component detail line across the centre
    { type:'line', x1:-0.45, y1:0.00, x2:0.45, y2:0.00 },
    // foot section (bottom 35%)
    { type:'rect', x1:-0.38, y1:-0.90, x2:0.38, y2:0.00, nowall:true },
    // pillow / headboard oval in foot section
    { type:'oval', x1:-0.22, y1:-0.72, x2:0.22, y2:-0.38, nowall:false },
  ],

  // Desk + chair
  desk: [
    { type:'rect', x1:-0.6, y1:0.1, x2:0.6, y2:0.42, nowall:false },
    { type:'line', x1:-0.6, y1:0.26, x2:0.6, y2:0.26 },
    { type:'oval', x1:-0.2, y1:-0.34, x2:0.2, y2:0.04, nowall:false },
  ],

  // L-shaped corner workstation + chair
  desk_l: [
    { type:'rect', x1:-0.55, y1:0.15, x2:0.6, y2:0.45, nowall:false },
    { type:'rect', x1:-0.55, y1:-0.45, x2:-0.25, y2:0.15, nowall:false },
    { type:'oval', x1:-0.18, y1:-0.3, x2:0.18, y2:0.06, nowall:false },
  ],

  // Stacked bunk beds w/ ladder
  bunk_beds: [
    { type:'rect', x1:-0.45, y1:-1, x2:0.45, y2:1, nowall:false },
    { type:'rect', x1:-0.33, y1:-0.88, x2:0.33, y2:0.88, nowall:true },
    { type:'line', x1:-0.45, y1:0.55, x2:0.45, y2:0.55 },
    { type:'oval', x1:-0.22, y1:0.6, x2:0.22, y2:0.9, nowall:false },
    { type:'line', x1:0.3, y1:-0.95, x2:0.45, y2:-0.95 },
    { type:'line', x1:0.3, y1:-0.7, x2:0.45, y2:-0.7 },
  ],

  // Couch (3-seat) w/ arms
  couch: [
    { type:'rect', x1:-0.9, y1:0.18, x2:0.9, y2:0.38, nowall:false },
    { type:'rect', x1:-0.9, y1:-0.35, x2:-0.74, y2:0.18, nowall:false },
    { type:'rect', x1:0.74, y1:-0.35, x2:0.9, y2:0.18, nowall:false },
    { type:'rect', x1:-0.74, y1:-0.35, x2:0.74, y2:0.18, nowall:true },
    { type:'line', x1:-0.25, y1:-0.35, x2:-0.25, y2:0.18 },
    { type:'line', x1:0.25, y1:-0.35, x2:0.25, y2:0.18 },
  ],

  // Round-seat chair
  chair_round: [
    { type:'oval', x1:-0.24, y1:-0.24, x2:0.24, y2:0.2, nowall:false },
    { type:'rect', x1:-0.24, y1:0.12, x2:0.24, y2:0.26, nowall:false },
  ],

  // Locker (single)
  locker: [
    { type:'rect', x1:-0.25, y1:-0.25, x2:0.25, y2:0.25, nowall:false },
    { type:'line', x1:-0.1, y1:-0.25, x2:0.1, y2:-0.25 },
  ],

  // Weapons locker (double door)
  weapons_locker: [
    { type:'rect', x1:-0.25, y1:-0.3, x2:0.25, y2:0.3, nowall:false },
    { type:'line', x1:-0.25, y1:0, x2:0.25, y2:0 },
    { type:'line', x1:-0.1, y1:-0.3, x2:0.1, y2:-0.3 },
  ],

  // Toilet w/ tank
  toilet: [
    { type:'rect', x1:-0.17, y1:0.12, x2:0.17, y2:0.28, nowall:false },
    { type:'oval', x1:-0.15, y1:-0.26, x2:0.15, y2:0.14, nowall:false },
  ],

  // Sink + basin
  sink: [
    { type:'rect', x1:-0.2, y1:-0.16, x2:0.2, y2:0.2, nowall:false },
    { type:'oval', x1:-0.14, y1:-0.11, x2:0.14, y2:0.14, nowall:false },
    { type:'line', x1:0, y1:0.14, x2:0, y2:0.2 },
  ],

  // Shower stall w/ corner door + drain
  shower: [
    { type:'rect', x1:-0.45, y1:-0.45, x2:0.45, y2:0.45, nowall:false },
    { type:'line', x1:0.45, y1:0.1, x2:0.1, y2:0.45 },
    { type:'oval', x1:-0.08, y1:-0.08, x2:0.08, y2:0.08, nowall:false },
  ],

  // Combo toilet/sink/shower ~1m
  fresher: [
    { type:'rect', x1:-0.5, y1:-0.5, x2:0.5, y2:0.5, nowall:false },
    { type:'line', x1:0.5, y1:0.12, x2:0.12, y2:0.5 },
    { type:'rect', x1:-0.42, y1:0.14, x2:0.42, y2:0.3, nowall:true },
    { type:'oval', x1:-0.4, y1:-0.44, x2:-0.08, y2:-0.08, nowall:false },
    { type:'rect', x1:-0.4, y1:-0.08, x2:-0.08, y2:0.02, nowall:true },
    { type:'oval', x1:0.08, y1:-0.42, x2:0.4, y2:-0.1, nowall:false },
  ],

  // Low berth / cold-sleep pod
  low_berth: [
    { type:'rect', x1:-0.45, y1:-1.05, x2:0.45, y2:1.05, nowall:false },
    { type:'oval', x1:-0.36, y1:-0.86, x2:0.36, y2:0.86, nowall:false },
    { type:'line', x1:-0.45, y1:0.86, x2:0.45, y2:0.86 },
    { type:'line', x1:-0.45, y1:-0.86, x2:0.45, y2:-0.86 },
  ],

  // Autodoc capsule
  autodoc: [
    { type:'rect', x1:-0.42, y1:-0.7, x2:0.42, y2:0.85, nowall:false },
    { type:'oval', x1:-0.42, y1:0.55, x2:0.42, y2:1.15, nowall:false },
    { type:'oval', x1:-0.26, y1:-0.55, x2:0.26, y2:0.6, nowall:true },
  ],

  // Medical bed w/ monitor head
  medical_bed: [
    { type:'rect', x1:-0.4, y1:-1, x2:0.4, y2:0.7, nowall:false },
    { type:'line', x1:-0.4, y1:0.7, x2:0, y2:1.05 },
    { type:'line', x1:0.4, y1:0.7, x2:0, y2:1.05 },
    { type:'oval', x1:-0.18, y1:0.72, x2:0.18, y2:1, nowall:true },
    { type:'line', x1:-0.4, y1:-0.3, x2:0.4, y2:-0.3 },
  ],

  // Round table + 4 chairs
  table_round: [
    { type:'oval', x1:-0.42, y1:-0.42, x2:0.42, y2:0.42, nowall:false },
    { type:'oval', x1:-0.15, y1:0.47, x2:0.15, y2:0.77, nowall:false },
    { type:'oval', x1:0.47, y1:-0.15, x2:0.77, y2:0.15, nowall:false },
    { type:'oval', x1:-0.15, y1:-0.77, x2:0.15, y2:-0.47, nowall:false },
    { type:'oval', x1:-0.77, y1:-0.15, x2:-0.47, y2:0.15, nowall:false },
  ],

  // Square table + 4 chairs
  table_square: [
    { type:'rect', x1:-0.38, y1:-0.38, x2:0.38, y2:0.38, nowall:false },
    { type:'rect', x1:-0.15, y1:0.45, x2:0.15, y2:0.75, nowall:false },
    { type:'rect', x1:0.45, y1:-0.15, x2:0.75, y2:0.15, nowall:false },
    { type:'rect', x1:-0.15, y1:-0.75, x2:0.15, y2:-0.45, nowall:false },
    { type:'rect', x1:-0.75, y1:-0.15, x2:-0.45, y2:0.15, nowall:false },
  ],

  // Mess hall table + stools
  mess_table: [
    { type:'rect', x1:-0.95, y1:-0.32, x2:0.95, y2:0.32, nowall:false },
    { type:'oval', x1:-0.73, y1:0.4, x2:-0.47, y2:0.66, nowall:false },
    { type:'oval', x1:-0.33, y1:0.4, x2:-0.07, y2:0.66, nowall:false },
    { type:'oval', x1:0.07, y1:0.4, x2:0.33, y2:0.66, nowall:false },
    { type:'oval', x1:0.47, y1:0.4, x2:0.73, y2:0.66, nowall:false },
    { type:'oval', x1:-0.73, y1:-0.66, x2:-0.47, y2:-0.4, nowall:false },
    { type:'oval', x1:-0.33, y1:-0.66, x2:-0.07, y2:-0.4, nowall:false },
    { type:'oval', x1:0.07, y1:-0.66, x2:0.33, y2:-0.4, nowall:false },
    { type:'oval', x1:0.47, y1:-0.66, x2:0.73, y2:-0.4, nowall:false },
  ],

  // Gaming/pool table w/ pockets
  pool_table: [
    { type:'rect', x1:-0.75, y1:-0.45, x2:0.75, y2:0.45, nowall:false },
    { type:'rect', x1:-0.64, y1:-0.34, x2:0.64, y2:0.34, nowall:true },
    { type:'oval', x1:-0.75, y1:0.34, x2:-0.59, y2:0.5, nowall:false },
    { type:'oval', x1:0.59, y1:0.34, x2:0.75, y2:0.5, nowall:false },
    { type:'oval', x1:-0.75, y1:-0.5, x2:-0.59, y2:-0.34, nowall:false },
    { type:'oval', x1:0.59, y1:-0.5, x2:0.75, y2:-0.34, nowall:false },
    { type:'oval', x1:-0.08, y1:0.4, x2:0.08, y2:0.52, nowall:false },
    { type:'oval', x1:-0.08, y1:-0.52, x2:0.08, y2:-0.4, nowall:false },
  ],

  // Galley counter w/ sink + cooktop
  galley: [
    { type:'rect', x1:-0.55, y1:-0.22, x2:0.55, y2:0.22, nowall:false },
    { type:'oval', x1:-0.42, y1:-0.14, x2:-0.08, y2:0.14, nowall:false },
    { type:'line', x1:0.08, y1:-0.16, x2:0.08, y2:0.16 },
    { type:'line', x1:0.3, y1:-0.16, x2:0.3, y2:0.16 },
    { type:'line', x1:0.49, y1:-0.16, x2:0.49, y2:0.16 },
  ],

  // Curved control console + chair
  console: [
    { type:'line', x1:-0.55, y1:0.1, x2:-0.25, y2:0.35 },
    { type:'line', x1:-0.25, y1:0.35, x2:0.25, y2:0.35 },
    { type:'line', x1:0.25, y1:0.35, x2:0.55, y2:0.1 },
    { type:'line', x1:-0.55, y1:0.1, x2:-0.55, y2:-0.02 },
    { type:'line', x1:0.55, y1:0.1, x2:0.55, y2:-0.02 },
    { type:'line', x1:-0.55, y1:-0.02, x2:0.55, y2:-0.02 },
    { type:'oval', x1:-0.18, y1:-0.4, x2:0.18, y2:-0.04, nowall:false },
  ],

  // Free Trader / Beowulf hull (traced + mirrored symmetric, closed outline), true scale 21.50 m x 38.01 m
  ship_free_trader: [
    { type:'wall', x1:-2.25, y1:17.9948, x2:-2.75, y2:16.4948 },
    { type:'wall', x1:-2.75, y1:16.4948, x2:-3.5, y2:11.9948 },
    { type:'wall', x1:-3.5, y1:11.9948, x2:-4.5, y2:8.7448 },
    { type:'wall', x1:-4.5, y1:8.7448, x2:-7, y2:1.2448 },
    { type:'wall', x1:-7, y1:1.2448, x2:-7.75, y2:-1.5052 },
    { type:'wall', x1:-7.75, y1:-1.5052, x2:-10.75, y2:-2.5052 },
    { type:'wall', x1:-10.75, y1:-2.5052, x2:-10.75, y2:-10.2552 },
    { type:'wall', x1:-10.75, y1:-10.2552, x2:-6.5, y2:-13.0052 },
    { type:'wall', x1:-6.5, y1:-13.0052, x2:-5.25, y2:-17.7552 },
    { type:'wall', x1:-5.25, y1:-17.7552, x2:-4.5, y2:-18.0052 },
    { type:'wall', x1:-4.5, y1:-18.0052, x2:-3.5, y2:-19.0052 },
    { type:'wall', x1:-3.5, y1:-19.0052, x2:-1, y2:-19.0052 },
    { type:'wall', x1:-1, y1:-19.0052, x2:-0.75, y2:-18.0052 },
    { type:'wall', x1:-0.75, y1:-18.0052, x2:-0.75, y2:-16.5052 },
    { type:'wall', x1:-0.75, y1:-16.5052, x2:0.75, y2:-16.5052 },
    { type:'wall', x1:0.75, y1:-16.5052, x2:0.75, y2:-18.0052 },
    { type:'wall', x1:0.75, y1:-18.0052, x2:1, y2:-19.0052 },
    { type:'wall', x1:1, y1:-19.0052, x2:3.5, y2:-19.0052 },
    { type:'wall', x1:3.5, y1:-19.0052, x2:4.5, y2:-18.0052 },
    { type:'wall', x1:4.5, y1:-18.0052, x2:5.25, y2:-17.7552 },
    { type:'wall', x1:5.25, y1:-17.7552, x2:6.5, y2:-13.0052 },
    { type:'wall', x1:6.5, y1:-13.0052, x2:10.75, y2:-10.2552 },
    { type:'wall', x1:10.75, y1:-10.2552, x2:10.75, y2:-2.5052 },
    { type:'wall', x1:10.75, y1:-2.5052, x2:7.75, y2:-1.5052 },
    { type:'wall', x1:7.75, y1:-1.5052, x2:7, y2:1.2448 },
    { type:'wall', x1:7, y1:1.2448, x2:4.5, y2:8.7448 },
    { type:'wall', x1:4.5, y1:8.7448, x2:3.5, y2:11.9948 },
    { type:'wall', x1:3.5, y1:11.9948, x2:2.75, y2:16.4948 },
    { type:'wall', x1:2.75, y1:16.4948, x2:2.25, y2:17.9948 },
    { type:'arc', cx:0, cy:15.9948, rx:3.0104, ry:3.0104, start:41.634, end:138.366, mode:'open' },
  ],

  // Far Trader hull (traced from the reference deck plan, closed outline), true scale 20.96 m x 33.78 m
  ship_far_trader: [
    { type:'wall', x1:-2.1657, y1:13.7737, x2:-2.1657, y2:16.026 },
    { type:'wall', x1:2.1657, y1:13.7737, x2:-2.1657, y2:13.7737 },
    { type:'wall', x1:2.1657, y1:13.7737, x2:2.1657, y2:16.026 },
    { type:'wall', x1:-3.0319, y1:16.8923, x2:-5.4575, y2:16.8923 },
    { type:'wall', x1:-5.4575, y1:16.8923, x2:-5.9773, y2:16.719 },
    { type:'wall', x1:-5.9773, y1:16.719, x2:-6.497, y2:16.026 },
    { type:'wall', x1:-6.497, y1:16.026, x2:-7.19, y2:13.947 },
    { type:'wall', x1:-7.19, y1:13.947, x2:-7.7098, y2:12.0412 },
    { type:'wall', x1:-7.7098, y1:12.0412, x2:-8.2296, y2:9.2691 },
    { type:'wall', x1:-8.2296, y1:9.2691, x2:-8.2296, y2:7.7098 },
    { type:'wall', x1:-8.2296, y1:6.3238, x2:-8.2296, y2:5.9773 },
    { type:'wall', x1:-8.2296, y1:5.4575, x2:-8.2296, y2:1.1262 },
    { type:'wall', x1:-8.2296, y1:0.6064, x2:-8.2296, y2:-3.3785 },
    { type:'wall', x1:-8.2296, y1:-3.3785, x2:-9.4423, y2:-7.19 },
    { type:'wall', x1:-9.4423, y1:-7.19, x2:-10.1354, y2:-10.6551 },
    { type:'wall', x1:-10.1354, y1:-10.6551, x2:-10.4819, y2:-13.7737 },
    { type:'wall', x1:-10.4819, y1:-13.7737, x2:-10.4819, y2:-16.1993 },
    { type:'wall', x1:-10.4819, y1:-16.1993, x2:-9.7889, y2:-16.8923 },
    { type:'wall', x1:-9.7889, y1:-16.8923, x2:-8.2296, y2:-16.8923 },
    { type:'wall', x1:-8.2296, y1:-16.8923, x2:-7.5366, y2:-16.1993 },
    { type:'wall', x1:-7.5366, y1:-16.1993, x2:7.5366, y2:-16.1993 },
    { type:'wall', x1:7.5366, y1:-16.1993, x2:8.2296, y2:-16.8923 },
    { type:'wall', x1:8.2296, y1:-16.8923, x2:9.7889, y2:-16.8923 },
    { type:'wall', x1:9.7889, y1:-16.8923, x2:10.4819, y2:-16.1993 },
    { type:'wall', x1:10.4819, y1:-13.7737, x2:10.4819, y2:-16.1993 },
    { type:'wall', x1:10.1354, y1:-10.6551, x2:10.4819, y2:-13.7737 },
    { type:'wall', x1:10.1354, y1:-10.6551, x2:9.4423, y2:-7.19 },
    { type:'wall', x1:9.4423, y1:-7.19, x2:8.2296, y2:-3.3785 },
    { type:'wall', x1:8.2296, y1:-3.3785, x2:8.2296, y2:0.6064 },
    { type:'wall', x1:8.2296, y1:0.9529, x2:8.2296, y2:5.4575 },
    { type:'wall', x1:8.2296, y1:6.3238, x2:8.2296, y2:5.9773 },
    { type:'wall', x1:3.0319, y1:16.8923, x2:5.111, y2:16.8923 },
    { type:'wall', x1:5.111, y1:16.8923, x2:5.9773, y2:16.719 },
    { type:'wall', x1:5.9773, y1:16.719, x2:6.497, y2:16.026 },
    { type:'wall', x1:6.497, y1:16.026, x2:7.19, y2:13.947 },
    { type:'wall', x1:7.19, y1:13.947, x2:7.7098, y2:12.0412 },
    { type:'wall', x1:7.7098, y1:12.0412, x2:8.2296, y2:9.2691 },
    { type:'wall', x1:8.2296, y1:9.2691, x2:8.2296, y2:7.7098 },
    { type:'wall', x1:-8.2296, y1:0.6064, x2:-8.2296, y2:1.1262 },
    { type:'wall', x1:-8.2296, y1:5.4575, x2:-8.2296, y2:5.9773 },
    { type:'wall', x1:-8.2296, y1:6.3238, x2:-8.2296, y2:7.7098 },
    { type:'wall', x1:8.2296, y1:0.6064, x2:8.2296, y2:0.9529 },
    { type:'wall', x1:8.2296, y1:5.4575, x2:8.2296, y2:5.9773 },
    { type:'wall', x1:8.2296, y1:6.3238, x2:8.2296, y2:7.7098 },
    { type:'arc', cx:-3.0319, cy:16.026, rx:0.8663, ry:0.8663, start:0, end:90, mode:'open' },
    { type:'arc', cx:3.0319, cy:16.026, rx:0.8663, ry:0.8663, start:90, end:180, mode:'open' },
  ],

  // Scout/Courier Type S hull (top-down silhouette, traced + mirrored symmetric, true scale 22.75 m x 31.5 m)
  ship_scout: [
    { type:'wall', x1:-1.625, y1:15.75, x2:-2.125, y2:15.25 },
    { type:'wall', x1:-2.125, y1:15.25, x2:-2.875, y2:13.25 },
    { type:'wall', x1:-2.875, y1:13.25, x2:-4.625, y2:8 },
    { type:'wall', x1:-4.625, y1:8, x2:-6.375, y2:3.25 },
    { type:'wall', x1:-6.375, y1:3.25, x2:-6.875, y2:2 },
    { type:'wall', x1:-6.875, y1:2, x2:-7.125, y2:1.25 },
    { type:'wall', x1:-7.125, y1:1.25, x2:-7.875, y2:1 },
    { type:'wall', x1:-7.875, y1:1, x2:-8.375, y2:0.25 },
    { type:'wall', x1:-8.375, y1:0.25, x2:-8.375, y2:-0.5 },
    { type:'wall', x1:-8.375, y1:-0.5, x2:-8.125, y2:-1.75 },
    { type:'wall', x1:-8.125, y1:-1.75, x2:-8.125, y2:-2 },
    { type:'wall', x1:-8.125, y1:-2, x2:-9.625, y2:-6.5 },
    { type:'wall', x1:-9.625, y1:-6.5, x2:-9.625, y2:-6.75 },
    { type:'wall', x1:-9.625, y1:-6.75, x2:-10.375, y2:-8.5 },
    { type:'wall', x1:-10.375, y1:-8.5, x2:-10.375, y2:-8.75 },
    { type:'wall', x1:-10.375, y1:-8.75, x2:-11.125, y2:-10.5 },
    { type:'wall', x1:-11.125, y1:-10.5, x2:-11.125, y2:-10.75 },
    { type:'wall', x1:-11.125, y1:-10.75, x2:-11.375, y2:-11.5 },
    { type:'wall', x1:-11.375, y1:-11.5, x2:-9.625, y2:-15 },
    { type:'wall', x1:-9.625, y1:-15, x2:-8.125, y2:-15.75 },
    { type:'wall', x1:-8.125, y1:-15.75, x2:-5.625, y2:-15.75 },
    { type:'wall', x1:-5.625, y1:-15.75, x2:-3.625, y2:-14.25 },
    { type:'wall', x1:-3.625, y1:-14.25, x2:-1.875, y2:-14.25 },
    { type:'wall', x1:-1.875, y1:-14.25, x2:-1.125, y2:-15 },
    { type:'wall', x1:-1.125, y1:-15, x2:-0.625, y2:-15 },
    { type:'wall', x1:-0.625, y1:-15, x2:0.625, y2:-15 },
    { type:'wall', x1:0.625, y1:-15, x2:1.125, y2:-15 },
    { type:'wall', x1:1.125, y1:-15, x2:1.875, y2:-14.25 },
    { type:'wall', x1:1.875, y1:-14.25, x2:3.625, y2:-14.25 },
    { type:'wall', x1:3.625, y1:-14.25, x2:5.625, y2:-15.75 },
    { type:'wall', x1:5.625, y1:-15.75, x2:8.125, y2:-15.75 },
    { type:'wall', x1:8.125, y1:-15.75, x2:9.625, y2:-15 },
    { type:'wall', x1:9.625, y1:-15, x2:11.375, y2:-11.5 },
    { type:'wall', x1:11.375, y1:-11.5, x2:11.125, y2:-10.75 },
    { type:'wall', x1:11.125, y1:-10.75, x2:11.125, y2:-10.5 },
    { type:'wall', x1:11.125, y1:-10.5, x2:10.375, y2:-8.75 },
    { type:'wall', x1:10.375, y1:-8.75, x2:10.375, y2:-8.5 },
    { type:'wall', x1:10.375, y1:-8.5, x2:9.625, y2:-6.75 },
    { type:'wall', x1:9.625, y1:-6.75, x2:9.625, y2:-6.5 },
    { type:'wall', x1:9.625, y1:-6.5, x2:8.125, y2:-2 },
    { type:'wall', x1:8.125, y1:-2, x2:8.125, y2:-1.75 },
    { type:'wall', x1:8.125, y1:-1.75, x2:8.375, y2:-0.5 },
    { type:'wall', x1:8.375, y1:-0.5, x2:8.375, y2:0.25 },
    { type:'wall', x1:8.375, y1:0.25, x2:7.875, y2:1 },
    { type:'wall', x1:7.875, y1:1, x2:7.125, y2:1.25 },
    { type:'wall', x1:7.125, y1:1.25, x2:6.875, y2:2 },
    { type:'wall', x1:6.875, y1:2, x2:6.375, y2:3.25 },
    { type:'wall', x1:6.375, y1:3.25, x2:4.625, y2:8 },
    { type:'wall', x1:4.625, y1:8, x2:2.875, y2:13.25 },
    { type:'wall', x1:2.875, y1:13.25, x2:2.125, y2:15.25 },
    { type:'wall', x1:2.125, y1:15.25, x2:1.625, y2:15.75 },
    { type:'wall', x1:1.625, y1:15.75, x2:-1.625, y2:15.75 },
  ],
  // Cargo Shuttle (Small Craft Catalogue p.17) - top-down silhouette with delta wings, true scale (33 m x 19.75 m)
  // Fat Trader / Type R Subsidised Merchant hull (CR 2022 deck plan, traced + mirrored, closed outline), true scale 44.00 m x 63.25 m
  ship_fat_trader: [
    { type:'wall', x1:0, y1:31.625, x2:-3.25, y2:31.375 },
    { type:'wall', x1:-3.25, y1:31.375, x2:-4.75, y2:31.125 },
    { type:'wall', x1:-4.75, y1:31.125, x2:-6, y2:30.375 },
    { type:'wall', x1:-6, y1:30.375, x2:-6.25, y2:28.375 },
    { type:'wall', x1:-6.25, y1:28.375, x2:-6.75, y2:27.375 },
    { type:'wall', x1:-6.75, y1:27.375, x2:-6.75, y2:23.375 },
    { type:'wall', x1:-6.75, y1:23.375, x2:-6.25, y2:22.625 },
    { type:'wall', x1:-6.25, y1:22.625, x2:-6.25, y2:-2.875 },
    { type:'wall', x1:-6.25, y1:-2.875, x2:-6.5, y2:-3.625 },
    { type:'wall', x1:-6.5, y1:-3.625, x2:-6.5, y2:-8.875 },
    { type:'wall', x1:-6.5, y1:-8.875, x2:-7.75, y2:-10.625 },
    { type:'wall', x1:-7.75, y1:-10.625, x2:-20.75, y2:-24.875 },
    { type:'wall', x1:-20.75, y1:-24.875, x2:-21, y2:-24.875 },
    { type:'wall', x1:-21, y1:-24.875, x2:-21, y2:-22.125 },
    { type:'wall', x1:-21, y1:-22.125, x2:-22, y2:-22.125 },
    { type:'wall', x1:-22, y1:-22.125, x2:-22, y2:-28.625 },
    { type:'wall', x1:-22, y1:-28.625, x2:-21, y2:-28.625 },
    { type:'wall', x1:-21, y1:-28.625, x2:-21, y2:-27.125 },
    { type:'wall', x1:-21, y1:-27.125, x2:-6.25, y2:-27.125 },
    { type:'wall', x1:-6.25, y1:-27.125, x2:-6.25, y2:-31.625 },
    { type:'wall', x1:-6.25, y1:-31.625, x2:-3, y2:-31.625 },
    { type:'wall', x1:-3, y1:-31.625, x2:-2.75, y2:-28.625 },
    { type:'wall', x1:-2.75, y1:-28.625, x2:0, y2:-28.625 },
    { type:'wall', x1:0, y1:-28.625, x2:2.75, y2:-28.625 },
    { type:'wall', x1:2.75, y1:-28.625, x2:3, y2:-31.625 },
    { type:'wall', x1:3, y1:-31.625, x2:6.25, y2:-31.625 },
    { type:'wall', x1:6.25, y1:-31.625, x2:6.25, y2:-27.125 },
    { type:'wall', x1:6.25, y1:-27.125, x2:21, y2:-27.125 },
    { type:'wall', x1:21, y1:-27.125, x2:21, y2:-28.625 },
    { type:'wall', x1:21, y1:-28.625, x2:22, y2:-28.625 },
    { type:'wall', x1:22, y1:-28.625, x2:22, y2:-22.125 },
    { type:'wall', x1:22, y1:-22.125, x2:21, y2:-22.125 },
    { type:'wall', x1:21, y1:-22.125, x2:21, y2:-24.875 },
    { type:'wall', x1:21, y1:-24.875, x2:20.75, y2:-24.875 },
    { type:'wall', x1:20.75, y1:-24.875, x2:7.75, y2:-10.625 },
    { type:'wall', x1:7.75, y1:-10.625, x2:6.5, y2:-8.875 },
    { type:'wall', x1:6.5, y1:-8.875, x2:6.5, y2:-3.625 },
    { type:'wall', x1:6.5, y1:-3.625, x2:6.25, y2:-2.875 },
    { type:'wall', x1:6.25, y1:-2.875, x2:6.25, y2:22.625 },
    { type:'wall', x1:6.25, y1:22.625, x2:6.75, y2:23.375 },
    { type:'wall', x1:6.75, y1:23.375, x2:6.75, y2:27.375 },
    { type:'wall', x1:6.75, y1:27.375, x2:6.25, y2:28.375 },
    { type:'wall', x1:6.25, y1:28.375, x2:6, y2:30.375 },
    { type:'wall', x1:6, y1:30.375, x2:4.75, y2:31.125 },
    { type:'wall', x1:4.75, y1:31.125, x2:3.25, y2:31.375 },
    { type:'wall', x1:3.25, y1:31.375, x2:0, y2:31.625 },
  ],
  ship_cargo_shuttle: [
    { type:'wall', x1:0, y1:-16.5, x2:-0.25, y2:-16.5 },
    { type:'wall', x1:-0.25, y1:-16.5, x2:-0.75, y2:-16.25 },
    { type:'wall', x1:-0.75, y1:-16.25, x2:-3, y2:-14.25 },
    { type:'wall', x1:-3, y1:-14.25, x2:-10, y2:-14.25 },
    { type:'wall', x1:-10, y1:-14.25, x2:-10, y2:-12.5 },
    { type:'wall', x1:-10, y1:-12.5, x2:-8.25, y2:-11.5 },
    { type:'wall', x1:-8.25, y1:-11.5, x2:-4, y2:-2 },
    { type:'wall', x1:-4, y1:-2, x2:-4, y2:9.25 },
    { type:'wall', x1:-4, y1:9.25, x2:-1.25, y2:16 },
    { type:'wall', x1:-1.25, y1:16, x2:-0.75, y2:16.5 },
    { type:'wall', x1:-0.75, y1:16.5, x2:0, y2:16.5 },
    { type:'wall', x1:0, y1:16.5, x2:0.75, y2:16.5 },
    { type:'wall', x1:0.75, y1:16.5, x2:1.25, y2:16 },
    { type:'wall', x1:1.25, y1:16, x2:4, y2:9.25 },
    { type:'wall', x1:4, y1:9.25, x2:4, y2:-2 },
    { type:'wall', x1:4, y1:-2, x2:8.25, y2:-11.5 },
    { type:'wall', x1:8.25, y1:-11.5, x2:10, y2:-12.5 },
    { type:'wall', x1:10, y1:-12.5, x2:10, y2:-14.25 },
    { type:'wall', x1:10, y1:-14.25, x2:3, y2:-14.25 },
    { type:'wall', x1:3, y1:-14.25, x2:0.75, y2:-16.25 },
    { type:'wall', x1:0.75, y1:-16.25, x2:0.25, y2:-16.5 },
    { type:'wall', x1:0.25, y1:-16.5, x2:0, y2:-16.5 },
  ],
};

/* ============================= component rendering ============================= */
function drawPlacements(placements, parsedComponents, toScreen, scale, wallWidth, wallColor, featureThickness, componentThickness){
  const compLW = componentThickness || DEFAULT_COMPONENT_THICKNESS; // world units

  for (const p of placements){
    const shapes = parsedComponents[p.name];
    if (!shapes){
      const [sx, sy] = toScreen(p.x, p.y);
      ctx.save();
      ctx.strokeStyle = '#e05050'; ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(sx-8,sy-8); ctx.lineTo(sx+8,sy+8);
      ctx.moveTo(sx+8,sy-8); ctx.lineTo(sx-8,sy+8);
      ctx.stroke();
      ctx.restore();
      continue;
    }

    const sc = p.scale || 1;
    ctx.save();
    const [ox, oy] = toScreen(p.x, p.y);
    ctx.translate(ox, oy);
    ctx.rotate(-p.angle);
    ctx.scale(sc * scale, sc * scale);

    // Line width in LOCAL units — canvas transform handles the rest.
    // Divide by scale to counteract the ctx.scale above so it stays in world units.
    const lw = compLW;

    for (const s of shapes){
      const color = s.color || wallColor || WALL_COLOR;

      if (s.type === 'rect'){
        const x = Math.min(s.x1, s.x2), y = -Math.max(s.y1, s.y2);
        const w = Math.abs(s.x2 - s.x1), h = Math.abs(s.y2 - s.y1);
        ctx.fillStyle = PAPER_COLOR;
        ctx.fillRect(x, y, w, h);
        if (!s.nowall){
          ctx.strokeStyle = color;
          ctx.lineWidth = lw;
          ctx.lineCap = 'square';
          ctx.lineJoin = 'miter';
          ctx.strokeRect(x, y, w, h);
        }
      } else if (s.type === 'oval'){
        const cx = (s.x1+s.x2)/2, cy = -((s.y1+s.y2)/2);
        const rx = Math.abs(s.x2-s.x1)/2, ry = Math.abs(s.y2-s.y1)/2;
        ctx.beginPath();
        ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI*2);
        ctx.fillStyle = PAPER_COLOR; ctx.fill();
        if (!s.nowall){
          ctx.strokeStyle = color; ctx.lineWidth = lw; ctx.stroke();
        }
      } else if (s.type === 'wall'){
        ctx.strokeStyle = s.color || wallColor || WALL_COLOR;
        ctx.lineWidth = lw; ctx.lineCap = 'square';
        ctx.beginPath();
        ctx.moveTo(s.x1, -s.y1); ctx.lineTo(s.x2, -s.y2);
        ctx.stroke();
      } else if (s.type === 'line'){
        // component detail line — uses componentThickness, round caps
        ctx.strokeStyle = s.color || wallColor || WALL_COLOR;
        ctx.lineWidth = compLW; ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(s.x1, -s.y1); ctx.lineTo(s.x2, -s.y2);
        ctx.stroke();
      } else if (s.type === 'arc'){
        // component arc — local space, Y negated like the other primitives
        const startR = s.start * Math.PI / 180, endR = s.end * Math.PI / 180;
        const sweep = endR - startR;
        const steps = Math.max(2, Math.ceil(Math.abs(s.end - s.start) / 4));
        const pt = (i) => { const a = startR + sweep * i / steps;
          return [s.cx + s.rx * Math.cos(a), -(s.cy + s.ry * Math.sin(a))]; };
        const trace = () => {
          ctx.beginPath();
          if (s.mode === 'pie'){ ctx.moveTo(s.cx, -s.cy); const p0 = pt(0); ctx.lineTo(p0[0], p0[1]); }
          else { const p0 = pt(0); ctx.moveTo(p0[0], p0[1]); }
          for (let i = 1; i <= steps; i++){ const p = pt(i); ctx.lineTo(p[0], p[1]); }
          if (s.mode === 'pie' || s.mode === 'chord') ctx.closePath();
        };
        if (s.mode === 'pie' || s.mode === 'chord'){ trace(); ctx.fillStyle = PAPER_COLOR; ctx.fill(); }
        if (!s.nowall){
          ctx.strokeStyle = s.color || wallColor || WALL_COLOR;
          ctx.lineWidth = compLW; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
          trace(); ctx.stroke();
        }
      }
    }

    ctx.restore();
  }
}
