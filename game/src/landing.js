// DEEP DRIFT — landing.js
// DD.scenes.surface: FIREFLY down on VESK HOLLOW, the dark Beacon 4 world.
// Layered strata cliffs, lander + rover + drill rig, sampled-site plaques,
// and the discovery banner across the upper third.
window.DD = window.DD || {};
DD.scenes = DD.scenes || {};

DD.scenes.surface = function (ctx) {
  var W = 1280, H = 720;

  // — Sky: volcanic dusk gradient + ember haze —
  var sky = ctx.createLinearGradient(0, 0, 0, 520);
  sky.addColorStop(0, "#12060f");
  sky.addColorStop(0.45, "#33101f");
  sky.addColorStop(0.8, "#5c2318");
  sky.addColorStop(1, "#7a3418");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);
  DD.drawStarfield(ctx, W, 300, 0.5);

  // Big low ringed planet hanging in the sky — VESK PRIME, watching.
  ctx.globalAlpha = 0.92;
  DD.paintBody(ctx, { id: "vesk-prime", kind: "ringed" }, 1080, 252, 64);
  ctx.globalAlpha = 1;
  ctx.font = "bold 12px 'Segoe UI', Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.fillStyle = "rgba(255,217,150,0.75)";
  ctx.fillText("VESK PRIME — BEACON 2, LIT", 1080, 338);
  // Small ember moon
  DD.paintBody(ctx, { id: "hollow-moon", kind: "barren" }, 150, 238, 24);

  // — Background strata cliffs —
  var strata = ["#2a1218", "#38161c", "#46201e", "#55261c"];
  for (var layer = 0; layer < 4; layer++) {
    ctx.fillStyle = strata[layer];
    ctx.beginPath();
    var baseY = 330 + layer * 42;
    ctx.moveTo(0, baseY);
    var rngL = DD.makeRng(900 + layer);
    for (var sx = 0; sx <= W; sx += 80) {
      ctx.lineTo(sx, baseY - rngL() * 46 + layer * 8);
    }
    ctx.lineTo(W, 520); ctx.lineTo(0, 520);
    ctx.closePath(); ctx.fill();
    // strata seams
    ctx.strokeStyle = "rgba(255,150,80,0.13)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, baseY + 16);
    for (var sx2 = 0; sx2 <= W; sx2 += 110) ctx.lineTo(sx2, baseY + 16 + Math.sin(sx2 * 0.01 + layer) * 5);
    ctx.stroke();
  }

  // — Extra ridge silhouette layer with a thin lava-glow crack —
  ctx.fillStyle = "#200d12";
  ctx.beginPath();
  ctx.moveTo(0, 520);
  var ridgeRng = DD.makeRng(4242);
  for (var rdx = 0; rdx <= W; rdx += 90) {
    ctx.lineTo(rdx, 468 - ridgeRng() * 34 + Math.sin(rdx * 0.006) * 10);
  }
  ctx.lineTo(W, 520); ctx.lineTo(0, 520);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#ff7a2e";
  ctx.shadowColor = "#ff5a1e";
  ctx.shadowBlur = 7;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(120, 486); ctx.lineTo(260, 478); ctx.lineTo(390, 490); ctx.lineTo(520, 480);
  ctx.stroke();
  ctx.shadowBlur = 0;

  // — Ground: basalt plain with strata lines and glowing lava cracks —
  var ground = ctx.createLinearGradient(0, 500, 0, H);
  ground.addColorStop(0, "#3d1d16");
  ground.addColorStop(1, "#180b09");
  ctx.fillStyle = ground;
  ctx.fillRect(0, 500, W, H - 500);
  ctx.strokeStyle = "rgba(0,0,0,0.35)";
  ctx.lineWidth = 2;
  for (var gl = 0; gl < 5; gl++) {
    ctx.beginPath();
    ctx.moveTo(0, 528 + gl * 42);
    ctx.lineTo(W, 520 + gl * 46);
    ctx.stroke();
  }
  var crackRng = DD.makeRng(31337);
  ctx.strokeStyle = "#ff7a2e";
  ctx.shadowColor = "#ff5a1e";
  ctx.shadowBlur = 9;
  ctx.lineWidth = 2.2;
  for (var ck = 0; ck < 6; ck++) {
    var cx0 = 60 + crackRng() * 1140, cy0 = 545 + crackRng() * 130;
    ctx.beginPath(); ctx.moveTo(cx0, cy0);
    ctx.lineTo(cx0 + (crackRng() - 0.5) * 90, cy0 + (crackRng() - 0.5) * 26);
    ctx.lineTo(cx0 + (crackRng() - 0.5) * 150, cy0 + (crackRng() - 0.5) * 34);
    ctx.stroke();
  }
  ctx.shadowBlur = 0;
  // scattered rocks
  var rockRng = DD.makeRng(777);
  ctx.fillStyle = "#241210";
  for (var rk = 0; rk < 26; rk++) {
    var rx = rockRng() * W, ry = 540 + rockRng() * 160, rs = 3 + rockRng() * 10;
    ctx.beginPath();
    ctx.moveTo(rx - rs, ry); ctx.lineTo(rx - rs * 0.3, ry - rs * 0.8);
    ctx.lineTo(rx + rs * 0.6, ry - rs * 0.5); ctx.lineTo(rx + rs, ry);
    ctx.closePath(); ctx.fill();
  }

  // — Midground dressing: crystal / rock clusters filling the plain —
  var clusterAt = function (cx3, cy3, s3) {
    ctx.fillStyle = "#17100d";
    ctx.beginPath();
    ctx.moveTo(cx3 - 34 * s3, cy3); ctx.lineTo(cx3 - 12 * s3, cy3 - 14 * s3);
    ctx.lineTo(cx3 + 8 * s3, cy3 - 8 * s3); ctx.lineTo(cx3 + 30 * s3, cy3);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "rgba(47,216,200,0.8)";
    var shards = [[-16, 15], [0, 24], [15, 12]];
    for (var sh = 0; sh < shards.length; sh++) {
      var shx = cx3 + shards[sh][0] * s3, shy = cy3, shh = shards[sh][1] * s3;
      ctx.beginPath();
      ctx.moveTo(shx - shh * 0.32, shy); ctx.lineTo(shx, shy - shh); ctx.lineTo(shx + shh * 0.32, shy);
      ctx.closePath(); ctx.fill();
    }
  };
  clusterAt(168, 548, 1.1);
  clusterAt(764, 528, 0.85);
  clusterAt(1032, 556, 1.2);

  // — FIREFLY lander on its pad of scorched basalt (scaled ~1.5x) —
  ctx.fillStyle = "rgba(0,0,0,0.4)";
  ctx.beginPath(); ctx.ellipse(395, 512, 150, 16, 0, 0, Math.PI * 2); ctx.fill();
  DD.drawShip(ctx, 395, 462, 0, 3.15, "lander");
  ctx.font = "bold 14px 'Segoe UI', Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.fillStyle = "#ffd9a0";
  ctx.fillText("FIREFLY — LANDED SOL 266", 395, 540);

  // — Rover with sample arm, midground (scaled ~1.5x) —
  ctx.save();
  ctx.translate(580, 548);
  ctx.scale(1.5, 1.5);
  ctx.fillStyle = "rgba(0,0,0,0.4)";
  ctx.beginPath(); ctx.ellipse(0, 16, 62, 8, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#aeb9c4";
  ctx.strokeStyle = "#2b3542"; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.rect(-34, -12, 68, 22); ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#d9a441";
  ctx.fillRect(-34, -4, 68, 6);
  ctx.fillStyle = "#1c2733"; // wheels
  var wx = [-24, 0, 24];
  for (var wi = 0; wi < 3; wi++) {
    ctx.beginPath(); ctx.arc(wx[wi], 14, 8, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#7d8a97"; ctx.stroke();
  }
  // mast + camera
  ctx.strokeStyle = "#7d8a97"; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(-22, -12); ctx.lineTo(-22, -30); ctx.stroke();
  ctx.fillStyle = "#54e0ff";
  ctx.fillRect(-29, -36, 14, 7);
  // sample arm reaching to a glowing crystal
  ctx.strokeStyle = "#cfdce8"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(30, -6); ctx.lineTo(52, 4); ctx.lineTo(66, 12); ctx.stroke();
  ctx.restore();
  ctx.fillStyle = "#7fe8ff";
  ctx.beginPath();
  ctx.moveTo(667, 572); ctx.lineTo(679, 536); ctx.lineTo(691, 572); ctx.closePath(); ctx.fill();
  ctx.font = "bold 12.5px 'Segoe UI', Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.fillStyle = "rgba(220,240,250,0.85)";
  ctx.fillText("ROVER 'CRICKET' — SAMPLE ARM DEPLOYED", 580, 606);

  // — Drill rig with progress ring (scaled ~1.5x) —
  ctx.save();
  ctx.translate(905, 520);
  ctx.scale(1.5, 1.5);
  ctx.fillStyle = "rgba(0,0,0,0.4)";
  ctx.beginPath(); ctx.ellipse(0, 34, 74, 9, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#8a97a5"; ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-30, 34); ctx.lineTo(0, -52); ctx.lineTo(30, 34);
  ctx.moveTo(-16, 6); ctx.lineTo(16, 6);
  ctx.stroke();
  ctx.strokeStyle = "#59636e"; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(0, -52); ctx.lineTo(0, 30); ctx.stroke();
  ctx.fillStyle = "#e2574c";
  ctx.fillRect(-14, -64, 28, 12);
  // progress ring at 68%
  ctx.strokeStyle = "rgba(160,210,235,0.3)";
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(58, -18, 24, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = "#f5c542";
  ctx.beginPath(); ctx.arc(58, -18, 24, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * 0.68); ctx.stroke();
  ctx.font = "bold 14px 'Segoe UI', Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.fillStyle = "#ffd968";
  ctx.fillText("68%", 58, -13);
  ctx.restore();
  ctx.font = "bold 12.5px 'Segoe UI', Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.fillStyle = "#ffd9a0";
  ctx.fillText("CORE SAMPLE 68% — DEPTH 41 M", 905, 606);

  // — Beacon 4 pylon, dark, waiting (right foreground, scaled ~1.5x) —
  ctx.save();
  ctx.translate(1150, 520);
  ctx.scale(1.5, 1.5);
  ctx.fillStyle = "#20242c";
  ctx.fillRect(-7, -96, 14, 96);
  ctx.fillStyle = "#2c313a";
  ctx.beginPath(); ctx.moveTo(-26, 0); ctx.lineTo(26, 0); ctx.lineTo(12, -14); ctx.lineTo(-12, -14); ctx.closePath(); ctx.fill();
  ctx.save(); ctx.translate(0, -112); ctx.rotate(Math.PI / 4);
  ctx.fillStyle = "rgba(224,90,122,0.85)";
  ctx.fillRect(-11, -11, 22, 22);
  ctx.restore();
  ctx.strokeStyle = "rgba(224,90,122,0.5)";
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(0, -112, 26, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
  ctx.font = "bold 12.5px 'Segoe UI', Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.fillStyle = "#ff8fa5";
  ctx.fillText("BEACON 4 — DARK · KEY REQUIRED", 1150, 606);

  // — Foreground silhouettes: rocks + teal crystals, bottom corners.
  // Drawn BEFORE the plaques, so the opaque plaque panels always sit on
  // top and no silhouette can cover plaque text.
  ctx.fillStyle = "#0a0508";
  ctx.beginPath();
  ctx.moveTo(0, 720); ctx.lineTo(0, 668); ctx.lineTo(46, 640); ctx.lineTo(88, 676); ctx.lineTo(140, 656); ctx.lineTo(190, 720);
  ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(1280, 720); ctx.lineTo(1280, 660); ctx.lineTo(1236, 636); ctx.lineTo(1196, 678); ctx.lineTo(1148, 652); ctx.lineTo(1108, 720);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "rgba(47,216,200,0.75)";
  var crys = [[58, 664, 20], [76, 672, 13], [1218, 660, 24], [1198, 674, 14]];
  for (var cy = 0; cy < crys.length; cy++) {
    var c = crys[cy];
    ctx.beginPath();
    ctx.moveTo(c[0] - c[2] * 0.4, c[1]);
    ctx.lineTo(c[0], c[1] - c[2]);
    ctx.lineTo(c[0] + c[2] * 0.4, c[1]);
    ctx.closePath(); ctx.fill();
  }

  // — Sampled-site plaques (4 across, all text padded inside the canvas) —
  var plaques = [
    { x: 26, w: 300, t: "SITE 1 ✓ BASALT", s: "Dense, young flow — pad approved" },
    { x: 340, w: 300, t: "SITE 2 ✓ SULPHUR", s: "Crust assay: 14% — trade grade" },
    { x: 654, w: 300, t: "SITE 3 — DRILLING…", s: "Key fragment signature at 41 m" },
    { x: 968, w: 286, t: "SITES 4–5 — EAST RIDGE", s: "Unsurveyed — pylon ready" }
  ];
  for (var pq = 0; pq < plaques.length; pq++) {
    var P = plaques[pq];
    ctx.fillStyle = "#070f1a";
    ctx.fillRect(P.x, 622, P.w, 62);
    ctx.strokeStyle = (pq === 2 || pq === 3) ? "rgba(245,197,66,0.75)" : "rgba(47,216,200,0.55)";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(P.x + 0.5, 622.5, P.w - 1, 61);
    ctx.textAlign = "left";
    ctx.font = "bold 15.5px 'Segoe UI', Arial, sans-serif";
    ctx.fillStyle = (pq === 2 || pq === 3) ? "#ffd968" : "#7fe8d8";
    ctx.fillText(P.t, P.x + 12, 646);
    ctx.font = "12.5px 'Segoe UI', Arial, sans-serif";
    ctx.fillStyle = "rgba(215,232,244,0.85)";
    ctx.fillText(P.s, P.x + 12, 668);
  }

  // — Discovery banner across the upper third —
  var banG = ctx.createLinearGradient(0, 108, 0, 164);
  banG.addColorStop(0, "rgba(60,42,6,0.95)");
  banG.addColorStop(1, "rgba(30,22,4,0.95)");
  ctx.fillStyle = banG;
  ctx.fillRect(0, 108, W, 56);
  ctx.strokeStyle = "rgba(245,197,66,0.85)";
  ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(0, 108.5); ctx.lineTo(W, 108.5); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, 163.5); ctx.lineTo(W, 163.5); ctx.stroke();
  ctx.font = "bold 20px 'Segoe UI', Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.fillStyle = "#ffd968";
  ctx.fillText("DISCOVERY — BEACON KEY FRAGMENT: BEACON 4 CHARTED (+1 LANE REVEALED)", W / 2, 143);

  DD.drawHUD(ctx);
};
