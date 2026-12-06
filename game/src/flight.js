// DEEP DRIFT — flight.js
// DD.scenes.map: the cover. The full living star map — 30 painted worlds,
// 46 priced lanes, the highlighted Beacon route, traffic, the captain's
// log, and the HUD. Map space 1600x900 is scaled ~0.60 to fit the region
// x[8,964] y[112,656] and clipped to it; panels sit in the right column
// x[972,1272] and the route strip runs full-width below y664.
window.DD = window.DD || {};
DD.scenes = DD.scenes || {};

function mapWrap(ctx, text, x, y, maxW, lineH, maxLines) {
  var words = text.split(" ");
  var line = "", lines = 0;
  for (var i = 0; i < words.length; i++) {
    var test = line ? line + " " + words[i] : words[i];
    if (ctx.measureText(test).width > maxW && line) {
      lines++;
      if (lines >= maxLines) { ctx.fillText(line + "…", x, y); return y + lineH; }
      ctx.fillText(line, x, y);
      y += lineH;
      line = words[i];
    } else {
      line = test;
    }
  }
  if (line) { ctx.fillText(line, x, y); y += lineH; }
  return y;
}

// Shrink the font (startPx down to floorPx) until text measures within
// maxW with ctx.measureText. Sets ctx.font to the fitted size and
// returns it. All cover text fitting goes through measured widths.
function fitFont(ctx, text, maxW, startPx, floorPx, weight) {
  var px = startPx;
  while (px > floorPx) {
    ctx.font = (weight ? weight + " " : "") + px + "px 'Segoe UI', Arial, sans-serif";
    if (ctx.measureText(text).width <= maxW) break;
    px -= 0.5;
  }
  ctx.font = (weight ? weight + " " : "") + px + "px 'Segoe UI', Arial, sans-serif";
  return px;
}

// Truncate text with "…" until its measured width fits maxW (the font
// currently set on ctx is the one measured).
function truncFit(ctx, text, maxW) {
  if (ctx.measureText(text).width <= maxW) return text;
  var t = text;
  while (t.length > 0 && ctx.measureText(t + "…").width > maxW) t = t.slice(0, -1);
  return t + "…";
}

function isRouteLane(a, b) {
  var R = DD.ROUTE;
  for (var i = 0; i < R.length - 1; i++) {
    if ((R[i] === a && R[i + 1] === b) || (R[i] === b && R[i + 1] === a)) return true;
  }
  return false;
}

DD.scenes.map = function (ctx) {
  var W = 1280, H = 720;
  var phase = DD.phase ? DD.phase() : 0.42;

  // — Space backdrop (screen space) —
  ctx.fillStyle = DD.PAL.bg;
  ctx.fillRect(0, 0, W, H);
  DD.drawNebula(ctx, W, H);
  DD.drawStarfield(ctx, W, H, 1);

  // — Map space, clipped to the map region so nothing spills out —
  ctx.save();
  ctx.beginPath(); ctx.rect(8, 112, 956, 544); ctx.clip();
  ctx.translate(8, 112);
  ctx.scale(0.5975, 0.5975);

  // — Map-space backdrop: nebula + starfield (incl. the named stars
  // VEIL / AUNT SORREL / KESTREL'S EYE) drawn INSIDE the same single
  // transform as every other map layer, so their labels land inside
  // the map frame instead of under the right-column panels. —
  DD.drawNebula(ctx, 1600, 900);
  DD.drawStarfield(ctx, 1600, 900, 0.9);

  // — Sector tint washes (very subtle) —
  var washCenters = [
    { x: 320, y: 430, r: 330 }, { x: 740, y: 420, r: 350 },
    { x: 1100, y: 430, r: 320 }, { x: 1400, y: 580, r: 300 }
  ];
  for (var wi = 0; wi < washCenters.length; wi++) {
    var wc = washCenters[wi];
    var wg = ctx.createRadialGradient(wc.x, wc.y, 0, wc.x, wc.y, wc.r);
    var tint = DD.SECTORS[wi].tint;
    wg.addColorStop(0, tint + "14");
    wg.addColorStop(1, tint + "00");
    ctx.fillStyle = wg;
    ctx.fillRect(wc.x - wc.r, wc.y - wc.r, wc.r * 2, wc.r * 2);
  }

  // — Asteroid belt band: a dense speckled arc between Reach and Gloam —
  var beltRng = DD.makeRng(4451);
  ctx.save();
  for (var bi = 0; bi < 340; bi++) {
    var ba = -0.55 + beltRng() * 2.5;
    var brad = 400 + (beltRng() - 0.5) * 64;
    var bx = 800 + Math.cos(ba) * brad * 1.18;
    var by = 470 + Math.sin(ba) * brad * 0.78;
    var bs = 1 + beltRng() * 2.6;
    ctx.fillStyle = beltRng() < 0.3 ? "rgba(200,170,130,0.8)" : "rgba(150,150,160,0.65)";
    ctx.fillRect(bx, by, bs, bs);
  }
  ctx.restore();
  ctx.font = "bold 13px 'Segoe UI', Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.fillStyle = "rgba(200,180,150,0.6)";
  ctx.fillText("T H E   S C A T T E R B E L T", 800, 196);

  // — Comet Ishara's elliptical path (the body itself is painted below) —
  ctx.strokeStyle = "rgba(160,240,255,0.20)";
  ctx.lineWidth = 1.2;
  ctx.setLineDash([5, 7]);
  ctx.beginPath(); ctx.ellipse(1335, 610, 130, 62, -0.35, 0, Math.PI * 2); ctx.stroke();
  ctx.setLineDash([]);

  // — Lanes: thin lines, fuel price at every midpoint —
  ctx.textAlign = "center";
  for (var li = 0; li < DD.LANES.length; li++) {
    var L = DD.LANES[li];
    var A = DD.bodyById(L.a), B = DD.bodyById(L.b);
    var route = isRouteLane(L.a, L.b);
    ctx.strokeStyle = route ? "rgba(245,197,66,0.28)" : "rgba(110,170,200,0.30)";
    ctx.lineWidth = route ? 7 : 1.4;
    ctx.beginPath(); ctx.moveTo(A.x, A.y); ctx.lineTo(B.x, B.y); ctx.stroke();
    ctx.strokeStyle = route ? "rgba(245,197,66,0.95)" : "rgba(110,170,200,0.38)";
    ctx.lineWidth = route ? 3 : 1.4;
    ctx.beginPath(); ctx.moveTo(A.x, A.y); ctx.lineTo(B.x, B.y); ctx.stroke();
  }
  ctx.font = "bold 14px 'Segoe UI', Arial, sans-serif";
  for (var lj = 0; lj < DD.LANES.length; lj++) {
    var L2 = DD.LANES[lj];
    var A2 = DD.bodyById(L2.a), B2 = DD.bodyById(L2.b);
    var mx = (A2.x + B2.x) / 2, my = (A2.y + B2.y) / 2;
    var rt = isRouteLane(L2.a, L2.b);
    ctx.fillStyle = "rgba(4,10,18,0.72)";
    var tw = ctx.measureText(String(L2.fuel)).width;
    ctx.fillRect(mx - tw / 2 - 4, my - 16, tw + 8, 17);
    ctx.fillStyle = rt ? "#ffd968" : "#9fd8e8";
    ctx.fillText(String(L2.fuel), mx, my - 3);
  }

  // — Bodies, beacon rings, labels —
  for (var bi2 = 0; bi2 < DD.BODIES.length; bi2++) {
    var bd = DD.BODIES[bi2];
    if (bd.beacon) {
      var lit = DD.BEACON_LIT[bd.id];
      // beacon glyph: a small tower diamond above the body
      ctx.strokeStyle = lit ? "rgba(245,197,66,0.95)" : "rgba(224,90,122,0.8)";
      ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.arc(bd.x, bd.y, bd.r + 8, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = lit ? "rgba(245,197,66,0.4)" : "rgba(224,90,122,0.3)";
      ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.arc(bd.x, bd.y, bd.r + 14, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = lit ? "#f5c542" : "#e05a7a";
      ctx.save();
      ctx.translate(bd.x, bd.y - bd.r - 24);
      ctx.rotate(Math.PI / 4);
      ctx.fillRect(-4.5, -4.5, 9, 9);
      ctx.restore();
    }
    DD.paintBody(ctx, bd, bd.x, bd.y, bd.r);
    // Labels: below the body, flipped above for the bottom row. Both
    // lines are measured with measureText; if the wider line would
    // cross a map edge, the label flips to the other side of the dot
    // (right-aligned at the right edge, left-aligned at the left).
    var below = bd.y < 790;
    var ly = below ? bd.y + bd.r + 22 : bd.y - bd.r - 26;
    var sub = bd.kind.toUpperCase().replace("-", " ");
    if (bd.beacon) sub += DD.BEACON_LIT[bd.id] ? " · BEACON LIT" : " · BEACON DARK";
    ctx.font = "bold 17px 'Segoe UI', Arial, sans-serif";
    var nw = ctx.measureText(bd.name).width;
    ctx.font = "11px 'Segoe UI', Arial, sans-serif";
    var sw2 = ctx.measureText(sub).width;
    var halfW = Math.max(nw, sw2) / 2;
    var align = "center", anchorX = bd.x;
    if (bd.x + halfW > 1594) { align = "right"; anchorX = bd.x + bd.r; }
    else if (bd.x - halfW < 6) { align = "left"; anchorX = bd.x - bd.r; }
    var nameX = align === "center" ? anchorX - nw / 2 : (align === "left" ? anchorX : anchorX - nw);
    ctx.fillStyle = "rgba(4,10,18,0.65)";
    ctx.fillRect(nameX - 4, ly - 14, nw + 8, 18);
    ctx.font = "bold 17px 'Segoe UI', Arial, sans-serif";
    ctx.textAlign = align;
    ctx.fillStyle = bd.beacon ? "#ffd968" : "#eaf4fb";
    ctx.fillText(bd.name, anchorX, ly);
    ctx.font = "11px 'Segoe UI', Arial, sans-serif";
    ctx.fillStyle = "rgba(160,195,220,0.85)";
    if (bd.id === "vesk-prime") {
      // The plotted route's destination: its sub-label goes ABOVE the
      // body — below is taken by its name and the KESTREL ship label.
      ctx.fillText(sub, anchorX, bd.y - bd.r - 46);
    } else {
      ctx.fillText(sub, anchorX, ly + 14);
    }
    ctx.textAlign = "center";
  }

  // — Sector labels, big and letterspaced, centred on anchors chosen
  // safely inside map space (EMBERWARD / PALE REACH top, FAR RIM top
  // right, GLOAM low right). Every line is measured (letterSpacing
  // allowance included) and the anchor is shifted so the widest line's
  // full width stays inside 1600x900. —
  var sectorAnchors = [
    { x: 430, y: 120 },   // THE EMBERWARD
    { x: 900, y: 110 },   // THE PALE REACH
    { x: 1230, y: 760 },  // THE GLOAM
    { x: 1330, y: 150 }   // THE FAR RIM
  ];
  var gateLine = "RIM GATE: 3/5 BEACONS — 2 TO LIGHT";
  for (var si = 0; si < DD.SECTORS.length; si++) {
    var sec = DD.SECTORS[si];
    var anch = sectorAnchors[si];
    try { ctx.letterSpacing = "5px"; } catch (e) {}
    ctx.font = "bold 30px 'Segoe UI', Arial, sans-serif";
    var nameW = ctx.measureText(sec.name).width + Math.max(0, sec.name.length - 1) * 5;
    try { ctx.letterSpacing = "1px"; } catch (e2) {}
    ctx.font = "bold 14px 'Segoe UI', Arial, sans-serif";
    var subW = ctx.measureText(sec.sub).width + Math.max(0, sec.sub.length - 1) * 1;
    var gateW = 0;
    if (si === 3) {
      ctx.font = "bold 17px 'Segoe UI', Arial, sans-serif";
      gateW = ctx.measureText(gateLine).width;
    }
    var sHalf = Math.max(nameW, subW, gateW) / 2;
    var ax = Math.min(Math.max(anch.x, sHalf + 6), 1600 - sHalf - 6);
    var ay = anch.y;
    if (ay - 52 < 6) ay = 58;
    if (ay + 22 > 894) ay = 872;
    ctx.textAlign = "center";
    try { ctx.letterSpacing = "5px"; } catch (e3) {}
    ctx.font = "bold 30px 'Segoe UI', Arial, sans-serif";
    ctx.fillStyle = sec.tint;
    ctx.globalAlpha = 0.92;
    ctx.fillText(sec.name, ax, ay);
    ctx.globalAlpha = 1;
    try { ctx.letterSpacing = "1px"; } catch (e4) {}
    ctx.font = "bold 14px 'Segoe UI', Arial, sans-serif";
    ctx.fillStyle = "rgba(215,232,244,0.75)";
    ctx.fillText(sec.sub, ax, ay + 22);
    if (si === 3) {
      try { ctx.letterSpacing = "0px"; } catch (e5) {}
      ctx.font = "bold 17px 'Segoe UI', Arial, sans-serif";
      ctx.fillStyle = "#ff8fa5";
      ctx.fillText(gateLine, ax, ay - 30);
    }
  }
  try { ctx.letterSpacing = "0px"; } catch (e6) {}

  // — Traffic: 3 haulers travelling lanes, with trails —
  var runs = [
    { a: "kestrel-port", b: "talo", speed: 0.05, off: 0.15 },
    { a: "dunmere", b: "aurelion", speed: 0.08, off: 0.55 },
    { a: "ithra", b: "kraal", speed: 0.065, off: 0.8 }
  ];
  for (var ri = 0; ri < runs.length; ri++) {
    var run = runs[ri];
    var RA = DD.bodyById(run.a), RB = DD.bodyById(run.b);
    var p = (phase * run.speed + run.off) % 1;
    var hx = RA.x + (RB.x - RA.x) * p;
    var hy = RA.y + (RB.y - RA.y) * p;
    var ang = Math.atan2(RB.y - RA.y, RB.x - RA.x);
    for (var tr = 1; tr <= 4; tr++) {
      var tp = p - tr * 0.035;
      if (tp < 0) continue;
      ctx.fillStyle = "rgba(255,179,71," + (0.30 - tr * 0.06) + ")";
      ctx.beginPath();
      ctx.arc(RA.x + (RB.x - RA.x) * tp, RA.y + (RB.y - RA.y) * tp, 3.2 - tr * 0.5, 0, Math.PI * 2);
      ctx.fill();
    }
    DD.drawShip(ctx, hx, hy, ang, 0.62, "hauler");
  }

  // — A hauler docked at KESTREL PORT —
  var port = DD.bodyById("kestrel-port");
  DD.drawShip(ctx, port.x + 26, port.y - 20, 0.5, 0.45, "hauler");
  ctx.strokeStyle = "rgba(160,200,225,0.5)";
  ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.moveTo(port.x + 10, port.y - 8); ctx.lineTo(port.x + 20, port.y - 16); ctx.stroke();

  // — KESTREL mid-route on KHARIS -> VESK PRIME, plume + drift trail —
  var KA = DD.bodyById("kharis"), KB = DD.bodyById("vesk-prime");
  var kp = 0.55;
  var kx = KA.x + (KB.x - KA.x) * kp;
  var ky = KA.y + (KB.y - KA.y) * kp;
  var kang = Math.atan2(KB.y - KA.y, KB.x - KA.x);
  for (var kt = 1; kt <= 6; kt++) {
    var ktp = kp - kt * 0.045;
    ctx.fillStyle = "rgba(84,224,255," + (0.4 - kt * 0.055) + ")";
    ctx.beginPath();
    ctx.arc(KA.x + (KB.x - KA.x) * ktp, KA.y + (KB.y - KA.y) * ktp, 4 - kt * 0.45, 0, Math.PI * 2);
    ctx.fill();
  }
  DD.drawShip(ctx, kx, ky, kang, 0.95, "surveyor");
  // Ship label BELOW-LEFT of the icon (right-aligned, measured backing
  // plate) — above the ship it merged with VESK PRIME's sub-label.
  ctx.font = "bold 14px 'Segoe UI', Arial, sans-serif";
  var shipW = ctx.measureText("KESTREL").width;
  ctx.fillStyle = "rgba(4,10,18,0.65)";
  ctx.fillRect(kx - 16 - shipW - 4, ky + 22, shipW + 8, 18);
  ctx.textAlign = "right";
  ctx.fillStyle = "#aef3ff";
  ctx.fillText("KESTREL", kx - 16, ky + 36);
  ctx.textAlign = "center";

  ctx.restore(); // back to screen space

  // Map region frame
  ctx.strokeStyle = "rgba(84,224,255,0.35)";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(8.5, 112.5, 955, 543);

  // — Right column (x 972-1272): captain's log on top —
  // Log text starts at panel.x + 14 and wraps at panel width - 28, so
  // every first letter sits fully inside the panel.
  var logPanel = { x: 972, y: 112, w: 300, h: 336 };
  var logTop = DD.panel(ctx, logPanel.x, logPanel.y, logPanel.w, logPanel.h, "CAPTAIN'S LOG — KESTREL");
  ctx.textAlign = "left";
  // Cover shows 5 entries (SOL 262–266); the full 6-entry record stays
  // on the codex screen. Each entry wraps to AT MOST 2 lines at the
  // panel's inner width (272px), 11.5px font, 14px line-height, with
  // any overflow truncated via measureText — nothing can spill past
  // the panel's bottom into the traffic panel.
  var coverLog = [];
  for (var gi = 0; gi < DD.LOG.length; gi++) {
    if (DD.LOG[gi].sol >= 262) coverLog.push(DD.LOG[gi]);
  }
  var logX = logPanel.x + 14, logW = 272;
  var ly2 = logTop + 17;
  for (var gj = 0; gj < coverLog.length; gj++) {
    var entry = coverLog[gj];
    var full = "SOL " + entry.sol + " — " + entry.text;
    // Wrap measuring with the BOLD face (the widest the line renders).
    ctx.font = "bold 11.5px 'Segoe UI', Arial, sans-serif";
    var lwords = full.split(" "), lines = [], cur = "";
    for (var lw = 0; lw < lwords.length; lw++) {
      var test = cur ? cur + " " + lwords[lw] : lwords[lw];
      if (ctx.measureText(test).width > logW && cur) {
        lines.push(cur);
        cur = lwords[lw];
        if (lines.length === 2) { cur = ""; break; }
      } else {
        cur = test;
      }
    }
    if (cur && lines.length < 2) lines.push(cur);
    if (lines.length === 2) {
      // Overflow (or an exact fit that lost words): mark truncation.
      var consumed = lines.join(" ").split(" ").length;
      if (consumed < lwords.length) lines[1] = truncFit(ctx, lines[1], logW);
    }
    for (var ln = 0; ln < lines.length; ln++) {
      var lineText = lines[ln];
      var pm = lineText.match(/^SOL \d+ — /);
      if (pm) {
        ctx.font = "bold 11.5px 'Segoe UI', Arial, sans-serif";
        ctx.fillStyle = DD.PAL.gold;
        ctx.fillText(pm[0], logX, ly2);
        var pw = ctx.measureText(pm[0]).width;
        ctx.font = "11.5px 'Segoe UI', Arial, sans-serif";
        ctx.fillStyle = "rgba(215,232,244,0.92)";
        ctx.fillText(lineText.slice(pm[0].length), logX + pw, ly2);
      } else {
        ctx.font = "11.5px 'Segoe UI', Arial, sans-serif";
        ctx.fillStyle = "rgba(215,232,244,0.92)";
        ctx.fillText(lineText, logX, ly2);
      }
      ly2 += 14;
    }
    ly2 += 9;
  }

  // — SECTOR TRAFFIC panel: right column, below the log —
  var trTop = DD.panel(ctx, 972, 456, 300, 200, "SECTOR TRAFFIC");
  ctx.textAlign = "left";
  var traffic = [
    { ship: "MULE-9", run: "KESTREL PORT → TALO FIELDS", cargo: "Medispores · lane 8 FUEL" },
    { ship: "MULE-4", run: "DUNMERE → AURELION", cargo: "Glass-sand · lane 7 FUEL" },
    { ship: "MULE-7", run: "ITHRA → KRAAL", cargo: "Resin amber · lane 9 FUEL" }
  ];
  var ty = trTop + 24;
  for (var ti = 0; ti < traffic.length; ti++) {
    var t = traffic[ti];
    // Hauler name as a gold prefix chip, sized by measureText.
    ctx.font = "bold 12px 'Segoe UI', Arial, sans-serif";
    var chipW = ctx.measureText(t.ship).width + 14;
    ctx.fillStyle = "rgba(245,197,66,0.16)";
    ctx.fillRect(986, ty - 15, chipW, 20);
    ctx.strokeStyle = "rgba(245,197,66,0.55)";
    ctx.lineWidth = 1;
    ctx.strokeRect(986.5, ty - 14.5, chipW - 1, 19);
    ctx.fillStyle = DD.PAL.gold;
    ctx.fillText(t.ship, 993, ty);
    // Run line: shrink-to-fit (12px → 10px floor, then measured
    // truncation) so it always ends ≥8px inside the panel edge.
    var runX = 986 + chipW + 8;
    var runMax = 1272 - 8 - runX;
    fitFont(ctx, t.run, runMax, 12, 10, "");
    ctx.fillStyle = DD.PAL.ink;
    ctx.fillText(truncFit(ctx, t.run, runMax), runX, ty);
    // Cargo line under the run, same shrink-to-fit treatment.
    fitFont(ctx, t.cargo, runMax, 11.5, 10, "");
    ctx.fillStyle = DD.PAL.muted;
    ctx.fillText(truncFit(ctx, t.cargo, runMax), runX, ty + 17);
    ty += 48;
  }

  // — Route callout (bottom centre) —
  ctx.fillStyle = "rgba(7,15,26,0.92)";
  ctx.fillRect(408, 664, 464, 46);
  ctx.strokeStyle = "rgba(245,197,66,0.7)";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(408.5, 664.5, 463, 45);
  var routeText = "ROUTE — VESK HOLLOW · 3 LEGS · 74 FUEL · BEACON 4";
  fitFont(ctx, routeText, 464 - 16, 16.5, 12, "bold");
  ctx.textAlign = "center";
  ctx.fillStyle = "#ffd968";
  ctx.fillText(routeText, 640, 693);

  // — Beacon chain strip (bottom right) —
  ctx.fillStyle = "rgba(7,15,26,0.92)";
  ctx.fillRect(892, 664, 380, 46);
  ctx.strokeStyle = "rgba(84,224,255,0.4)";
  ctx.strokeRect(892.5, 664.5, 379, 45);
  // Whole strip stays inside y 664–710 (≤716) and x ≤1272: the count
  // is right-aligned by measured width at x=1264, and the diamonds are
  // laid out in the measured gap between the label and the count.
  ctx.font = "bold 15px 'Segoe UI', Arial, sans-serif";
  ctx.textAlign = "left";
  ctx.fillStyle = DD.PAL.ink;
  ctx.fillText("BEACONS LIT", 906, 693);
  var litW = ctx.measureText("BEACONS LIT").width;
  var countW = ctx.measureText("3/5").width;
  var countX = 1264 - countW;
  ctx.fillStyle = DD.PAL.gold;
  ctx.fillText("3/5", countX, 693);
  var diaStart = 906 + litW + 14;
  var diaEnd = countX - 14;
  var diaStep = Math.min(34, (diaEnd - diaStart - 12) / 4);
  for (var bn = 0; bn < 5; bn++) {
    var bx2 = diaStart + 6 + bn * diaStep, by2 = 687;
    ctx.save();
    ctx.translate(bx2, by2); ctx.rotate(Math.PI / 4);
    ctx.fillStyle = bn < 3 ? "#f5c542" : "rgba(120,130,145,0.5)";
    ctx.fillRect(-6, -6, 12, 12);
    ctx.restore();
  }

  // — Selected body course card (interactive clicks) —
  if (DD.selected) {
    var sel = DD.selected;
    var cardTop = DD.panel(ctx, 16, 398, 380, 250, "COURSE — " + sel.name);
    ctx.textAlign = "left";
    var cy3 = cardTop + 22;
    ctx.font = "13.5px 'Segoe UI', Arial, sans-serif";
    ctx.fillStyle = DD.PAL.muted;
    ctx.fillText(DD.SECTORS[sel.sector].name + " · " + sel.kind.toUpperCase().replace("-", " ") +
      (sel.landable ? " · LANDABLE" : " · ORBIT ONLY"), 28, cy3); cy3 += 20;
    ctx.fillStyle = DD.PAL.ink;
    cy3 = mapWrap(ctx, sel.holds, 28, cy3, 356, 17, 2); cy3 += 4;
    ctx.fillStyle = DD.PAL.muted;
    ctx.fillText(sel.temp + " · " + sel.grav + " · " + sel.sites + " sites", 28, cy3); cy3 += 24;
    ctx.font = "bold 13px 'Segoe UI', Arial, sans-serif";
    ctx.fillStyle = DD.PAL.teal;
    ctx.fillText("LANES FROM " + sel.name + ":", 28, cy3); cy3 += 19;
    ctx.font = "13.5px 'Segoe UI', Arial, sans-serif";
    var lanes = DD.lanesFrom(sel.id);
    for (var ci = 0; ci < lanes.length && ci < 6; ci++) {
      ctx.fillStyle = DD.PAL.ink;
      ctx.fillText("→ " + DD.bodyById(lanes[ci].to).name, 28, cy3);
      ctx.fillStyle = DD.PAL.gold;
      ctx.textAlign = "right";
      ctx.fillText(lanes[ci].fuel + " FUEL", 384, cy3);
      ctx.textAlign = "left";
      cy3 += 19;
    }
  }

  DD.drawHUD(ctx);
};
