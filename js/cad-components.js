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

  // Free Trader / Beowulf hull (top-down silhouette, traced + mirrored symmetric, closed outline)
  ship_free_trader: [
    { type:'wall', x1:-1.331, y1:10.411, x2:-1.573, y2:9.565 },
    { type:'wall', x1:-1.573, y1:9.565, x2:-2.056, y2:6.903 },
    { type:'wall', x1:-2.056, y1:6.903, x2:-2.54, y2:4.968 },
    { type:'wall', x1:-2.54, y1:4.968, x2:-3.992, y2:0.613 },
    { type:'wall', x1:-3.992, y1:0.613, x2:-4.476, y2:-0.96 },
    { type:'wall', x1:-4.476, y1:-0.96, x2:-6.169, y2:-1.564 },
    { type:'wall', x1:-6.169, y1:-1.564, x2:-6.169, y2:-5.919 },
    { type:'wall', x1:-6.169, y1:-5.919, x2:-3.75, y2:-7.613 },
    { type:'wall', x1:-3.75, y1:-7.613, x2:-3.024, y2:-10.274 },
    { type:'wall', x1:-3.024, y1:-10.274, x2:-2.54, y2:-10.516 },
    { type:'wall', x1:-2.54, y1:-10.516, x2:-2.056, y2:-11 },
    { type:'wall', x1:-2.056, y1:-11, x2:-0.605, y2:-11 },
    { type:'wall', x1:-0.605, y1:-11, x2:-0.363, y2:-10.516 },
    { type:'wall', x1:-0.363, y1:-10.516, x2:-0.363, y2:-9.548 },
    { type:'wall', x1:0.363, y1:-9.548, x2:0.363, y2:-10.516 },
    { type:'wall', x1:0.363, y1:-10.516, x2:0.605, y2:-11 },
    { type:'wall', x1:0.605, y1:-11, x2:2.056, y2:-11 },
    { type:'wall', x1:2.056, y1:-11, x2:2.54, y2:-10.516 },
    { type:'wall', x1:2.54, y1:-10.516, x2:3.024, y2:-10.274 },
    { type:'wall', x1:3.024, y1:-10.274, x2:3.75, y2:-7.613 },
    { type:'wall', x1:3.75, y1:-7.613, x2:6.169, y2:-5.919 },
    { type:'wall', x1:6.169, y1:-5.919, x2:6.169, y2:-1.564 },
    { type:'wall', x1:6.169, y1:-1.564, x2:4.476, y2:-0.96 },
    { type:'wall', x1:4.476, y1:-0.96, x2:3.992, y2:0.613 },
    { type:'wall', x1:3.992, y1:0.613, x2:2.54, y2:4.968 },
    { type:'wall', x1:2.54, y1:4.968, x2:2.056, y2:6.903 },
    { type:'wall', x1:2.056, y1:6.903, x2:1.573, y2:9.565 },
    { type:'wall', x1:1.573, y1:9.565, x2:1.331, y2:10.411 },
    { type:'arc', cx:0, cy:9.202, rx:1.798, ry:1.798, start:42.274, end:137.726, mode:'open' },
  ],

  // Far Trader hull (top-down silhouette, traced from the reference deck plan, closed outline)
  ship_far_trader: [
    { type:'wall', x1:-1.41, y1:8.969, x2:-1.41, y2:10.436 },
    { type:'wall', x1:1.41, y1:8.969, x2:-1.41, y2:8.969 },
    { type:'wall', x1:1.41, y1:8.969, x2:1.41, y2:10.436 },
    { type:'wall', x1:-1.974, y1:11, x2:-3.554, y2:11 },
    { type:'wall', x1:-3.554, y1:11, x2:-3.892, y2:10.887 },
    { type:'wall', x1:-3.892, y1:10.887, x2:-4.231, y2:10.436 },
    { type:'wall', x1:-4.231, y1:10.436, x2:-4.682, y2:9.082 },
    { type:'wall', x1:-4.682, y1:9.082, x2:-5.021, y2:7.841 },
    { type:'wall', x1:-5.021, y1:7.841, x2:-5.359, y2:6.036 },
    { type:'wall', x1:-5.359, y1:6.036, x2:-5.359, y2:5.021 },
    { type:'wall', x1:-5.359, y1:4.118, x2:-5.359, y2:3.892 },
    { type:'wall', x1:-5.359, y1:3.554, x2:-5.359, y2:0.733 },
    { type:'wall', x1:-5.359, y1:0.395, x2:-5.359, y2:-2.2 },
    { type:'wall', x1:-5.359, y1:-2.2, x2:-6.149, y2:-4.682 },
    { type:'wall', x1:-6.149, y1:-4.682, x2:-6.6, y2:-6.938 },
    { type:'wall', x1:-6.6, y1:-6.938, x2:-6.826, y2:-8.969 },
    { type:'wall', x1:-6.826, y1:-8.969, x2:-6.826, y2:-10.549 },
    { type:'wall', x1:-6.826, y1:-10.549, x2:-6.374, y2:-11 },
    { type:'wall', x1:-6.374, y1:-11, x2:-5.359, y2:-11 },
    { type:'wall', x1:-5.359, y1:-11, x2:-4.908, y2:-10.549 },
    { type:'wall', x1:-4.908, y1:-10.549, x2:4.908, y2:-10.549 },
    { type:'wall', x1:4.908, y1:-10.549, x2:5.359, y2:-11 },
    { type:'wall', x1:5.359, y1:-11, x2:6.374, y2:-11 },
    { type:'wall', x1:6.374, y1:-11, x2:6.826, y2:-10.549 },
    { type:'wall', x1:6.826, y1:-8.969, x2:6.826, y2:-10.549 },
    { type:'wall', x1:6.6, y1:-6.938, x2:6.826, y2:-8.969 },
    { type:'wall', x1:6.6, y1:-6.938, x2:6.149, y2:-4.682 },
    { type:'wall', x1:6.149, y1:-4.682, x2:5.359, y2:-2.2 },
    { type:'wall', x1:5.359, y1:-2.2, x2:5.359, y2:0.395 },
    { type:'wall', x1:5.359, y1:0.621, x2:5.359, y2:3.554 },
    { type:'wall', x1:5.359, y1:4.118, x2:5.359, y2:3.892 },
    { type:'wall', x1:1.974, y1:11, x2:3.328, y2:11 },
    { type:'wall', x1:3.328, y1:11, x2:3.892, y2:10.887 },
    { type:'wall', x1:3.892, y1:10.887, x2:4.231, y2:10.436 },
    { type:'wall', x1:4.231, y1:10.436, x2:4.682, y2:9.082 },
    { type:'wall', x1:4.682, y1:9.082, x2:5.021, y2:7.841 },
    { type:'wall', x1:5.021, y1:7.841, x2:5.359, y2:6.036 },
    { type:'wall', x1:5.359, y1:6.036, x2:5.359, y2:5.021 },
    { type:'wall', x1:-5.359, y1:0.395, x2:-5.359, y2:0.733 },
    { type:'wall', x1:-5.359, y1:3.554, x2:-5.359, y2:3.892 },
    { type:'wall', x1:-5.359, y1:4.118, x2:-5.359, y2:5.021 },
    { type:'wall', x1:5.359, y1:0.395, x2:5.359, y2:0.621 },
    { type:'wall', x1:5.359, y1:3.554, x2:5.359, y2:3.892 },
    { type:'wall', x1:5.359, y1:4.118, x2:5.359, y2:5.021 },
    { type:'arc', cx:-1.974, cy:10.436, rx:0.564, ry:0.564, start:0, end:90, mode:'open' },
    { type:'arc', cx:1.974, cy:10.436, rx:0.564, ry:0.564, start:90, end:180, mode:'open' },
  ],

  // Scout/Courier Type-S wedge (top-down silhouette)
  ship_scout: [
    { type:'oval', x1:-3.2, y1:-7.5, x2:3.2, y2:5, nowall:false },
    { type:'rect', x1:-3.2, y1:-2, x2:3.2, y2:5, nowall:true },
    { type:'line', x1:-3.2, y1:5, x2:0, y2:9 },
    { type:'line', x1:3.2, y1:5, x2:0, y2:9 },
    { type:'line', x1:-3.2, y1:5, x2:3.2, y2:5 },
    { type:'oval', x1:-6.5, y1:-8, x2:-2, y2:-2.5, nowall:false },
    { type:'oval', x1:2, y1:-8, x2:6.5, y2:-2.5, nowall:false },
    { type:'oval', x1:-1.6, y1:-0.5, x2:1.6, y2:2.7, nowall:false },
    { type:'oval', x1:-2.4, y1:-9.2, x2:-0.2, y2:-7.4, nowall:false },
    { type:'oval', x1:0.2, y1:-9.2, x2:2.4, y2:-7.4, nowall:false },
  ],
  // Cargo Shuttle (Small Craft Catalogue p.17) - top-down silhouette with delta wings, true scale (33 m x 19.75 m)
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
