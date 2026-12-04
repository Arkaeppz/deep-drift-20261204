// craft.js — the fleet of DEEP DRIFT: three craft with three silhouettes, drawn as
// canvas vector shapes so each reads at a glance, at map scale or full frame.
//
//   KESTREL  — the surveyor the player flies: a narrow dart with swept wings.
//   MULE-9   — the heavy hauler: a broad twin-boom freighter, seen docked and hauling.
//   FIREFLY  — the probe lander: a legged pod that walks the survey sites downstairs.
//
// Each draw function takes a context, a position, a heading and a scale, and draws
// centred on that position. `flame` is 0..1 of engine burn, animated by the caller.

export const CRAFT = [
  {
    id: 'kestrel', name: 'KESTREL', role: 'Surveyor — your ship',
    stats: 'SCAN 3 · TANK 100 · CREW 2',
    note: 'A dart with a telescope’s patience. Everything you find, you find in her.',
  },
  {
    id: 'mule', name: 'MULE-9', role: 'Heavy hauler',
    stats: 'CARGO 40 t · TANK 260 · CREW 5',
    note: 'Twin booms and no opinions. Carries the Reach’s ore, ice and mail between docks.',
  },
  {
    id: 'firefly', name: 'FIREFLY', role: 'Probe lander',
    stats: 'SITES 3 · LEGS 4 · CREW 0',
    note: 'A legged pod with a drill for a tongue. Dropped from orbit, walks, digs, reports.',
  },
];

/** Engine plume behind a craft: a layered teardrop that flickers with `flame`. */
function drawPlume(ctx, len, width, flame, t, hue) {
  if (flame <= 0.01) return;
  const flicker = 0.82 + 0.18 * Math.sin(t * 31);
  const L = len * flame * flicker;
  const grad = ctx.createLinearGradient(0, 0, -L, 0);
  grad.addColorStop(0, `hsla(${hue}, 100%, 82%, 0.95)`);
  grad.addColorStop(0.35, `hsla(${hue + 18}, 96%, 58%, 0.75)`);
  grad.addColorStop(1, `hsla(${hue + 40}, 90%, 45%, 0)`);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(0, -width);
  ctx.quadraticCurveTo(-L * 0.6, 0, -L, 0);
  ctx.quadraticCurveTo(-L * 0.6, 0, 0, width);
  ctx.closePath();
  ctx.fill();
}

/** KESTREL, nose toward +x: a cyan dart with swept wings and a survey spine. */
export function drawKestrel(ctx, x, y, angle, scale, flame, t) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(scale, scale);
  drawPlume(ctx, 30, 5.5, flame, t, 186);
  // swept wings
  ctx.fillStyle = '#1d5f74';
  ctx.beginPath();
  ctx.moveTo(2, 0);
  ctx.lineTo(-13, -13);
  ctx.lineTo(-8, 0);
  ctx.lineTo(-13, 13);
  ctx.closePath();
  ctx.fill();
  // hull
  const hull = ctx.createLinearGradient(0, -6, 0, 6);
  hull.addColorStop(0, '#bfeef7');
  hull.addColorStop(0.5, '#57c7dd');
  hull.addColorStop(1, '#1d7d99');
  ctx.fillStyle = hull;
  ctx.beginPath();
  ctx.moveTo(19, 0);
  ctx.quadraticCurveTo(8, -5.5, -6, -4.6);
  ctx.lineTo(-12, -2.6);
  ctx.lineTo(-12, 2.6);
  ctx.lineTo(-6, 4.6);
  ctx.quadraticCurveTo(8, 5.5, 19, 0);
  ctx.closePath();
  ctx.fill();
  // survey spine + cockpit
  ctx.strokeStyle = '#0d3d4d';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-11, 0);
  ctx.lineTo(12, 0);
  ctx.stroke();
  ctx.fillStyle = '#eafcff';
  ctx.beginPath();
  ctx.arc(9, 0, 2.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** MULE-9, nose toward +x: twin booms, a container spine and two fat engine bells. */
export function drawMule(ctx, x, y, angle, scale, flame, t) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(scale, scale);
  // engine bells at the back of each boom
  ctx.save();
  ctx.translate(-20, -11);
  drawPlume(ctx, 22, 4.4, flame, t + 1.7, 36);
  ctx.restore();
  ctx.save();
  ctx.translate(-20, 11);
  drawPlume(ctx, 22, 4.4, flame, t + 3.1, 36);
  ctx.restore();
  // booms
  ctx.fillStyle = '#8a6a34';
  ctx.fillRect(-20, -14, 34, 6);
  ctx.fillRect(-20, 8, 34, 6);
  // container spine: three cargo boxes
  const boxes = ['#b98a3e', '#7d5a26', '#c99b4a'];
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = boxes[i];
    ctx.fillRect(-16 + i * 11, -6.5, 9.5, 13);
    ctx.strokeStyle = 'rgba(30,20,5,0.55)';
    ctx.lineWidth = 1;
    ctx.strokeRect(-16 + i * 11, -6.5, 9.5, 13);
  }
  // cab
  const cab = ctx.createLinearGradient(0, -7, 0, 7);
  cab.addColorStop(0, '#ffe1a1');
  cab.addColorStop(1, '#a87c33');
  ctx.fillStyle = cab;
  ctx.beginPath();
  ctx.moveTo(24, 0);
  ctx.lineTo(13, -6.5);
  ctx.lineTo(13, 6.5);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#fff6dd';
  ctx.beginPath();
  ctx.arc(17.5, 0, 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** FIREFLY, side view facing +x: a green pod on four legs, drill underneath. */
export function drawFirefly(ctx, x, y, scale, legPhase) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  // legs, two near and two far, stepping with legPhase
  ctx.strokeStyle = '#274d33';
  ctx.lineWidth = 2.4;
  for (let i = 0; i < 4; i++) {
    const hipX = -9 + i * 6;
    const step = Math.sin(legPhase + i * 1.7) * 3.2;
    ctx.beginPath();
    ctx.moveTo(hipX, 4);
    ctx.lineTo(hipX + step * 0.4, 11);
    ctx.lineTo(hipX + step, 17);
    ctx.stroke();
  }
  // pod body
  const pod = ctx.createLinearGradient(0, -12, 0, 6);
  pod.addColorStop(0, '#c9f2cf');
  pod.addColorStop(0.55, '#5dbb74');
  pod.addColorStop(1, '#2c7a44');
  ctx.fillStyle = pod;
  ctx.beginPath();
  ctx.ellipse(0, -3, 14, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  // eye / sensor dome
  ctx.fillStyle = '#eaffef';
  ctx.beginPath();
  ctx.arc(6, -6, 4.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#12351d';
  ctx.beginPath();
  ctx.arc(7.2, -6, 2, 0, Math.PI * 2);
  ctx.fill();
  // drill tongue
  ctx.fillStyle = '#9fb7a6';
  ctx.beginPath();
  ctx.moveTo(-3, 6);
  ctx.lineTo(3, 6);
  ctx.lineTo(0, 13);
  ctx.closePath();
  ctx.fill();
  // antenna with a lit tip
  ctx.strokeStyle = '#d9ffe0';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(-8, -11);
  ctx.lineTo(-13, -19);
  ctx.stroke();
  ctx.fillStyle = '#ffe066';
  ctx.beginPath();
  ctx.arc(-13, -19, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
