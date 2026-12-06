// DEEP DRIFT — craft.js
// The fleet, and authored ship silhouettes drawn in canvas 2D.
// Local ship space: nose points +x, roughly 44 long x 24 wide at scale 1.
window.DD = window.DD || {};

DD.CRAFT = [
  { name: "KESTREL", role: "surveyor", note: "Expedition flagship — dart hull, long survey boom, scoop keel" },
  { name: "MULE-9", role: "hauler", note: "Sector freight — twin cargo pods on a spine, flies the priced lanes" },
  { name: "FIREFLY", role: "lander", note: "Surface lander — squat hull, four legs, sample dish and drill mast" }
];

DD.drawShip = function (ctx, x, y, angle, scale, kind) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(scale, scale);
  ctx.lineJoin = "round";

  if (kind === "hauler") {
    // Bulky twin-pod hauler: two cargo pods on a spine, bridge forward.
    ctx.fillStyle = "#8a97a5";
    ctx.strokeStyle = "#2b3542";
    ctx.lineWidth = 1.6;
    // pods
    ctx.beginPath(); ctx.rect(-20, -13, 34, 9); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.rect(-20, 4, 34, 9); ctx.fill(); ctx.stroke();
    // pod stripes
    ctx.fillStyle = "#c96f2e";
    ctx.fillRect(-14, -13, 5, 9); ctx.fillRect(-14, 4, 5, 9);
    ctx.fillRect(4, -13, 5, 9); ctx.fillRect(4, 4, 5, 9);
    // spine + bridge
    ctx.fillStyle = "#aeb9c4";
    ctx.beginPath(); ctx.rect(-22, -4, 40, 8); ctx.fill(); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(18, -4); ctx.lineTo(26, 0); ctx.lineTo(18, 4); ctx.closePath();
    ctx.fillStyle = "#d7e3ec"; ctx.fill(); ctx.stroke();
    // bridge window
    ctx.fillStyle = "#54e0ff";
    ctx.beginPath(); ctx.arc(20, 0, 2.2, 0, Math.PI * 2); ctx.fill();
    // engines
    ctx.fillStyle = "#ffb347";
    ctx.fillRect(-24, -11, 3, 5); ctx.fillRect(-24, 6, 3, 5);
    ctx.fillStyle = "rgba(255,150,60,0.35)";
    ctx.beginPath();
    ctx.moveTo(-24, -8.5); ctx.lineTo(-31, -8.5); ctx.lineTo(-24, -6); ctx.closePath(); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-24, 8.5); ctx.lineTo(-31, 8.5); ctx.lineTo(-24, 11); ctx.closePath(); ctx.fill();
  } else if (kind === "lander") {
    // Squat lander: legs down (+y), dish up, drill mast. Drawn upright.
    ctx.strokeStyle = "#2b3542";
    ctx.lineWidth = 1.6;
    // legs
    ctx.strokeStyle = "#7d8a97";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-10, 6); ctx.lineTo(-16, 16); ctx.lineTo(-20, 16);
    ctx.moveTo(10, 6); ctx.lineTo(16, 16); ctx.lineTo(20, 16);
    ctx.moveTo(-3, 8); ctx.lineTo(-5, 16);
    ctx.moveTo(3, 8); ctx.lineTo(5, 16);
    ctx.stroke();
    // hull
    ctx.fillStyle = "#b9c6d2";
    ctx.strokeStyle = "#2b3542";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-14, 6); ctx.lineTo(-11, -6); ctx.lineTo(11, -6); ctx.lineTo(14, 6); ctx.closePath();
    ctx.fill(); ctx.stroke();
    // gold foil band
    ctx.fillStyle = "#d9a441";
    ctx.fillRect(-12.5, 1, 25, 4);
    // window
    ctx.fillStyle = "#54e0ff";
    ctx.beginPath(); ctx.arc(0, -2.5, 3.4, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#2b3542"; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(0, -2.5, 3.4, 0, Math.PI * 2); ctx.stroke();
    // dish mast
    ctx.strokeStyle = "#7d8a97"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-7, -6); ctx.lineTo(-7, -13); ctx.stroke();
    ctx.fillStyle = "#d7e3ec";
    ctx.beginPath(); ctx.ellipse(-7, -15, 6, 3, -0.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // drill mast
    ctx.strokeStyle = "#7d8a97";
    ctx.beginPath(); ctx.moveTo(9, -6); ctx.lineTo(13, -14); ctx.stroke();
    ctx.fillStyle = "#e2574c";
    ctx.beginPath(); ctx.arc(13.5, -15, 2, 0, Math.PI * 2); ctx.fill();
  } else {
    // Surveyor (default): sleek dart with survey boom and scoop keel.
    // engine plume
    ctx.fillStyle = "rgba(84,224,255,0.30)";
    ctx.beginPath();
    ctx.moveTo(-16, -3); ctx.lineTo(-27, 0); ctx.lineTo(-16, 3); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "rgba(180,245,255,0.55)";
    ctx.beginPath();
    ctx.moveTo(-16, -1.6); ctx.lineTo(-22, 0); ctx.lineTo(-16, 1.6); ctx.closePath(); ctx.fill();
    // hull dart
    var g = ctx.createLinearGradient(0, -8, 0, 8);
    g.addColorStop(0, "#e8f2f8");
    g.addColorStop(0.5, "#9fb4c4");
    g.addColorStop(1, "#5d7185");
    ctx.fillStyle = g;
    ctx.strokeStyle = "#22303f";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(24, 0);
    ctx.lineTo(6, -5);
    ctx.lineTo(-14, -8);
    ctx.lineTo(-18, -3);
    ctx.lineTo(-18, 3);
    ctx.lineTo(-14, 8);
    ctx.lineTo(6, 5);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
    // wing fins
    ctx.fillStyle = "#3f9db8";
    ctx.beginPath();
    ctx.moveTo(-8, -4); ctx.lineTo(-18, -12); ctx.lineTo(-13, -3); ctx.closePath(); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-8, 4); ctx.lineTo(-18, 12); ctx.lineTo(-13, 3); ctx.closePath(); ctx.fill();
    // survey boom + dish at the nose
    ctx.strokeStyle = "#cfdce8"; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(24, 0); ctx.lineTo(31, 0); ctx.stroke();
    ctx.fillStyle = "#f5c542";
    ctx.beginPath(); ctx.ellipse(33, 0, 3.4, 5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#22303f"; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.ellipse(33, 0, 3.4, 5, 0, 0, Math.PI * 2); ctx.stroke();
    // cockpit + scoop keel glow
    ctx.fillStyle = "#54e0ff";
    ctx.beginPath(); ctx.ellipse(10, 0, 4.6, 2.4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#2fd8c8";
    ctx.fillRect(-6, 5.5, 12, 2);
  }
  ctx.restore();
};
