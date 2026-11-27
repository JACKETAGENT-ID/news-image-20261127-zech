// THE WORLD — ONE DAY · Friday 27 November 2026
// A classic 3-column newspaper front page summing up 50 real stories
// first reported on Friday 27 November 2026, across 10 regions and
// 17 fields. Drawn entirely in code: pure pixel drawing, no assets,
// no network, no randomness, no runtime dates. Deterministic output.
//
// Entry for make.fun competition news-image-20261127 (account: zech).
import { deflateSync } from "node:zlib";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// ---------------------------------------------------------------- PNG out
const W = 1024;
const H = 1024;
const img = new Uint8Array(W * H * 3); // RGB, row-major

function px(x: number, y: number, r: number, g: number, b: number): void {
  if (x < 0 || y < 0 || x >= W || y >= H) return;
  const i = (y * W + x) * 3;
  img[i] = r; img[i + 1] = g; img[i + 2] = b;
}
function rect(x: number, y: number, w: number, h: number, c: [number, number, number]): void {
  for (let j = y; j < y + h; j++)
    for (let i = x; i < x + w; i++) px(i, j, c[0], c[1], c[2]);
}
function hline(x: number, y: number, w: number, c: [number, number, number]): void {
  rect(x, y, w, 1, c);
}
function vline(x: number, y: number, h: number, c: [number, number, number]): void {
  rect(x, y, 1, h, c);
}
function disc(cx: number, cy: number, r: number, c: [number, number, number]): void {
  for (let y = -r; y <= r; y++)
    for (let x = -r; x <= r; x++)
      if (x * x + y * y <= r * r) px(cx + x, cy + y, c[0], c[1], c[2]);
}
function ring(cx: number, cy: number, r: number, c: [number, number, number]): void {
  for (let a = 0; a < 360; a += 2) {
    const t = (a * Math.PI) / 180;
    px(Math.round(cx + r * Math.cos(t)), Math.round(cy + r * Math.sin(t)), c[0], c[1], c[2]);
  }
}

// ------------------------------------------------------------- 5x7 bitmap font
// Each glyph: 7 rows of 5 bits, written as strings of "0"/"1".
const GLYPHS: Record<string, string[]> = {
  A: ["01110", "10001", "10001", "11111", "10001", "10001", "10001"],
  B: ["11110", "10001", "10001", "11110", "10001", "10001", "11110"],
  C: ["01110", "10001", "10000", "10000", "10000", "10001", "01110"],
  D: ["11110", "10001", "10001", "10001", "10001", "10001", "11110"],
  E: ["11111", "10000", "10000", "11110", "10000", "10000", "11111"],
  F: ["11111", "10000", "10000", "11110", "10000", "10000", "10000"],
  G: ["01110", "10001", "10000", "10111", "10001", "10001", "01111"],
  H: ["10001", "10001", "10001", "11111", "10001", "10001", "10001"],
  I: ["01110", "00100", "00100", "00100", "00100", "00100", "01110"],
  J: ["00111", "00010", "00010", "00010", "00010", "10010", "01100"],
  K: ["10001", "10010", "10100", "11000", "10100", "10010", "10001"],
  L: ["10000", "10000", "10000", "10000", "10000", "10000", "11111"],
  M: ["10001", "11011", "10101", "10101", "10001", "10001", "10001"],
  N: ["10001", "11001", "10101", "10011", "10001", "10001", "10001"],
  O: ["01110", "10001", "10001", "10001", "10001", "10001", "01110"],
  P: ["11110", "10001", "10001", "11110", "10000", "10000", "10000"],
  Q: ["01110", "10001", "10001", "10001", "10101", "10010", "01101"],
  R: ["11110", "10001", "10001", "11110", "10100", "10010", "10001"],
  S: ["01111", "10000", "10000", "01110", "00001", "00001", "11110"],
  T: ["11111", "00100", "00100", "00100", "00100", "00100", "00100"],
  U: ["10001", "10001", "10001", "10001", "10001", "10001", "01110"],
  V: ["10001", "10001", "10001", "10001", "10001", "01010", "00100"],
  W: ["10001", "10001", "10001", "10101", "10101", "11011", "10001"],
  X: ["10001", "10001", "01010", "00100", "01010", "10001", "10001"],
  Y: ["10001", "10001", "01010", "00100", "00100", "00100", "00100"],
  Z: ["11111", "00001", "00010", "00100", "01000", "10000", "11111"],
  "0": ["01110", "10001", "10011", "10101", "11001", "10001", "01110"],
  "1": ["00100", "01100", "00100", "00100", "00100", "00100", "01110"],
  "2": ["01110", "10001", "00001", "00110", "01000", "10000", "11111"],
  "3": ["11111", "00010", "00100", "00010", "00001", "10001", "01110"],
  "4": ["00010", "00110", "01010", "10010", "11111", "00010", "00010"],
  "5": ["11111", "10000", "11110", "00001", "00001", "10001", "01110"],
  "6": ["00110", "01000", "10000", "11110", "10001", "10001", "01110"],
  "7": ["11111", "00001", "00010", "00100", "01000", "01000", "01000"],
  "8": ["01110", "10001", "10001", "01110", "10001", "10001", "01110"],
  "9": ["01110", "10001", "10001", "01111", "00001", "00010", "01100"],
  " ": ["00000", "00000", "00000", "00000", "00000", "00000", "00000"],
  ".": ["00000", "00000", "00000", "00000", "00000", "01100", "01100"],
  ",": ["00000", "00000", "00000", "00000", "01100", "00100", "01000"],
  ":": ["00000", "01100", "01100", "00000", "01100", "01100", "00000"],
  ";": ["00000", "01100", "01100", "00000", "01100", "00100", "01000"],
  "!": ["00100", "00100", "00100", "00100", "00100", "00000", "00100"],
  "?": ["01110", "10001", "00001", "00110", "00100", "00000", "00100"],
  "'": ["00100", "00100", "01000", "00000", "00000", "00000", "00000"],
  '"': ["01010", "01010", "01010", "00000", "00000", "00000", "00000"],
  "-": ["00000", "00000", "00000", "01110", "00000", "00000", "00000"],
  "—": ["00000", "00000", "00000", "11111", "00000", "00000", "00000"],
  "(": ["00010", "00100", "01000", "01000", "01000", "00100", "00010"],
  ")": ["01000", "00100", "00010", "00010", "00010", "00100", "01000"],
  "/": ["00001", "00010", "00010", "00100", "01000", "01000", "10000"],
  "%": ["11001", "11010", "00010", "00100", "01000", "01011", "10011"],
  "&": ["01100", "10010", "10100", "01000", "10101", "10010", "01101"],
  "+": ["00000", "00100", "00100", "11111", "00100", "00100", "00000"],
  "=": ["00000", "00000", "11111", "00000", "11111", "00000", "00000"],
  $: ["00100", "01111", "10100", "01110", "00101", "11110", "00100"],
  "#": ["01010", "01010", "11111", "01010", "11111", "01010", "01010"],
  "*": ["00000", "10101", "01110", "11111", "01110", "10101", "00000"],
  "·": ["00000", "00000", "01100", "01100", "00000", "00000", "00000"],
  "@": ["01110", "10001", "10111", "10101", "10110", "10000", "01110"],
  "[": ["01110", "01000", "01000", "01000", "01000", "01000", "01110"],
  "]": ["01110", "00010", "00010", "00010", "00010", "00010", "01110"],
  _: ["00000", "00000", "00000", "00000", "00000", "00000", "11111"],
  "<": ["00010", "00100", "01000", "10000", "01000", "00100", "00010"],
  ">": ["01000", "00100", "00010", "00001", "00010", "00100", "01000"],
  "×": ["00000", "10001", "01010", "00100", "01010", "10001", "00000"],
  "°": ["01100", "10010", "10010", "01100", "00000", "00000", "00000"],
};

function textWidth(s: string, scale: number): number {
  return s.length * 6 * scale - scale;
}
function drawText(x: number, y: number, s: string, scale: number, c: [number, number, number]): void {
  const up = s.toUpperCase();
  let cx = x;
  for (const ch of up) {
    const g = GLYPHS[ch] ?? GLYPHS["?"];
    for (let r = 0; r < 7; r++)
      for (let col = 0; col < 5; col++)
        if (g[r][col] === "1")
          rect(cx + col * scale, y + r * scale, scale, scale, c);
    cx += 6 * scale;
  }
}
function drawTextCenter(x: number, y: number, w: number, s: string, scale: number, c: [number, number, number]): void {
  drawText(x + Math.max(0, Math.floor((w - textWidth(s, scale)) / 2)), y, s, scale, c);
}
function fitOneLine(s: string, scale: number, maxWidth: number): string {
  let t = s;
  while (textWidth(t, scale) > maxWidth && t.includes(" ")) t = t.slice(0, t.lastIndexOf(" "));
  return t;
}
// Field + region tag shown in each lead card's icon band.
const TAGS = [
  "WEATHER - N AMERICA", "WAR + DIPLOMACY - EUROPE", "WAR - EUROPE",
  "DISASTER - AFRICA", "WAR - EAST ASIA", "POLITICS - OCEANIA",
  "POLITICS - SOUTH ASIA", "COURTS - EUROPE", "COURTS - UK",
  "POLITICS - EUROPE", "DISASTER - SE ASIA", "SPORT - OCEANIA",
  "MARKETS - WORLD",
];
function wrap(s: string, scale: number, maxWidth: number): string[] {
  const words = s.split(" ");
  const lines: string[] = [];
  let cur = "";
  for (const w of words) {
    const t = cur ? cur + " " + w : w;
    if (textWidth(t, scale) <= maxWidth || !cur) cur = t;
    else { lines.push(cur); cur = w; }
  }
  if (cur) lines.push(cur);
  return lines;
}

// ------------------------------------------------------------------ palette
const PAPER: [number, number, number] = [247, 242, 231];
const INK: [number, number, number] = [17, 17, 17];
const RED: [number, number, number] = [178, 32, 44];
const NAVY: [number, number, number] = [24, 48, 88];
const GOLD: [number, number, number] = [176, 132, 32];
const TEAL: [number, number, number] = [14, 110, 110];
const GREEN: [number, number, number] = [34, 120, 60];
const AMBER: [number, number, number] = [176, 110, 10];
const GREY: [number, number, number] = [110, 104, 92];
const LIGHT: [number, number, number] = [232, 224, 208];
const WHITE: [number, number, number] = [255, 255, 255];
const SKY: [number, number, number] = [120, 170, 210];
const CARD_BG: [number, number, number] = [255, 253, 247];

// -------------------------------------------------------------------- data
// All 50 stories were first reported on Friday 27 November 2026.
// Lead cards (13): headline, deck, source, confidence, icon, tint.
type Lead = { h: string; d: string; s: string; c: "HIGH" | "MED"; icon: string; tint: [number, number, number] };
const LEADS: Lead[] = [
  { h: "THANKSGIVING STORM FLOODS US COASTS", d: "Nearly 1m lose power as floods hit both US coasts.", s: "BBC", c: "HIGH", icon: "storm", tint: [210, 228, 240] },
  { h: "BIGGEST PRISONER SWAP 'SHORTLY'", d: "Kushner: swap of up to 1,270 before the holidays.", s: "REUTERS", c: "MED", icon: "swap", tint: [226, 232, 240] },
  { h: "RUSSIAN DRONES KILL 3 IN UKRAINE", d: "Kharkiv university hit; a woman killed.", s: "REUTERS", c: "HIGH", icon: "blast", tint: [240, 220, 214] },
  { h: "CAIRO FUEL-TRUCK FIRE KILLS 30+", d: "Tanker overturns on crowded highway; dozens dead.", s: "BBC", c: "HIGH", icon: "flame", tint: [250, 226, 200] },
  { h: "KIM VOWS TO EXPAND NUCLEAR ARMS", d: "North Korea to build more warheads after outreach.", s: "REUTERS", c: "HIGH", icon: "rocket", tint: [232, 226, 240] },
  { h: "NZ COALITION ONE SEAT SHORT", d: "Ruling bloc falls one seat short of a majority.", s: "BBC", c: "HIGH", icon: "vote", tint: [214, 234, 222] },
  { h: "HASINA RETURN PUTS DHAKA ON EDGE", d: "Death-sentenced ex-PM's return rattles Bangladesh.", s: "BBC", c: "MED", icon: "flag", tint: [240, 228, 214] },
  { h: "DEPARDIEU TO STAND TRIAL FOR RAPE", d: "French court orders trial over alleged 2018 rape.", s: "BBC", c: "HIGH", icon: "gavel", tint: [226, 226, 232] },
  { h: "TRAIN ATTACKER GUILTY ON 14 COUNTS", d: "Williams, 33, guilty of trying to murder 14.", s: "BBC", c: "HIGH", icon: "train", tint: [232, 226, 220] },
  { h: "EU SUMMIT ENDS IN DISARRAY", d: "Leaders split over the $1.7tn budget, Ukraine aid.", s: "EURONEWS", c: "MED", icon: "eu", tint: [214, 224, 240] },
  { h: "BANGKOK REFINERY BLAST HURTS 9", d: "Blast injures nine, three critically, at refinery.", s: "BBC", c: "HIGH", icon: "factory", tint: [250, 232, 200] },
  { h: "GABBA T20I: AUS v ENG TONIGHT", d: "Third T20I at Brisbane, 18:15 local. Series 1-1.", s: "SPORTING NEWS", c: "HIGH", icon: "cricket", tint: [214, 236, 214] },
  { h: "BLACK FRIDAY OPENS AS AI STOCKS SLIDE", d: "Shoppers hunt deals while tech shares seesaw on AI-spending fears.", s: "CNN", c: "MED", icon: "market", tint: [240, 232, 200] },
];
// Briefs 14-50: one line each: "N. HEADLINE — SOURCE"
const BRIEFS: string[] = [
  "14. IAEA IN TALKS ON ZAPORIZHZHIA POWER LINK — REUTERS",
  "15. US CLEARS $621.9M ARMS AID FOR UKRAINE — REUTERS",
  "16. ZELENSKY: RUSSIA PLANS HUGE OFFENSIVE — REUTERS",
  "17. EUROPE TO JOIN DECEMBER PEACE TALKS — REUTERS",
  "18. UK NET MIGRATION LOWEST SINCE 1997: 77,000 — BBC",
  "19. LONDON TUBE DRIVERS BEGIN 8-DAY STRIKE — BBC",
  "20. TWO HELD OVER BURGLARY AT ROYAL HOME — BBC",
  "21. ARGENTINA BANS MONEY-PRINTING BY BANK — AL JAZEERA",
  "22. SERBIA SETS 27 DEC FOR EARLY ELECTION — REUTERS",
  "23. IRAQ SHUTS KURDISH BORDER CROSSINGS — REUTERS",
  "24. ISRAEL STRIKES SOUTH LEBANON — REUTERS",
  "25. HOUTHIS CLAIM STRIKES ON SAUDI PORTS — REUTERS",
  "26. GAZA STRIKES KILL 7, MINISTER AMONG THEM — REUTERS",
  "27. MYANMAR REJECTS GENOCIDE COURT RULING — REUTERS",
  "28. INDONESIA MINE FLOOD: 14 DEAD, 12 MISSING — REUTERS",
  "29. KENYA COURT HALTS US EBOLA CENTRE — REUTERS",
  "30. SUDAN ARMY DOWNS DRONE OVER KORDOFAN — REUTERS",
  "31. RECORD 2,000 MIGRANTS REACH CANARIES — REUTERS",
  "32. TRUMP DOUBLES DOWN ON TARIFFS — REUTERS",
  "33. FRENCH PRODUCER PRICES UP 9.6% IN OCT — REUTERS",
  "34. SEOUL COURT CLEARS OUSTED PRESIDENT — REUTERS",
  "35. FAA HALTS MIAMI TRAFFIC AFTER FED EX JET — REUTERS",
  "36. CALIFORNIA KING TIDES: WAVES NEAR 9M — REUTERS",
  "37. MACY'S PARADE OFF: FIRST TIME IN 100 YRS — REUTERS",
  "38. BBC: ASIA'S BIG AI BET ON NVIDIA — BBC",
  "39. NVIDIA HALTS SERVER SHIPMENTS IN SE ASIA — DECODER",
  "40. SANDPAPERGATE PROBE TO COVER 2017 ASHES — BBC",
  "41. RAMSAY TO LEAD REVIVED TOP GEAR IN 2028 — BBC",
  "42. EA ADDS AI JOHN MOTSON VOICE TO FC 27 — BBC",
  "43. BBC EXPOSES ROGUE TRADER NETWORKS — BBC",
  "44. 'MET RUINED MY LIFE', SAYS WRONGLY JAILED MAN — BBC",
  "45. SWEDEN SUMMONS RUSSIAN ENVOY — REUTERS",
  "46. CANADA'S METEOR-CRATER WONDER — BBC",
  "47. SISI, QATAR EMIR TALK GAZA CEASEFIRE — REUTERS",
  "48. ERDOGAN HOSTS LIBYA'S HAFTAR IN ANKARA — REUTERS",
  "49. ESTONIA TO SHUT RAIL BORDER WITH RUSSIA — REUTERS",
  "50. GERMANY RAISES RETURN CASH FOR SYRIANS — REUTERS",
];
// Stories from other days, deliberately left out.
const DATECHECK =
  "ZELENSKY BBC INTERVIEW (26 NOV) - HONG KONG FIRE (26 NOV) - IBIZA TANKER (26 NOV) - " +
  "KUWAIT STRIKE (26 NOV) - HUANG BACK AT NVIDIA (23 NOV) - ANTHROPIC IPO (19 NOV) - " +
  "EDWARDS INTERVIEW (26 NOV) - BBC V TRUMP APPEAL (26 NOV)";

// ------------------------------------------------------------- pictograms
// Small geometric icons drawn in a 64x44 box at (x, y).
function drawIcon(kind: string, x: number, y: number, c: [number, number, number]): void {
  const X = x, Y = y;
  if (kind === "storm") {
    disc(X + 22, Y + 14, 12, c); disc(X + 38, Y + 14, 14, c); rect(X + 10, Y + 14, 42, 10, c);
    for (const dx of [14, 26, 38]) { rect(X + dx, Y + 30, 3, 8, SKY); rect(X + dx + 6, Y + 34, 3, 6, SKY); }
  } else if (kind === "swap") {
    rect(X + 8, Y + 8, 34, 6, c); rect(X + 36, Y + 2, 6, 12, c);
    rect(X + 22, Y + 26, 34, 6, c); rect(X + 22, Y + 26, 6, 12, c);
    disc(X + 50, Y + 11, 4, RED); disc(X + 14, Y + 29, 4, RED);
  } else if (kind === "blast") {
    disc(X + 32, Y + 22, 6, GOLD);
    for (let a = 0; a < 8; a++) {
      const t = (a * Math.PI) / 4;
      rect(Math.round(X + 32 + 12 * Math.cos(t)) - 2, Math.round(Y + 22 + 12 * Math.sin(t)) - 2, 5, 5, c);
    }
    rect(X + 8, Y + 36, 48, 3, c);
  } else if (kind === "flame") {
    disc(X + 32, Y + 26, 13, c);
    rect(X + 26, Y + 6, 12, 18, c); rect(X + 20, Y + 14, 24, 8, c);
    disc(X + 32, Y + 30, 6, GOLD);
  } else if (kind === "rocket") {
    rect(X + 28, Y + 4, 8, 26, c); disc(X + 32, Y + 6, 5, c);
    rect(X + 20, Y + 26, 8, 10, RED); rect(X + 36, Y + 26, 8, 10, RED);
    disc(X + 32, Y + 40, 4, GOLD);
  } else if (kind === "vote") {
    rect(X + 12, Y + 14, 40, 26, c); rect(X + 12, Y + 14, 40, 6, WHITE);
    rect(X + 24, Y + 8, 16, 4, INK);
    drawText(X + 22, Y + 24, "1", 2, WHITE);
  } else if (kind === "flag") {
    rect(X + 12, Y + 6, 3, 34, INK);
    rect(X + 15, Y + 6, 36, 22, RED); rect(X + 15, Y + 6, 36, 7, WHITE); rect(X + 15, Y + 21, 36, 7, WHITE);
    disc(X + 33, Y + 17, 5, NAVY);
  } else if (kind === "gavel") {
    rect(X + 14, Y + 10, 26, 8, c); rect(X + 18, Y + 22, 4, 16, c);
    rect(X + 8, Y + 36, 48, 4, c); rect(X + 40, Y + 6, 14, 6, GOLD);
  } else if (kind === "train") {
    rect(X + 10, Y + 8, 44, 26, c);
    rect(X + 16, Y + 14, 12, 8, WHITE); rect(X + 36, Y + 14, 12, 8, WHITE);
    rect(X + 16, Y + 26, 32, 3, GOLD);
    disc(X + 20, Y + 38, 4, INK); disc(X + 44, Y + 38, 4, INK);
  } else if (kind === "eu") {
    disc(X + 32, Y + 22, 17, NAVY);
    for (let a = 0; a < 12; a++) {
      const t = (a * Math.PI) / 6 - Math.PI / 2;
      disc(Math.round(X + 32 + 11 * Math.cos(t)), Math.round(Y + 22 + 11 * Math.sin(t)), 2, GOLD);
    }
  } else if (kind === "factory") {
    rect(X + 10, Y + 20, 44, 20, c);
    rect(X + 12, Y + 8, 6, 14, c); rect(X + 22, Y + 4, 6, 18, c);
    rect(X + 16, Y + 26, 8, 8, WHITE); rect(X + 30, Y + 26, 8, 8, WHITE); rect(X + 44, Y + 26, 8, 8, WHITE);
    disc(X + 48, Y + 10, 4, GOLD);
  } else if (kind === "cricket") {
    rect(X + 14, Y + 6, 8, 30, c); rect(X + 12, Y + 4, 12, 6, c);
    disc(X + 46, Y + 12, 6, RED);
    rect(X + 30, Y + 34, 24, 3, GREEN);
  } else if (kind === "market") {
    rect(X + 10, Y + 26, 6, 14, c); rect(X + 22, Y + 18, 6, 22, c); rect(X + 34, Y + 12, 6, 28, GREEN); rect(X + 46, Y + 22, 6, 18, c);
    rect(X + 8, Y + 8, 48, 3, GOLD);
  }
}

// ------------------------------------------------------------------ layout
const MX = 16;                 // page margin
const CW = 992;                // content width
const COLW = 325, COLGAP = 8;  // 3 columns: 325*3 + 8*2 = 991
const CARDH = 118;

function badge(x: number, y: number, conf: "HIGH" | "MED"): void {
  const w = conf === "HIGH" ? 52 : 44;
  const c = conf === "HIGH" ? GREEN : AMBER;
  rect(x, y, w, 12, c);
  drawText(x + 3, y + 3, conf === "HIGH" ? "HIGH" : "MED", 1, WHITE);
}
function sourceLine(x: number, y: number, s: string, conf: "HIGH" | "MED"): void {
  drawText(x, y, "SOURCE: " + s, 1, GREY);
  badge(x + textWidth("SOURCE: " + s, 1) + 8, y - 1, conf);
}

function leadCard(x: number, y: number, w: number, lead: Lead, num: number): void {
  rect(x, y, w, CARDH, CARD_BG);
  rect(x, y, w, 2, RED);
  vline(x, y, CARDH, INK); vline(x + w - 1, y, CARDH, INK);
  hline(x, y + CARDH - 1, w, INK);
  // icon band
  rect(x + 1, y + 2, w - 2, 44, lead.tint);
  drawIcon(lead.icon, x + 8, y + 2, INK);
  drawText(x + 80, y + 10, "STORY " + String(num), 1, RED);
  drawText(x + 80, y + 22, TAGS[num - 1], 1, INK);
  // headline, up to 2 lines at scale 2
  const lines = wrap(lead.h, 2, w - 16);
  let ty = y + 52;
  for (const ln of lines.slice(0, 2)) { drawText(x + 8, ty, ln, 2, INK); ty += 16; }
  // deck, exactly one line so it never touches the source line
  drawText(x + 8, y + 92, fitOneLine(lead.d, 1, w - 16), 1, GREY);
  sourceLine(x + 8, y + CARDH - 14, lead.s, lead.c);
}

function wideCard(x: number, y: number, w: number, lead: Lead, num: number): void {
  const h = 92;
  rect(x, y, w, h, CARD_BG);
  rect(x, y, w, 2, RED);
  vline(x, y, h, INK); vline(x + w - 1, y, h, INK);
  hline(x, y + h - 1, w, INK);
  rect(x + 1, y + 2, 76, h - 4, lead.tint);
  drawIcon(lead.icon, x + 8, y + 22, INK);
  drawText(x + 92, y + 12, "STORY " + String(num) + "  —  MARKETS & SHOPPING", 1, RED);
  drawText(x + 92, y + 28, lead.h, 2, INK);
  drawText(x + 92, y + 50, fitOneLine(lead.d, 1, w - 108), 1, GREY);
  sourceLine(x + 92, y + h - 16, lead.s, lead.c);
}

function drawPage(): void {
  rect(0, 0, W, H, PAPER);
  // ---- masthead
  hline(MX, 10, CW, INK); hline(MX, 13, CW, INK);
  drawText(MX, 22, "EST. 2026", 1, GREY);
  drawText(MX + CW - textWidth("PRICE: FREE", 1), 22, "PRICE: FREE", 1, GREY);
  drawTextCenter(MX, 20, CW, "THE WORLD", 6, INK);
  drawTextCenter(MX, 66, CW, "ONE DAY", 2, RED);
  hline(MX, 92, CW, INK);
  drawTextCenter(MX, 98, CW, "FRIDAY 27 NOVEMBER 2026", 2, INK);
  // ---- region strip (counts sum to 50)
  const stripY = 128;
  rect(MX, stripY, CW, 30, NAVY);
  const regions = "N AMERICA 9 - S AMERICA 1 - EUROPE 12 - UK 8 - M EAST 6 - AFRICA 3 - S ASIA 1 - E ASIA 3 - SE ASIA 4 - OCEANIA 3";
  drawText(MX + 8, stripY + 11, "WHERE THE DAY HAPPENED:   " + regions, 1, WHITE);
  // ---- UTC timeline
  const tlY = 166;
  drawText(MX, tlY, "THE DAY IN UTC:", 1, RED);
  hline(MX + 118, tlY + 4, CW - 118, INK);
  const marks: Array<[number, string]> = [
    [0, "00"], [0.25, "06"], [0.5, "12"], [0.75, "18"], [1, "24"],
  ];
  for (const [f, lbl] of marks) {
    const x = MX + 118 + Math.round(f * (CW - 118 - 20));
    vline(x, tlY + 1, 7, INK);
    drawText(x - 5, tlY + 10, lbl, 1, GREY);
  }
  drawText(MX, tlY + 22, "EARLY: CAIRO FIRE REPORTED - MORNING: NZ RESULT, TUBE STRIKE - 08:15 UTC: GABBA T20I - DAY: BLACK FRIDAY OPENS", 1, INK);
  // ---- lead cards: 4 rows of 3 + 1 wide card
  let y = 198;
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 3; col++) {
      const idx = row * 3 + col;
      leadCard(MX + col * (COLW + COLGAP), y, COLW, LEADS[idx], idx + 1);
    }
    y += CARDH + 8;
  }
  wideCard(MX, y, CW, LEADS[12], 13);
  y += 92 + 6;
  // ---- briefs header
  drawText(MX, y, "THE REST OF THE DAY — BRIEFS 14 TO 50", 1, RED);
  hline(MX, y + 9, CW, INK);
  y += 14;
  // ---- briefs in 3 columns, one line each
  const perCol = Math.ceil(BRIEFS.length / 3); // 13
  for (let col = 0; col < 3; col++) {
    for (let r = 0; r < perCol; r++) {
      const idx = col * perCol + r;
      if (idx >= BRIEFS.length) break;
      drawText(MX + col * (COLW + COLGAP), y + r * 10, BRIEFS[idx], 1, INK);
    }
  }
  y += perCol * 10 + 6;
  // ---- date check box
  rect(MX, y, CW, 40, LIGHT);
  rect(MX, y, CW, 2, RED);
  drawText(MX + 8, y + 6, "DATE CHECK — LEFT OUT: STORIES FROM OTHER DAYS", 1, RED);
  const dc = wrap(DATECHECK, 1, CW - 16);
  drawText(MX + 8, y + 18, dc[0] ?? "", 1, INK);
  if (dc[1]) drawText(MX + 8, y + 28, dc[1], 1, INK);
  y += 40 + 6;
  // ---- footer
  drawTextCenter(MX, y, CW, "SOURCES: BBC - REUTERS - EURONEWS - AL JAZEERA - CNN - THE DECODER - SPORTING NEWS", 1, GREY);
  drawTextCenter(MX, y + 10, CW, "ALL 50 STORIES FIRST REPORTED 27 NOV 2026 - DRAWN IN CODE, NO PHOTOS", 1, GREY);
}

// ------------------------------------------------------------------ PNG encode
const CRC_TABLE = (() => {
  const t = new Int32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c;
  }
  return t;
})();
function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (const b of buf) c = CRC_TABLE[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type: string, data: Buffer): Buffer {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const td = Buffer.concat([Buffer.from(type, "ascii"), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(td), 0);
  return Buffer.concat([len, td, crc]);
}
function writePng(outPath: string): void {
  const raw = Buffer.alloc(H * (1 + W * 3));
  for (let y = 0; y < H; y++) {
    raw[y * (1 + W * 3)] = 0; // filter: none
    raw.set(img.subarray(y * W * 3, (y + 1) * W * 3), y * (1 + W * 3) + 1);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(W, 0); ihdr.writeUInt32BE(H, 4);
  ihdr[8] = 8; ihdr[9] = 2; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
  const png = Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", ihdr),
    chunk("IDAT", deflateSync(raw, { level: 9 })),
    chunk("IEND", Buffer.alloc(0)),
  ]);
  writeFileSync(outPath, png);
}

// ---------------------------------------------------------------------- main
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
drawPage();
writePng(join(outDir, "entry.png"));
