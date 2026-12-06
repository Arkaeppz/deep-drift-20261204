// DEEP DRIFT — render.js
// Shared canvas painters: starfield, nebula, per-kind body painting,
// console panels and segmented bars. Planets are painted as PLACES —
// bands, storms, rings, lava cracks, craters — never plain circles.
window.DD = window.DD || {};

DD.PAL = {
  bg: "#050a14",
  ink: "#dfeaf2",
  muted: "#8fa8bb",
  teal: "#2fd8c8",
  cyan: "#54e0ff",
  gold: "#f5c542",
  red: "#e05a7a",
  panel: "#070f1a",
  panelEdge: "rgba(84,224,255,0.35)"
};

DD.drawStarfield = function (ctx, w, h, density) {
  var rng = DD.makeRng(777001);
  var n = Math.floor(w * h / 9000 * (density || 1));
  for (var i = 0; i < n; i++) {
    var x = rng() * w, y = rng() * h;
    var s = rng();
    var r = s < 0.85 ? 1 : (s < 0.97 ? 1.6 : 2.4);
    var a = 0.25 + rng() * 0.65;
    ctx.fillStyle = "rgba(220,238,255," + a.toFixed(3) + ")";
    ctx.fillRect(x, y, r, r);
    if (s >= 0.97) { // bright star: cross sparkle
      ctx.fillStyle = "rgba(220,238,255,0.35)";
      ctx.fillRect(x - 3, y + 0.5, 8, 1);
      ctx.fillRect(x + 0.5, y - 3, 1, 8);
    }
  }
  // A few bright named stars, labelled on the map.
  var named = [
    { x: w * 0.115, y: h * 0.135, n: "VEIL" },
    { x: w * 0.565, y: h * 0.085, n: "AUNT SORREL" },
    { x: w * 0.845, y: h * 0.60, n: "KESTREL'S EYE" }
  ];
  ctx.textAlign = "left";
  for (var j = 0; j < named.length; j++) {
    var st = named[j];
    ctx.fillStyle = "rgba(255,244,200,0.95)";
    ctx.beginPath(); ctx.arc(st.x, st.y, 2.4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "rgba(255,244,200,0.30)";
    ctx.beginPath(); ctx.arc(st.x, st.y, 6, 0, Math.PI * 2); ctx.fill();
    ctx.font = "10px 'Segoe UI', Arial, sans-serif";
    ctx.fillStyle = "rgba(230,230,190,0.55)";
    ctx.fillText(st.n, st.x + 9, st.y + 3);
  }
};

DD.drawNebula = function (ctx, w, h) {
  // Layered soft clouds in the sector hues — teal, blue-grey, violet, rim red.
  var clouds = [
    { x: w * 0.20, y: h * 0.45, r: w * 0.30, c: "47,216,200", a: 0.10 },
    { x: w * 0.46, y: h * 0.42, r: w * 0.34, c: "127,168,201", a: 0.09 },
    { x: w * 0.70, y: h * 0.40, r: w * 0.30, c: "154,127,212", a: 0.10 },
    { x: w * 0.90, y: h * 0.55, r: w * 0.26, c: "224,90,122", a: 0.09 },
    { x: w * 0.55, y: h * 0.80, r: w * 0.36, c: "40,90,160", a: 0.08 },
    { x: w * 0.12, y: h * 0.12, r: w * 0.18, c: "245,197,66", a: 0.05 }
  ];
  for (var i = 0; i < clouds.length; i++) {
    var c = clouds[i];
    var g = ctx.createRadialGradient(c.x, c.y, 0, c.x, c.y, c.r);
    g.addColorStop(0, "rgba(" + c.c + "," + c.a + ")");
    g.addColorStop(0.6, "rgba(" + c.c + "," + (c.a * 0.45) + ")");
    g.addColorStop(1, "rgba(" + c.c + ",0)");
    ctx.fillStyle = g;
    ctx.fillRect(c.x - c.r, c.y - c.r, c.r * 2, c.r * 2);
  }
};

// Console panel with a title strip. Returns the inner top y for content.
DD.panel = function (ctx, x, y, w, h, title) {
  ctx.save();
  ctx.fillStyle = DD.PAL.panel;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = DD.PAL.panelEdge;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
  ctx.fillStyle = "rgba(84,224,255,0.10)";
  ctx.fillRect(x, y, w, 26);
  ctx.strokeStyle = "rgba(84,224,255,0.25)";
  ctx.beginPath(); ctx.moveTo(x, y + 26.5); ctx.lineTo(x + w, y + 26.5); ctx.stroke();
  ctx.font = "bold 14px 'Segoe UI', Arial, sans-serif";
  ctx.textAlign = "left";
  ctx.fillStyle = DD.PAL.cyan;
  ctx.fillText(title, x + 12, y + 18);
  ctx.restore();
  return y + 26;
};

// Segmented bar: dark track, filled segments, thin frame.
DD.bar = function (ctx, x, y, w, h, frac, color) {
  ctx.save();
  var f = Math.max(0, Math.min(1, frac));
  ctx.fillStyle = "rgba(10,22,36,0.95)";
  ctx.fillRect(x, y, w, h);
  var segs = Math.max(4, Math.floor(w / 14));
  var sw = w / segs;
  var lit = Math.round(f * segs);
  ctx.fillStyle = color;
  for (var i = 0; i < lit; i++) {
    ctx.fillRect(x + i * sw + 1, y + 2, sw - 2, h - 4);
  }
  ctx.strokeStyle = "rgba(160,210,235,0.5)";
  ctx.lineWidth = 1;
  ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
  ctx.restore();
};

// — Body painting ————————————————————————————————————————————————
// paintBody(ctx, body, cx, cy, r): draws body.kind as a place at any size.
// Variation comes from a per-id hash rng, so every body is stable.

function clipDisc(ctx, cx, cy, r) {
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.clip();
}
function shadeDisc(ctx, cx, cy, r) {
  var g = ctx.createRadialGradient(cx - r * 0.35, cy - r * 0.35, r * 0.1, cx, cy, r * 1.05);
  g.addColorStop(0, "rgba(255,255,255,0.20)");
  g.addColorStop(0.55, "rgba(255,255,255,0)");
  g.addColorStop(1, "rgba(0,0,10,0.45)");
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
}
function rimLight(ctx, cx, cy, r, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(1, r * 0.045);
  ctx.beginPath(); ctx.arc(cx, cy, r - ctx.lineWidth * 0.5, 0, Math.PI * 2); ctx.stroke();
}
function bands(ctx, cx, cy, r, colors, rng, storm) {
  var y = -r;
  var i = 0;
  while (y < r) {
    var bh = r * (0.14 + rng() * 0.16);
    ctx.fillStyle = colors[i % colors.length];
    ctx.fillRect(cx - r, cy + y, r * 2, bh + 1);
    y += bh; i++;
  }
  if (storm) {
    ctx.fillStyle = storm;
    ctx.beginPath();
    ctx.ellipse(cx + r * 0.32, cy + r * 0.22, r * 0.30, r * 0.17, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.35)";
    ctx.beginPath();
    ctx.ellipse(cx + r * 0.32, cy + r * 0.22, r * 0.16, r * 0.08, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}
function ringSystem(ctx, cx, cy, r, back) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-0.32);
  ctx.scale(1, 0.34);
  var widths = [1.55, 1.78, 2.02];
  var cols = back
    ? ["rgba(190,200,215,0.28)", "rgba(220,228,238,0.22)", "rgba(160,175,195,0.18)"]
    : ["rgba(205,218,232,0.75)", "rgba(235,242,250,0.6)", "rgba(170,188,208,0.5)"];
  for (var i = 0; i < widths.length; i++) {
    ctx.strokeStyle = cols[i];
    ctx.lineWidth = r * 0.10;
    ctx.beginPath(); ctx.arc(0, 0, r * widths[i], 0, Math.PI * 2); ctx.stroke();
  }
  ctx.restore();
}

DD.paintBody = function (ctx, body, cx, cy, r) {
  var rng = DD.hashRng(body.id || body.kind);
  var kind = body.kind;
  ctx.save();

  if (kind === "ringed") ringSystem(ctx, cx, cy, r, true);

  if (kind === "comet") {
    // Tail first, streaming up-left, then the bright head.
    var tg = ctx.createLinearGradient(cx, cy, cx - r * 5.2, cy - r * 2.6);
    tg.addColorStop(0, "rgba(160,240,255,0.55)");
    tg.addColorStop(1, "rgba(160,240,255,0)");
    ctx.fillStyle = tg;
    ctx.beginPath();
    ctx.moveTo(cx, cy - r * 0.7);
    ctx.lineTo(cx - r * 5.2, cy - r * 2.9);
    ctx.lineTo(cx - r * 5.2, cy - r * 2.2);
    ctx.lineTo(cx, cy + r * 0.7);
    ctx.closePath(); ctx.fill();
    var hg = ctx.createRadialGradient(cx, cy, 0, cx, cy, r * 1.7);
    hg.addColorStop(0, "rgba(235,252,255,0.95)");
    hg.addColorStop(0.35, "rgba(170,230,250,0.75)");
    hg.addColorStop(1, "rgba(170,230,250,0)");
    ctx.fillStyle = hg;
    ctx.beginPath(); ctx.arc(cx, cy, r * 1.7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#eafcff";
    ctx.beginPath(); ctx.arc(cx, cy, r * 0.62, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    return;
  }

  if (kind === "anomaly") {
    var ag = ctx.createRadialGradient(cx, cy, 0, cx, cy, r * 1.9);
    ag.addColorStop(0, "rgba(200,140,255,0.5)");
    ag.addColorStop(0.5, "rgba(140,90,220,0.22)");
    ag.addColorStop(1, "rgba(140,90,220,0)");
    ctx.fillStyle = ag;
    ctx.beginPath(); ctx.arc(cx, cy, r * 1.9, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "rgba(215,170,255,0.85)";
    for (var s = 0; s < 3; s++) {
      ctx.lineWidth = Math.max(1.2, r * 0.07) - s * 0.4;
      ctx.beginPath();
      ctx.arc(cx, cy, r * (0.35 + s * 0.3), rng() * 2, rng() * 2 + 3.6);
      ctx.stroke();
    }
    ctx.fillStyle = "#f2e6ff";
    ctx.beginPath(); ctx.arc(cx, cy, r * 0.16, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    return;
  }

  if (kind === "station") {
    // Ring station: torus, spokes, hub, dock lights, docked traffic.
    ctx.strokeStyle = "#aeb9c4";
    ctx.lineWidth = Math.max(2, r * 0.22);
    ctx.beginPath(); ctx.arc(cx, cy, r * 0.78, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = "#6d7c8c";
    ctx.lineWidth = Math.max(1, r * 0.09);
    for (var sp = 0; sp < 4; sp++) {
      var a = sp * Math.PI / 2 + 0.4;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(a) * r * 0.78, cy + Math.sin(a) * r * 0.78);
      ctx.stroke();
    }
    ctx.fillStyle = "#d7e3ec";
    ctx.beginPath(); ctx.arc(cx, cy, r * 0.30, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#54e0ff";
    ctx.beginPath(); ctx.arc(cx, cy, r * 0.14, 0, Math.PI * 2); ctx.fill();
    for (var d = 0; d < 10; d++) {
      var da = d / 10 * Math.PI * 2;
      ctx.fillStyle = d % 2 ? "#f5c542" : "#2fd8c8";
      ctx.beginPath();
      ctx.arc(cx + Math.cos(da) * r * 0.78, cy + Math.sin(da) * r * 0.78, Math.max(1, r * 0.07), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    return;
  }

  if (kind === "derelict") {
    // Broken hull arc with a gap, drifting debris, one dying light.
    ctx.strokeStyle = "#7d8894";
    ctx.lineWidth = Math.max(2, r * 0.26);
    ctx.beginPath(); ctx.arc(cx, cy, r * 0.72, 0.5, 4.4); ctx.stroke();
    ctx.strokeStyle = "#59636e";
    ctx.beginPath(); ctx.arc(cx, cy, r * 0.72, 4.9, 6.0); ctx.stroke();
    ctx.fillStyle = "#454f59";
    ctx.fillRect(cx - r * 0.2, cy - r * 0.14, r * 0.5, r * 0.28);
    for (var db = 0; db < 7; db++) {
      ctx.fillStyle = "rgba(150,160,170,0.8)";
      ctx.fillRect(cx + (rng() - 0.5) * r * 2.6, cy + (rng() - 0.5) * r * 2.6, Math.max(1.5, r * 0.1), Math.max(1.5, r * 0.07));
    }
    ctx.fillStyle = "#ff5a4c";
    ctx.beginPath(); ctx.arc(cx + r * 0.45, cy - r * 0.5, Math.max(1.4, r * 0.09), 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    return;
  }

  // — Spherical bodies —
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
  var base = {
    "gas-giant": "#b0763a", "ringed": "#c9a35a", "ocean": "#1c5f9e",
    "desert": "#c98d4b", "jungle": "#2e7d46", "volcanic": "#3a2a30",
    "ice": "#cfe6f2", "barren": "#8d8578"
  }[kind] || "#888888";
  ctx.fillStyle = base;
  ctx.fill();
  clipDisc(ctx, cx, cy, r);

  if (kind === "gas-giant" || kind === "ringed") {
    bands(ctx, cx, cy, r,
      kind === "gas-giant"
        ? ["#c98a4a", "#a5662f", "#e0aa63", "#8a4f24", "#d99a52", "#b0763a"]
        : ["#d9b878", "#b8934e", "#ecd096", "#a37c3c", "#cfa75e"],
      rng, kind === "gas-giant" ? "#e2574c" : "#8a5a2a");
  } else if (kind === "ocean") {
    var og = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.3, r * 0.2, cx, cy, r);
    og.addColorStop(0, "#3f8fd2"); og.addColorStop(1, "#123f6e");
    ctx.fillStyle = og; ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
    ctx.fillStyle = "rgba(64,160,110,0.85)"; // continents
    for (var c1 = 0; c1 < 4; c1++) {
      ctx.beginPath();
      ctx.ellipse(cx + (rng() - 0.5) * r * 1.2, cy + (rng() - 0.5) * r * 1.1, r * (0.18 + rng() * 0.2), r * (0.12 + rng() * 0.14), rng() * 3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = "rgba(255,255,255,0.5)"; // cloud swirls
    ctx.lineWidth = Math.max(1, r * 0.06);
    for (var c2 = 0; c2 < 4; c2++) {
      ctx.beginPath();
      ctx.arc(cx + (rng() - 0.5) * r, cy + (rng() - 0.5) * r, r * (0.2 + rng() * 0.3), rng() * 3, rng() * 3 + 2.2);
      ctx.stroke();
    }
    ctx.fillStyle = "rgba(255,255,255,0.9)"; // polar cap
    ctx.beginPath(); ctx.ellipse(cx, cy - r * 0.92, r * 0.42, r * 0.16, 0, 0, Math.PI * 2); ctx.fill();
  } else if (kind === "desert") {
    var dg = ctx.createLinearGradient(cx, cy - r, cx, cy + r);
    dg.addColorStop(0, "#e0aa63"); dg.addColorStop(1, "#9c662e");
    ctx.fillStyle = dg; ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
    ctx.strokeStyle = "rgba(120,70,25,0.55)"; // dune shading
    ctx.lineWidth = Math.max(1, r * 0.05);
    for (var dn = 0; dn < 5; dn++) {
      var dy = cy - r * 0.7 + dn * r * 0.34;
      ctx.beginPath();
      ctx.moveTo(cx - r * 0.95, dy);
      ctx.quadraticCurveTo(cx, dy + r * 0.22, cx + r * 0.95, dy - r * 0.08);
      ctx.stroke();
    }
    ctx.strokeStyle = "rgba(60,32,10,0.8)"; // canyon
    ctx.lineWidth = Math.max(1.2, r * 0.07);
    ctx.beginPath();
    ctx.moveTo(cx - r * 0.7, cy + r * 0.35);
    ctx.quadraticCurveTo(cx - r * 0.1, cy + r * 0.1, cx + r * 0.25, cy + r * 0.45);
    ctx.quadraticCurveTo(cx + r * 0.5, cy + r * 0.7, cx + r * 0.8, cy + r * 0.5);
    ctx.stroke();
  } else if (kind === "jungle") {
    var jg = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.3, r * 0.2, cx, cy, r);
    jg.addColorStop(0, "#46a35e"); jg.addColorStop(1, "#17452a");
    ctx.fillStyle = jg; ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
    for (var jm = 0; jm < 26; jm++) { // canopy mottling
      ctx.fillStyle = rng() < 0.5 ? "rgba(20,80,40,0.5)" : "rgba(110,200,120,0.35)";
      ctx.beginPath();
      ctx.arc(cx + (rng() - 0.5) * r * 1.7, cy + (rng() - 0.5) * r * 1.7, r * (0.06 + rng() * 0.13), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = "rgba(255,255,255,0.45)"; // cloud streaks
    ctx.lineWidth = Math.max(1, r * 0.07);
    for (var js = 0; js < 3; js++) {
      ctx.beginPath();
      ctx.moveTo(cx - r * 0.8, cy + (rng() - 0.5) * r * 1.2);
      ctx.quadraticCurveTo(cx, cy + (rng() - 0.5) * r, cx + r * 0.8, cy + (rng() - 0.5) * r * 1.2);
      ctx.stroke();
    }
  } else if (kind === "volcanic") {
    var vg = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.3, r * 0.2, cx, cy, r);
    vg.addColorStop(0, "#5a4046"); vg.addColorStop(1, "#1d1216");
    ctx.fillStyle = vg; ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
    ctx.strokeStyle = "#ff7a2e"; // glowing lava cracks
    ctx.shadowColor = "#ff5a1e"; ctx.shadowBlur = r * 0.25;
    ctx.lineWidth = Math.max(1.2, r * 0.06);
    for (var vc = 0; vc < 5; vc++) {
      var vx = cx + (rng() - 0.5) * r * 1.2, vy = cy + (rng() - 0.5) * r * 1.2;
      ctx.beginPath(); ctx.moveTo(vx, vy);
      ctx.lineTo(vx + (rng() - 0.5) * r * 0.7, vy + (rng() - 0.5) * r * 0.7);
      ctx.lineTo(vx + (rng() - 0.5) * r * 0.9, vy + (rng() - 0.5) * r * 0.9);
      ctx.stroke();
    }
    ctx.shadowBlur = 0;
    ctx.fillStyle = "#ffb347"; // caldera glow
    ctx.beginPath(); ctx.ellipse(cx + r * 0.15, cy - r * 0.3, r * 0.2, r * 0.12, 0.4, 0, Math.PI * 2); ctx.fill();
  } else if (kind === "ice") {
    var ig = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.3, r * 0.2, cx, cy, r);
    ig.addColorStop(0, "#f4fbff"); ig.addColorStop(1, "#8fb8d4");
    ctx.fillStyle = ig; ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
    ctx.strokeStyle = "rgba(90,140,180,0.6)"; // crack lines
    ctx.lineWidth = Math.max(1, r * 0.04);
    for (var ic = 0; ic < 5; ic++) {
      var ix = cx + (rng() - 0.5) * r * 1.4, iy = cy + (rng() - 0.5) * r * 1.4;
      ctx.beginPath(); ctx.moveTo(ix, iy);
      ctx.lineTo(ix + (rng() - 0.5) * r * 0.8, iy + (rng() - 0.5) * r * 0.8);
      ctx.stroke();
    }
    ctx.fillStyle = "rgba(255,255,255,0.95)"; // cap
    ctx.beginPath(); ctx.ellipse(cx, cy - r * 0.9, r * 0.5, r * 0.2, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "rgba(160,220,250,0.5)"; // frozen sea patch
    ctx.beginPath(); ctx.ellipse(cx + r * 0.3, cy + r * 0.4, r * 0.34, r * 0.2, 0.3, 0, Math.PI * 2); ctx.fill();
  } else if (kind === "barren") {
    var bg2 = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.3, r * 0.2, cx, cy, r);
    bg2.addColorStop(0, "#a89c88"); bg2.addColorStop(1, "#5d564a");
    ctx.fillStyle = bg2; ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
    for (var bc = 0; bc < 7; bc++) { // craters
      var bx = cx + (rng() - 0.5) * r * 1.5, by = cy + (rng() - 0.5) * r * 1.5, br = r * (0.08 + rng() * 0.16);
      ctx.fillStyle = "rgba(40,36,30,0.5)";
      ctx.beginPath(); ctx.arc(bx, by, br, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "rgba(230,220,200,0.4)";
      ctx.lineWidth = Math.max(1, r * 0.03);
      ctx.beginPath(); ctx.arc(bx, by, br, Math.PI * 1.1, Math.PI * 1.7); ctx.stroke();
    }
  }

  ctx.restore(); // un-clip
  ctx.save();
  shadeDisc(ctx, cx, cy, r);
  rimLight(ctx, cx, cy, r, "rgba(200,230,255,0.35)");
  ctx.restore();

  if (kind === "ringed") {
    // Front ring pass + the planet's shadow cast across the ring.
    ctx.save();
    ctx.translate(cx, cy); ctx.rotate(-0.32); ctx.scale(1, 0.34);
    ctx.fillStyle = "rgba(0,0,20,0.30)";
    ctx.beginPath(); ctx.arc(r * 0.35, 0, r * 1.02, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    ringSystem(ctx, cx, cy, r, false);
    // redraw the lit face over the ring's centre join for depth
    ctx.save();
    ctx.beginPath(); ctx.arc(cx, cy, r * 0.99, 0, Math.PI * 2); ctx.clip();
    ctx.fillStyle = "rgba(0,0,0,0)";
    ctx.restore();
  }
  // NOTE: no final restore here — the spherical path's saves are the
  // entry save (popped by the un-clip restore above) and the shade
  // save (popped after rimLight). An extra restore leaked into every
  // caller and popped the map scene's transform state.
};
