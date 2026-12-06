// DEEP DRIFT — scan.js
// DD.scenes.scan: orbit scan of VESK PRIME, the ringed beacon giant.
// The planet fills the left of the frame; the scan pulse is frozen small
// and saturated around it; the readout panel carries the numbers.
window.DD = window.DD || {};
DD.scenes = DD.scenes || {};

DD.scenes.scan = function (ctx) {
  var W = 1280, H = 720;
  ctx.fillStyle = DD.PAL.bg;
  ctx.fillRect(0, 0, W, H);
  DD.drawNebula(ctx, W, H);
  DD.drawStarfield(ctx, W, H, 0.7);

  var px = 395, py = 425, pr = 185;
  var prime = DD.bodyById("vesk-prime");

  // Scan pulse: soft disc + double ring + radial ticks, frozen mid-pulse.
  var pulse = ctx.createRadialGradient(px, py, pr * 0.6, px, py, pr * 1.45);
  pulse.addColorStop(0, "rgba(47,216,200,0)");
  pulse.addColorStop(0.78, "rgba(47,216,200,0.10)");
  pulse.addColorStop(0.92, "rgba(47,216,200,0.30)");
  pulse.addColorStop(1, "rgba(47,216,200,0)");
  ctx.fillStyle = pulse;
  ctx.beginPath(); ctx.arc(px, py, pr * 1.45, 0, Math.PI * 2); ctx.fill();

  // Two moons in orbit
  DD.paintBody(ctx, { id: "vesk-moon-a", kind: "ice" }, 668, 232, 21);
  DD.paintBody(ctx, { id: "vesk-moon-b", kind: "barren" }, 128, 196, 14);
  ctx.font = "bold 12px 'Segoe UI', Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.fillStyle = "rgba(200,225,245,0.8)";
  // Label above the moon, clear of VESK PRIME's ring plane.
  ctx.fillText("VESK PRIME II", 668, 198);
  ctx.fillText("THE PENNY MOON", 128, 222);

  // The planet itself
  DD.paintBody(ctx, prime, px, py, pr);

  // Scan rings + ticks (drawn over the planet, tight and bright)
  ctx.strokeStyle = "rgba(47,216,200,0.95)";
  ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.arc(px, py, pr + 14, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = "rgba(47,216,200,0.55)";
  ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.arc(px, py, pr + 26, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = "rgba(47,216,200,0.8)";
  for (var t = 0; t < 36; t++) {
    var a = t / 36 * Math.PI * 2;
    var long = t % 9 === 0;
    var r1 = pr + 14, r2 = pr + (long ? 40 : 30);
    ctx.lineWidth = long ? 2.5 : 1.2;
    ctx.beginPath();
    ctx.moveTo(px + Math.cos(a) * r1, py + Math.sin(a) * r1);
    ctx.lineTo(px + Math.cos(a) * r2, py + Math.sin(a) * r2);
    ctx.stroke();
  }
  // Highlighted sweep wedge, frozen
  ctx.fillStyle = "rgba(245,197,66,0.13)";
  ctx.beginPath();
  ctx.moveTo(px, py);
  ctx.arc(px, py, pr + 26, -0.9, -0.35);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(245,197,66,0.9)";
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + Math.cos(-0.35) * (pr + 26), py + Math.sin(-0.35) * (pr + 26)); ctx.stroke();

  // Beacon glyph marker on the limb
  ctx.save();
  ctx.translate(px + pr * 0.55, py - pr * 0.62);
  ctx.rotate(Math.PI / 4);
  ctx.fillStyle = "#f5c542";
  ctx.fillRect(-7, -7, 14, 14);
  ctx.restore();
  ctx.font = "bold 13px 'Segoe UI', Arial, sans-serif";
  ctx.textAlign = "left";
  ctx.fillStyle = "#ffd968";
  ctx.fillText("BEACON 2 — LIT", px + pr * 0.55 + 16, py - pr * 0.62 + 4);

  // KESTREL holding orbit, top-left of the planet
  DD.drawShip(ctx, 148, 330, 0.35, 1.15, "surveyor");
  ctx.font = "bold 13px 'Segoe UI', Arial, sans-serif";
  ctx.fillStyle = "#aef3ff";
  ctx.fillText("KESTREL — ORBIT 4", 108, 306);

  // — Readout panel —
  var top = DD.panel(ctx, 796, 116, 468, 588, "SCAN — VESK PRIME");
  var x = 820, y = top + 26;
  ctx.textAlign = "left";
  ctx.font = "bold 17px 'Segoe UI', Arial, sans-serif";
  ctx.fillStyle = DD.PAL.ink;
  ctx.fillText("RINGED GAS GIANT · BEACON 2 ORBIT", x, y); y += 22;
  ctx.font = "13.5px 'Segoe UI', Arial, sans-serif";
  ctx.fillStyle = DD.PAL.muted;
  ctx.fillText("THE PALE REACH · MASS 1.9 JOVIAN · RINGS: 3 MAJOR, 11 MINOR", x, y); y += 30;

  ctx.font = "bold 14px 'Segoe UI', Arial, sans-serif";
  ctx.fillStyle = DD.PAL.teal;
  ctx.fillText("ATMOSPHERE COMPOSITION", x, y); y += 10;
  var comp = [
    { n: "HYDROGEN", v: 71, c: "#54e0ff" },
    { n: "HELIUM", v: 22, c: "#2fd8c8" },
    { n: "METHANE", v: 4, c: "#9a7fd4" },
    { n: "EXOTICS", v: 3, c: "#f5c542" }
  ];
  for (var i = 0; i < comp.length; i++) {
    var c = comp[i];
    ctx.font = "bold 13.5px 'Segoe UI', Arial, sans-serif";
    ctx.fillStyle = DD.PAL.ink;
    ctx.fillText(c.n, x, y + 15);
    DD.bar(ctx, x + 108, y, 240, 17, c.v / 100, c.c);
    ctx.font = "bold 16px 'Segoe UI', Arial, sans-serif";
    ctx.fillStyle = c.c;
    ctx.fillText(c.v + "%", x + 360, y + 15);
    y += 27;
  }
  y += 8;

  // Anomaly callout: "87%" sits right-aligned on the title line; the
  // sentence wraps to the full box width on the line below — no overlap.
  ctx.fillStyle = "rgba(245,197,66,0.12)";
  ctx.fillRect(x - 6, y - 4, 428, 76);
  ctx.strokeStyle = "rgba(245,197,66,0.65)";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(x - 5.5, y - 3.5, 427, 75);
  ctx.font = "bold 14px 'Segoe UI', Arial, sans-serif";
  ctx.fillStyle = DD.PAL.gold;
  ctx.fillText("ANOMALY: BEACON RESONANCE", x + 6, y + 18);
  ctx.font = "bold 20px 'Segoe UI', Arial, sans-serif";
  ctx.textAlign = "right";
  ctx.fillText("87%", x + 416, y + 19);
  ctx.textAlign = "left";
  ctx.font = "13px 'Segoe UI', Arial, sans-serif";
  ctx.fillStyle = DD.PAL.ink;
  var anomWords = "Ring harmonics match Beacon 4's key — the chain is listening.".split(" ");
  var anomLine = "", anomY = y + 44;
  for (var aw = 0; aw < anomWords.length; aw++) {
    var anomTest = anomLine ? anomLine + " " + anomWords[aw] : anomWords[aw];
    if (ctx.measureText(anomTest).width > 410 && anomLine) {
      ctx.fillText(anomLine, x + 6, anomY);
      anomY += 17;
      anomLine = anomWords[aw];
    } else {
      anomLine = anomTest;
    }
  }
  if (anomLine) ctx.fillText(anomLine, x + 6, anomY);
  y += 94;

  ctx.font = "bold 15px 'Segoe UI', Arial, sans-serif";
  ctx.fillStyle = DD.PAL.teal;
  ctx.fillText("SKIM YIELD: ", x, y);
  ctx.fillStyle = DD.PAL.ink;
  ctx.fillText("120 FUEL / PASS", x + ctx.measureText("SKIM YIELD: ").width, y);
  y += 22;
  ctx.font = "13.5px 'Segoe UI', Arial, sans-serif";
  ctx.fillStyle = DD.PAL.muted;
  ctx.fillText("Scoop of the Deep fitted: yield already includes +40%.", x, y); y += 28;

  ctx.font = "bold 14px 'Segoe UI', Arial, sans-serif";
  ctx.fillStyle = DD.PAL.teal;
  ctx.fillText("SURVEY SITES — 2 CHARTED", x, y); y += 21;
  ctx.font = "13.5px 'Segoe UI', Arial, sans-serif";
  var sites = [
    "SITE A — SHEPHERD GAP · clean scoop lane, no debris",
    "SITE B — STORM EYE · beacon resonance source, rich exotics",
    "RING PLANE — 11 minor rings, ice assay pending",
    "MOONS — VESK PRIME II (ice) · THE PENNY MOON (barren)"
  ];
  for (var s = 0; s < sites.length; s++) {
    ctx.fillStyle = DD.PAL.ink;
    ctx.fillText(sites[s], x, y);
    y += 20;
  }
  y += 10;
  ctx.font = "bold 13.5px 'Segoe UI', Arial, sans-serif";
  ctx.fillStyle = DD.PAL.muted;
  ctx.fillText("GRAVITY 2.4g · NO SURFACE · ORBITAL SURVEY ONLY", x, y);

  DD.drawHUD(ctx);
};
