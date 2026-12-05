// hud.js — the console furniture that rides on every scene: the top HUD bar with the
// voyage's figures, the objective strip under it, the captain's-log panel, discovery
// banners and the hint strip.
//
// The HUD always shows the same reads, in the same places, whatever the scene: FUEL
// with its bar, CREDITS, DATA, the sector SURVEY percentage, the ARTIFACT count with
// the OUTER RIM chip, and the DAY with SUPPLIES. Directly beneath it, the objective
// strip names the current numbered objective and the voyage's tallies — FINDS and
// WORLDS CHARTED — so a screenshot of any scene carries the game's resources AND
// its progression as large, readable figures.

import { panel, chip, INK, DIM, GOLD, RED, GREEN } from './render.js';
import { ARTIFACTS, CODEX } from './codex.js';
import { BODIES, BODY_BY_ID } from './bodies.js';

export const HUD_HEIGHT = 56;
export const OBJECTIVE_HEIGHT = 30;

/** How much of the sector the charts cover: bodies scanned over bodies there are. */
export function surveyOf(state) {
  const scanned = state.scannedIds.length;
  const total = BODIES.length;
  return { scanned, total, pct: Math.round((100 * scanned) / total) };
}

/**
 * The voyage as four numbered objectives. The first three are the artifacts, in
 * recovery order; the fourth is the rim itself. Returns the current objective's
 * number, its text, and whether the voyage's chart-work is done.
 */
export function objectiveOf(state) {
  const next = ARTIFACTS.find((a) => !state.foundIds.includes(a.id));
  if (next) {
    const n = ARTIFACTS.indexOf(next) + 1;
    return {
      n, total: 4,
      text: `RECOVER THE ${next.name} — ${BODY_BY_ID[next.where].name} · ARTIFACTS ${n - 1}/3`,
    };
  }
  const rim = ['whisper-signal', 'nimbus-vault'].filter((id) => state.foundIds.includes(id)).length;
  return { n: 4, total: 4, text: `WORK THE RIM — ANSWER WHISPER · OPEN THE NIMBUS VAULT · RIM FINDS ${rim}/2` };
}

/** The objective strip: a full-width band directly under the HUD, on every scene. */
export function drawObjectiveBar(ctx, state, w = 1280) {
  const y = HUD_HEIGHT;
  const grad = ctx.createLinearGradient(0, y, 0, y + OBJECTIVE_HEIGHT);
  grad.addColorStop(0, 'rgba(24, 18, 4, 0.94)');
  grad.addColorStop(1, 'rgba(10, 12, 20, 0.94)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, y, w, OBJECTIVE_HEIGHT);
  ctx.fillStyle = 'rgba(255, 207, 110, 0.55)';
  ctx.fillRect(0, y + OBJECTIVE_HEIGHT - 1, w, 1);

  const obj = objectiveOf(state);
  const survey = surveyOf(state);
  ctx.textBaseline = 'middle';
  ctx.font = '800 13.5px "Segoe UI", system-ui, sans-serif';
  ctx.fillStyle = GOLD;
  ctx.fillText(`OBJECTIVE ${obj.n}/${obj.total}`, 16, y + OBJECTIVE_HEIGHT / 2 + 0.5);
  const ow = ctx.measureText(`OBJECTIVE ${obj.n}/${obj.total}`).width;
  ctx.font = '600 12.5px "Segoe UI", system-ui, sans-serif';
  ctx.fillStyle = INK;
  ctx.fillText(`— ${obj.text}`, 16 + ow + 10, y + OBJECTIVE_HEIGHT / 2 + 0.5);

  ctx.textAlign = 'right';
  ctx.font = '700 12.5px "Segoe UI", system-ui, sans-serif';
  ctx.fillStyle = GOLD;
  ctx.fillText(`FINDS ${state.foundIds.length}/${CODEX.length}`, w - 268, y + OBJECTIVE_HEIGHT / 2 + 0.5);
  ctx.fillStyle = INK;
  ctx.fillText(`WORLDS CHARTED ${survey.scanned}/${survey.total} · SURVEY ${survey.pct}%`, w - 16, y + OBJECTIVE_HEIGHT / 2 + 0.5);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
}

/** A labelled figure with a small bar under it, inside the HUD bar. */
function figureWithBar(ctx, x, label, text, frac, colour) {
  ctx.font = '700 10px "Segoe UI", system-ui, sans-serif';
  ctx.fillStyle = DIM;
  ctx.fillText(label, x, 20);
  ctx.font = '700 18px "Segoe UI", system-ui, sans-serif';
  ctx.fillStyle = INK;
  ctx.fillText(text, x, 40);
  const tw = ctx.measureText(text).width;
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  ctx.fillRect(x + tw + 10, 31, 52, 7);
  ctx.fillStyle = colour;
  ctx.fillRect(x + tw + 10, 31, 52 * Math.max(0, Math.min(1, frac)), 7);
}

/** A labelled figure with no bar. */
function figure(ctx, x, label, text, colour = INK) {
  ctx.font = '700 10px "Segoe UI", system-ui, sans-serif';
  ctx.fillStyle = DIM;
  ctx.fillText(label, x, 20);
  ctx.font = '700 18px "Segoe UI", system-ui, sans-serif';
  ctx.fillStyle = colour;
  ctx.fillText(text, x, 40);
}

/** The top bar. `state` carries fuel, credits, data, foundIds, day and supplies. */
export function drawHud(ctx, state, w = 1280) {
  const grad = ctx.createLinearGradient(0, 0, 0, HUD_HEIGHT);
  grad.addColorStop(0, 'rgba(10, 30, 48, 0.96)');
  grad.addColorStop(1, 'rgba(5, 16, 28, 0.92)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, HUD_HEIGHT);
  ctx.fillStyle = 'rgba(110, 200, 235, 0.5)';
  ctx.fillRect(0, HUD_HEIGHT - 1, w, 1);

  ctx.font = '800 19px "Segoe UI", system-ui, sans-serif';
  ctx.fillStyle = INK;
  ctx.fillText('DEEP DRIFT', 16, 26);
  ctx.font = '10px "Segoe UI", system-ui, sans-serif';
  ctx.fillStyle = DIM;
  ctx.fillText('THE PALE REACH · SECTOR VOYAGE', 16, 44);

  const survey = surveyOf(state);
  figureWithBar(ctx, 240, 'FUEL', `${Math.round(state.fuel)} / 100`, state.fuel / 100, '#57c7dd');
  figure(ctx, 428, 'CREDITS', `${state.credits} cr`);
  figure(ctx, 540, 'DATA', `${state.data}`);
  figureWithBar(ctx, 624, 'SURVEY', `${survey.pct}%`, survey.pct / 100, '#b48cff');
  const found = ARTIFACTS.filter((a) => state.foundIds.includes(a.id)).length;
  figure(ctx, 762, 'ARTIFACTS', `${found} / 3`, GOLD);
  if (found >= 3) {
    chip(ctx, 862, 18, 'OUTER RIM OPEN', '#062b14', GREEN);
  } else {
    chip(ctx, 862, 18, 'OUTER RIM LOCKED', '#2b0d06', RED);
  }
  figureWithBar(ctx, 1052, `DAY ${state.day} · SUPPLIES`, `${Math.round(state.supplies)}%`, state.supplies / 100, '#8df0a4');
}

/** Wrap one string to a pixel width; returns the lines (at most maxLines). */
export function wrapText(ctx, text, width, maxLines = 3) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const next = line === '' ? word : `${line} ${word}`;
    if (ctx.measureText(next).width > width && line !== '') {
      lines.push(line);
      line = word;
      if (lines.length === maxLines) return lines;
    } else {
      line = next;
    }
  }
  if (line !== '' && lines.length < maxLines) lines.push(line);
  return lines;
}

/**
 * The captain's log as a titled panel: newest entries last, each stamped with its
 * day. Shows at most `maxEntries`, oldest of those first.
 */
export function drawLogPanel(ctx, x, y, w, h, entries, title = 'CAPTAIN’S LOG', maxEntries = 4) {
  panel(ctx, x, y, w, h);
  ctx.font = '700 11px "Segoe UI", system-ui, sans-serif';
  ctx.fillStyle = GOLD;
  ctx.fillText(title, x + 12, y + 18);
  ctx.fillStyle = 'rgba(110, 200, 235, 0.35)';
  ctx.fillRect(x + 12, y + 25, w - 24, 1);
  ctx.font = '11.5px "Segoe UI", system-ui, sans-serif';
  let cy = y + 42;
  for (const entry of entries.slice(-maxEntries)) {
    ctx.fillStyle = DIM;
    ctx.fillText(`DAY ${String(entry.day).padStart(2, '0')}`, x + 12, cy);
    ctx.fillStyle = INK;
    const lines = wrapText(ctx, entry.text, w - 76, 2);
    lines.forEach((ln, i) => ctx.fillText(ln, x + 62, cy + i * 14));
    cy += lines.length * 14 + 7;
    if (cy > y + h - 12) break;
  }
}

/** A centred discovery banner: the moment a find lands, frozen for the screenshot. */
export function drawBanner(ctx, cx, y, title, sub) {
  ctx.font = '800 21px "Segoe UI", system-ui, sans-serif';
  const tw = ctx.measureText(title).width;
  const w = tw + 72;
  panel(ctx, cx - w / 2, y, w, sub ? 58 : 40, 'rgba(255, 207, 110, 0.65)');
  ctx.fillStyle = GOLD;
  ctx.textAlign = 'center';
  ctx.fillText(title, cx, y + 26);
  if (sub) {
    ctx.font = '11.5px "Segoe UI", system-ui, sans-serif';
    ctx.fillStyle = INK;
    ctx.fillText(sub, cx, y + 46);
  }
  ctx.textAlign = 'left';
}

/** The one-line control hint at the foot of the screen, in play only. */
export function drawHint(ctx, text, w = 1280, h = 720) {
  ctx.font = '11px "Segoe UI", system-ui, sans-serif';
  const tw = ctx.measureText(text).width;
  ctx.fillStyle = 'rgba(4, 12, 22, 0.72)';
  ctx.beginPath();
  ctx.roundRect((w - tw) / 2 - 14, h - 30, tw + 28, 21, 10);
  ctx.fill();
  ctx.fillStyle = DIM;
  ctx.textAlign = 'center';
  ctx.fillText(text, w / 2, h - 16);
  ctx.textAlign = 'left';
}
