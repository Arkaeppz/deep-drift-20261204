// DEEP DRIFT — main.js
// The codex screen, plus boot logic: canvas setup, ?shot= handling with a
// FIXED time phase (byte-stable screenshots), and the interactive loop.
window.DD = window.DD || {};
DD.scenes = DD.scenes || {};

// — Find glyphs: simple stroked icons in a 26px box ————————————————————
function drawGlyph(ctx, glyph, x, y, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 2;
  ctx.lineJoin = "round";
  ctx.beginPath();
  if (glyph === "scoop") {          // cup + handle
    ctx.arc(0, -3, 8, 0.15, Math.PI - 0.15);
    ctx.moveTo(6, 2); ctx.lineTo(12, 9);
  } else if (glyph === "keel") {    // hull keel
    ctx.moveTo(-11, -4); ctx.lineTo(11, -4); ctx.lineTo(5, 5); ctx.lineTo(-5, 5); ctx.closePath();
    ctx.moveTo(0, 5); ctx.lineTo(0, 11);
  } else if (glyph === "tank") {    // tank + gauge
    ctx.rect(-8, -11, 16, 22);
    ctx.moveTo(-8, -3); ctx.lineTo(8, -3);
    ctx.moveTo(0, 4); ctx.lineTo(5, -1);
  } else if (glyph === "lens") {    // lens
    ctx.arc(0, 0, 9, 0, Math.PI * 2);
    ctx.moveTo(0, 0); ctx.arc(0, 0, 4, 0, Math.PI * 2);
  } else if (glyph === "shield") {  // shield
    ctx.moveTo(0, -11); ctx.lineTo(9, -7); ctx.lineTo(9, 2); ctx.quadraticCurveTo(9, 9, 0, 12);
    ctx.quadraticCurveTo(-9, 9, -9, 2); ctx.lineTo(-9, -7); ctx.closePath();
  } else if (glyph === "chart") {   // wavy chart lines
    ctx.moveTo(-11, -7); ctx.quadraticCurveTo(-4, -12, 3, -7); ctx.quadraticCurveTo(8, -3, 11, -6);
    ctx.moveTo(-11, 1); ctx.quadraticCurveTo(-4, -4, 3, 1); ctx.quadraticCurveTo(8, 5, 11, 2);
    ctx.moveTo(-11, 9); ctx.quadraticCurveTo(-4, 4, 3, 9);
  } else if (glyph === "core") {    // core + rays
    ctx.arc(0, 0, 5, 0, Math.PI * 2);
    ctx.moveTo(0, -12); ctx.lineTo(0, -8); ctx.moveTo(0, 8); ctx.lineTo(0, 12);
    ctx.moveTo(-12, 0); ctx.lineTo(-8, 0); ctx.moveTo(8, 0); ctx.lineTo(12, 0);
    ctx.moveTo(-9, -9); ctx.lineTo(-6, -6); ctx.moveTo(9, 9); ctx.lineTo(6, 6);
    ctx.moveTo(9, -9); ctx.lineTo(6, -6); ctx.moveTo(-9, 9); ctx.lineTo(-6, 6);
  } else if (glyph === "seed") {    // seed + sprout
    ctx.ellipse(0, 5, 6, 7, 0, 0, Math.PI * 2);
    ctx.moveTo(0, -2); ctx.quadraticCurveTo(0, -8, -6, -10);
    ctx.moveTo(0, -2); ctx.quadraticCurveTo(1, -9, 7, -11);
  } else if (glyph === "song") {    // sound wave
    ctx.moveTo(-12, 0); ctx.lineTo(-7, 0);
    ctx.moveTo(-4, -6); ctx.lineTo(-4, 6);
    ctx.moveTo(0, -10); ctx.lineTo(0, 10);
    ctx.moveTo(4, -6); ctx.lineTo(4, 6);
    ctx.moveTo(8, 0); ctx.lineTo(12, 0);
  } else if (glyph === "key") {     // key
    ctx.arc(-5, -5, 5, 0, Math.PI * 2);
    ctx.moveTo(-1, -1); ctx.lineTo(10, 10);
    ctx.moveTo(6, 6); ctx.lineTo(11, 3);
    ctx.moveTo(9, 9); ctx.lineTo(13, 6);
  } else if (glyph === "eye") {     // eye
    ctx.moveTo(-12, 0); ctx.quadraticCurveTo(0, -11, 12, 0); ctx.quadraticCurveTo(0, 11, -12, 0); ctx.closePath();
    ctx.moveTo(0, 0); ctx.arc(0, 0, 3.5, 0, Math.PI * 2);
  } else if (glyph === "sail") {    // solar sail
    ctx.moveTo(0, -12); ctx.lineTo(0, 10); ctx.lineTo(11, 10); ctx.closePath();
    ctx.moveTo(0, -4); ctx.lineTo(-9, 10); ctx.lineTo(0, 10);
  } else if (glyph === "heart") {   // heart
    ctx.moveTo(0, 11);
    ctx.bezierCurveTo(-13, 2, -10, -10, 0, -4);
    ctx.bezierCurveTo(10, -10, 13, 2, 0, 11);
  } else if (glyph === "map") {     // folded map + X
    ctx.rect(-11, -9, 22, 18);
    ctx.moveTo(-4, -9); ctx.lineTo(-4, 9); ctx.moveTo(5, -9); ctx.lineTo(5, 9);
    ctx.moveTo(6, 2); ctx.lineTo(10, 6); ctx.moveTo(10, 2); ctx.lineTo(6, 6);
  }
  ctx.stroke();
  ctx.restore();
}

// — Codex screen —————————————————————————————————————————————————————
DD.scenes.codex = function (ctx) {
  var W = 1280, H = 720;
  ctx.fillStyle = DD.PAL.bg;
  ctx.fillRect(0, 0, W, H);
  DD.drawNebula(ctx, W, H);
  DD.drawStarfield(ctx, W, H, 0.55);

  ctx.textAlign = "left";
  ctx.font = "bold 27px 'Segoe UI', Arial, sans-serif";
  ctx.fillStyle = DD.PAL.gold;
  ctx.fillText("CODEX — FINDS OF THE PALE REACH EXPEDITION", 28, 44);
  ctx.font = "bold 15px 'Segoe UI', Arial, sans-serif";
  ctx.fillStyle = DD.PAL.teal;
  ctx.fillText("9 OF 14 RECOVERED · EVERY FIND CHANGES THE SHIP", 28, 68);

  // Finds grid: 2 columns x 7 rows, left two-thirds of the frame.
  var gx = 28, gy = 84, cw = 408, ch = 57, gap = 7;
  for (var i = 0; i < DD.FINDS.length; i++) {
    var f = DD.FINDS[i];
    var col = i % 2, row = Math.floor(i / 2);
    var x = gx + col * (cw + gap), y = gy + row * (ch + gap);
    ctx.fillStyle = f.found ? "rgba(10,24,38,0.92)" : "rgba(8,13,22,0.85)";
    ctx.fillRect(x, y, cw, ch);
    ctx.strokeStyle = f.found ? "rgba(245,197,66,0.5)" : "rgba(110,130,150,0.3)";
    ctx.lineWidth = 1.2;
    ctx.strokeRect(x + 0.5, y + 0.5, cw - 1, ch - 1);
    drawGlyph(ctx, f.glyph, x + 28, y + ch / 2, f.found ? "#f5c542" : "rgba(130,150,170,0.5)");
    ctx.font = "bold 14.5px 'Segoe UI', Arial, sans-serif";
    ctx.fillStyle = f.found ? "#eaf4fb" : "rgba(150,170,190,0.6)";
    ctx.fillText(f.name, x + 54, y + 21);
    ctx.font = "12px 'Segoe UI', Arial, sans-serif";
    if (f.found) {
      ctx.fillStyle = DD.PAL.muted;
      ctx.fillText(f.where + "  ·  ", x + 54, y + 40);
      var wWhere = ctx.measureText(f.where + "  ·  ").width;
      ctx.fillStyle = "#7fe8d8";
      ctx.fillText(f.effect, x + 54 + wWhere, y + 40);
    } else {
      ctx.fillStyle = "rgba(224,90,122,0.85)";
      ctx.fillText("— NOT YET FOUND —", x + 54, y + 40);
      var wN = ctx.measureText("— NOT YET FOUND —  ").width;
      ctx.fillStyle = "rgba(160,180,200,0.65)";
      ctx.fillText(f.hint || "", x + 54 + wN, y + 40);
    }
  }

  // — Right column: Beacon Chain diagram —
  var bx = 884, bw = 368;
  var bTop = DD.panel(ctx, bx, 84, bw, 218, "THE BEACON CHAIN — REKINDLE");
  ctx.strokeStyle = "rgba(245,197,66,0.4)";
  ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(bx + 44, bTop + 42); ctx.lineTo(bx + bw - 44, bTop + 42); ctx.stroke();
  var beaconNames = ["TALO", "VESK PRIME", "KHARIS", "VESK HOLLOW", "THRESHOLD"];
  for (var bn = 0; bn < 5; bn++) {
    var nx = bx + 44 + bn * ((bw - 88) / 4), ny = bTop + 42;
    var isLit = bn < 3;
    ctx.save();
    ctx.translate(nx, ny); ctx.rotate(Math.PI / 4);
    ctx.fillStyle = isLit ? "#f5c542" : "rgba(110,120,135,0.55)";
    ctx.fillRect(-10, -10, 20, 20);
    ctx.restore();
    if (isLit) {
      ctx.strokeStyle = "rgba(245,197,66,0.45)";
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(nx, ny, 19, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.font = "bold 15px 'Segoe UI', Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.fillStyle = isLit ? "#ffd968" : "rgba(160,175,195,0.7)";
    ctx.fillText(String(bn + 1), nx, ny + 5);
    ctx.font = "bold 10.5px 'Segoe UI', Arial, sans-serif";
    ctx.fillStyle = isLit ? "#eaf4fb" : "rgba(150,165,185,0.65)";
    var nm = beaconNames[bn].split(" ");
    for (var nl = 0; nl < nm.length; nl++) ctx.fillText(nm[nl], nx, ny + 34 + nl * 12);
    ctx.font = "bold 11px 'Segoe UI', Arial, sans-serif";
    ctx.fillStyle = isLit ? "#7fe8d8" : "#ff8fa5";
    ctx.fillText(isLit ? "LIT" : "DARK", nx, ny + 34 + nm.length * 12 + 2);
    ctx.textAlign = "left";
  }
  ctx.font = "bold 16px 'Segoe UI', Arial, sans-serif";
  ctx.fillStyle = DD.PAL.gold;
  ctx.fillText("BEACONS LIT 3/5", bx + 18, bTop + 148);
  ctx.font = "13.5px 'Segoe UI', Arial, sans-serif";
  ctx.fillStyle = DD.PAL.ink;
  ctx.fillText("RIM GATE OPENS AT 5/5 — the Far Rim stays", bx + 18, bTop + 170);
  ctx.fillText("locked until Beacon 4 and Beacon 5 burn.", bx + 18, bTop + 188);

  // — Right column: voyage stats —
  var sTop = DD.panel(ctx, bx, 314, bw, 222, "VOYAGE — KESTREL, DAY 27");
  var stats = [
    ["LEGS FLOWN", "34"], ["FUEL BURNED", "2,912"], ["CREDITS EARNED", "6,140"],
    ["WORLDS LANDED", "9"], ["WORLDS CHARTED", "21 / 30"], ["SUPPLIES LEFT", "41"],
    ["FUEL IN TANK", "612 / 900"], ["SURVEY DATA", "2,314"]
  ];
  var sy = sTop + 24;
  for (var st = 0; st < stats.length; st++) {
    ctx.font = "bold 13.5px 'Segoe UI', Arial, sans-serif";
    ctx.fillStyle = DD.PAL.muted;
    ctx.fillText(stats[st][0], bx + 18, sy);
    ctx.font = "bold 17px 'Segoe UI', Arial, sans-serif";
    ctx.fillStyle = DD.PAL.ink;
    ctx.textAlign = "right";
    ctx.fillText(stats[st][1], bx + bw - 18, sy);
    ctx.textAlign = "left";
    sy += 23;
  }

  // — Bottom: the full captain's log, all six entries —
  var lTop = DD.panel(ctx, 28, 548, 1224, 158, "CAPTAIN'S LOG — FULL RECORD");
  ctx.font = "12.5px 'Segoe UI', Arial, sans-serif";
  var colW = 596;
  for (var li = 0; li < DD.LOG.length; li++) {
    var e = DD.LOG[li];
    var ex = 44 + (li % 2) * (colW + 20);
    var ey = lTop + 24 + Math.floor(li / 2) * 42;
    ctx.font = "bold 12.5px 'Segoe UI', Arial, sans-serif";
    ctx.fillStyle = DD.PAL.gold;
    ctx.fillText("SOL " + e.sol, ex, ey);
    ctx.font = "12.5px 'Segoe UI', Arial, sans-serif";
    ctx.fillStyle = "rgba(215,232,244,0.92)";
    // manual two-line wrap within the column
    var words = e.text.split(" "), line = "", yy = ey;
    for (var wi = 0; wi < words.length; wi++) {
      var test = line ? line + " " + words[wi] : words[wi];
      if (ctx.measureText(test).width > colW - 58 && line) {
        ctx.fillText(line, ex + 58, yy); yy += 15; line = words[wi];
      } else line = test;
    }
    if (line) ctx.fillText(line, ex + 58, yy);
  }
};

// — Boot —————————————————————————————————————————————————————————————
DD.SHOT_MODE = false;
DD.phase = function () { return 0.42; }; // fixed phase: byte-stable shots

(function boot() {
  var canvas = document.getElementById("game");
  if (!canvas) return;
  var ctx = canvas.getContext("2d");
  var params = new URLSearchParams(window.location.search);
  var shot = params.get("shot");
  var current = "map";
  DD.selected = null;

  function draw() { DD.scenes[current](ctx); }

  if (shot) {
    DD.SHOT_MODE = true;
    current = { map: "map", scan: "scan", surface: "surface", codex: "codex" }[shot] || "map";
    draw(); // one frame, fixed phase — the screenshot is the game
    return;
  }

  // Interactive: animated phase, haulers fly, keys switch scenes.
  var start = performance.now();
  DD.phase = function () { return ((performance.now() - start) / 1000) % 3600; };
  function frame() { draw(); requestAnimationFrame(frame); }
  requestAnimationFrame(frame);

  window.addEventListener("keydown", function (ev) {
    var k = ev.key.toLowerCase();
    if (k === "s") current = "scan";
    else if (k === "l") current = "surface";
    else if (k === "c") current = "codex";
    else if (k === "m" || k === "escape") current = "map";
  });

  canvas.addEventListener("click", function (ev) {
    if (current !== "map") { current = "map"; return; }
    var rect = canvas.getBoundingClientRect();
    var mx = (ev.clientX - rect.left) * (1280 / rect.width) / 0.8;
    var my = (ev.clientY - rect.top) * (720 / rect.height) / 0.8;
    var best = null, bestD = 1e9;
    for (var i = 0; i < DD.BODIES.length; i++) {
      var b = DD.BODIES[i];
      var d = Math.hypot(b.x - mx, b.y - my);
      if (d < b.r + 14 && d < bestD) { best = b; bestD = d; }
    }
    DD.selected = best;
  });
})();
