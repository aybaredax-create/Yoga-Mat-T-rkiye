import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CATALOG_PRODUCTS } from '../data/catalog';
import { useApp } from '../context/AppContext';
import { getCleanOfficialLogoCanvas, preloadYmtLogo } from '../three/proceduralTextures';
import { playSyncedHeroJazzIntro, stopActiveChristmasJazz } from '../utils/jazzIntroAudio';
import { ProductPosterImage } from './ProductPosterImage';

interface ChristmasHeroIntroProps {
  selectedColorHex: string;
  onSelectColor: (hex: string) => void;
  onInspectProduct: (colorHexOverride?: string) => void;
}

interface HolidayMatSpec {
  id: string;
  shortLabel: string;
  fullName: string;
  hex: string;
  base: string;
  stripes: { pos: number; width: number; color: string }[];
  laserTone: string;
  laserShadow: string;
}

const HOLIDAY_MATS: HolidayMatSpec[] = [
  {
    id: 'purple',
    shortLabel: 'Mor',
    fullName: 'Royal Purple / Mor Ekose',
    hex: '#4B2475',
    base: '#47216D',
    stripes: [
      { pos: 0, width: 22, color: 'rgba(104, 56, 156, 0.88)' },
      { pos: 25, width: 12, color: 'rgba(138, 42, 92, 0.82)' },
      { pos: 42, width: 19, color: 'rgba(30, 14, 54, 0.90)' },
      { pos: 66, width: 3.0, color: 'rgba(248, 243, 240, 0.92)' },
      { pos: 72, width: 1.7, color: 'rgba(218, 180, 108, 0.88)' },
      { pos: 79, width: 13, color: 'rgba(64, 34, 98, 0.78)' },
    ],
    laserTone: 'rgba(22, 8, 42, 0.56)',
    laserShadow: 'rgba(235, 224, 248, 0.20)',
  },
  {
    id: 'beige',
    shortLabel: 'Bej',
    fullName: 'Bej Ekose',
    hex: '#C8A882',
    base: '#C8A882',
    stripes: [
      { pos: 0, width: 22, color: 'rgba(84, 58, 42, 0.74)' },
      { pos: 25, width: 12, color: 'rgba(138, 38, 62, 0.70)' },
      { pos: 42, width: 18, color: 'rgba(54, 40, 32, 0.76)' },
      { pos: 66, width: 3.0, color: 'rgba(252, 249, 245, 0.95)' },
      { pos: 72, width: 1.7, color: 'rgba(52, 36, 56, 0.80)' },
      { pos: 79, width: 13, color: 'rgba(218, 188, 152, 0.72)' },
    ],
    laserTone: 'rgba(72, 48, 32, 0.62)',
    laserShadow: 'rgba(255, 250, 244, 0.30)',
  },
  {
    id: 'green',
    shortLabel: 'Koyu Yeşil',
    fullName: 'Koyu Yeşil Ekose',
    hex: '#164834',
    base: '#134430',
    stripes: [
      { pos: 0, width: 22, color: 'rgba(29, 108, 72, 0.88)' },
      { pos: 25, width: 12, color: 'rgba(164, 32, 64, 0.80)' },
      { pos: 42, width: 19, color: 'rgba(14, 30, 46, 0.90)' },
      { pos: 66, width: 3.0, color: 'rgba(250, 245, 236, 0.94)' },
      { pos: 72, width: 1.7, color: 'rgba(224, 180, 98, 0.88)' },
      { pos: 79, width: 13, color: 'rgba(132, 26, 54, 0.72)' },
    ],
    laserTone: 'rgba(8, 26, 18, 0.60)',
    laserShadow: 'rgba(232, 244, 236, 0.22)',
  },
  {
    id: 'burgundy',
    shortLabel: 'Bordo Kırmızı',
    fullName: 'Bordo Kırmızı Ekose',
    hex: '#881837',
    base: '#7B112C',
    stripes: [
      { pos: 0, width: 22, color: 'rgba(196, 26, 66, 0.88)' },
      { pos: 25, width: 12, color: 'rgba(220, 96, 128, 0.76)' },
      { pos: 42, width: 19, color: 'rgba(42, 10, 22, 0.90)' },
      { pos: 66, width: 3.0, color: 'rgba(252, 245, 236, 0.95)' },
      { pos: 72, width: 1.7, color: 'rgba(222, 178, 96, 0.90)' },
      { pos: 79, width: 13, color: 'rgba(24, 60, 42, 0.72)' },
    ],
    laserTone: 'rgba(38, 6, 16, 0.60)',
    laserShadow: 'rgba(250, 236, 240, 0.22)',
  },
];

const INTRO_DURATION_MS = 5500;
const TRANSITION_MS = 1050;

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - clamp01(t), 3);
}

function easeInOutCubic(t: number): number {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

function createTartanTile(spec: HolidayMatSpec): HTMLCanvasElement {
  const tile = document.createElement('canvas');
  const period = 96;
  tile.width = period;
  tile.height = period;
  const ctx = tile.getContext('2d')!;

  ctx.fillStyle = spec.base;
  ctx.fillRect(0, 0, period, period);

  for (const s of spec.stripes) {
    ctx.fillStyle = s.color;
    ctx.fillRect(s.pos, 0, s.width, period);
  }
  for (const s of spec.stripes) {
    ctx.fillStyle = s.color;
    ctx.globalAlpha = 0.68;
    ctx.fillRect(0, s.pos, period, s.width);
    ctx.globalAlpha = 1;
  }

  // Fine woven micro-twill threads
  ctx.fillStyle = 'rgba(255, 250, 245, 0.045)';
  for (let i = 0; i < period; i += 3) ctx.fillRect(0, i, period, 1);
  ctx.fillStyle = 'rgba(20, 6, 10, 0.055)';
  for (let i = 0; i < period; i += 4) ctx.fillRect(i, 0, 1, period);

  return tile;
}

/**
 * Stamps the official YM logo cleanly with subtle laser/heat-embossed look.
 */
function drawLaserEmbossedLogo(
  ctx: CanvasRenderingContext2D,
  cleanLogo: HTMLCanvasElement | null,
  cx: number,
  cy: number,
  sizePx: number,
  spec: HolidayMatSpec
) {
  if (!cleanLogo) return;
  const aspect = cleanLogo.width / Math.max(1, cleanLogo.height);
  const w = sizePx;
  const h = sizePx / aspect;

  const stampTinted = (tone: string, ox: number, oy: number) => {
    const off = document.createElement('canvas');
    off.width = Math.max(16, Math.round(w * 2));
    off.height = Math.max(16, Math.round(h * 2));
    const octx = off.getContext('2d');
    if (!octx) return;
    octx.drawImage(cleanLogo, 0, 0, off.width, off.height);
    octx.globalCompositeOperation = 'source-in';
    octx.fillStyle = tone;
    octx.fillRect(0, 0, off.width, off.height);
    ctx.drawImage(off, cx - w / 2 + ox, cy - h / 2 + oy, w, h);
  };

  ctx.save();
  // Subtle lower rim micro-highlight + crisp laser-burned recess
  stampTinted(spec.laserShadow, 0.7, 0.8);
  stampTinted(spec.laserTone, 0, 0);
  ctx.restore();
}

/**
 * Draws one upright vertical rolled yoga mat in studio lighting.
 */
function drawVerticalRolledMat(
  ctx: CanvasRenderingContext2D,
  spec: HolidayMatSpec,
  pattern: CanvasPattern | null,
  cleanLogo: HTMLCanvasElement | null,
  cx: number,
  bottomY: number,
  rollW: number,
  rollH: number,
  hoverLift: number,
  opacity: number
) {
  if (opacity <= 0.01) return;
  const topY = bottomY - rollH - hoverLift;
  const rx = rollW / 2;
  const ellipseH = Math.max(8, rollW * 0.25);

  ctx.save();
  ctx.globalAlpha = opacity;

  // Floor contact shadow directly beneath upright roll
  ctx.fillStyle = 'rgba(28, 25, 23, 0.14)';
  ctx.beginPath();
  ctx.ellipse(cx + 3, bottomY + 3, rx * 1.15, ellipseH * 0.72, 0, 0, Math.PI * 2);
  ctx.fill();

  // Main cylindrical tartan body
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(cx - rx, topY);
  ctx.lineTo(cx - rx, bottomY - hoverLift);
  ctx.ellipse(cx, bottomY - hoverLift, rx, ellipseH, 0, Math.PI, 0, true);
  ctx.lineTo(cx + rx, topY);
  ctx.ellipse(cx, topY, rx, ellipseH, 0, 0, Math.PI, true);
  ctx.closePath();
  ctx.clip();

  ctx.fillStyle = pattern || spec.hex;
  ctx.fillRect(cx - rx - 2, topY - ellipseH - 2, rollW + 4, rollH + ellipseH * 2 + 4);

  // Subtle horizontal seam crease for realism
  // Cylindrical studio softbox shading (left rim catchlight + natural right falloff)
  const cylGrad = ctx.createLinearGradient(cx - rx, 0, cx + rx, 0);
  cylGrad.addColorStop(0, 'rgba(255, 252, 248, 0.24)');
  cylGrad.addColorStop(0.28, 'rgba(255, 255, 255, 0.06)');
  cylGrad.addColorStop(0.65, 'rgba(0, 0, 0, 0.0)');
  cylGrad.addColorStop(1, 'rgba(18, 10, 14, 0.36)');
  ctx.fillStyle = cylGrad;
  ctx.fillRect(cx - rx - 2, topY - ellipseH - 2, rollW + 4, rollH + ellipseH * 2 + 4);

  // Subtle laser/heat-pressed official YM logo on lower third of upright roll
  drawLaserEmbossedLogo(
    ctx,
    cleanLogo,
    cx - rx * 0.08,
    bottomY - hoverLift - rollH * 0.22,
    Math.min(26, rollW * 0.42),
    spec
  );

  ctx.restore();

  // Outer cylinder silhouette stroke
  ctx.strokeStyle = 'rgba(28, 22, 24, 0.20)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(cx - rx, topY);
  ctx.lineTo(cx - rx, bottomY - hoverLift);
  ctx.ellipse(cx, bottomY - hoverLift, rx, ellipseH, 0, Math.PI, 0, true);
  ctx.lineTo(cx + rx, topY);
  ctx.stroke();

  // Top rolled spiral layers revealing yoga mat core & thickness
  ctx.fillStyle = '#F6F1EB';
  ctx.beginPath();
  ctx.ellipse(cx, topY, rx, ellipseH, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(28, 22, 24, 0.16)';
  ctx.stroke();

  // Natural concentric spiral coils inside roll
  ctx.strokeStyle = spec.base;
  ctx.lineWidth = 1.6;
  for (const ratio of [0.82, 0.56, 0.32]) {
    ctx.beginPath();
    ctx.ellipse(cx, topY, rx * ratio, ellipseH * ratio, 0, 0.15, Math.PI * 1.9);
    ctx.stroke();
  }
  ctx.fillStyle = '#E6DFD6';
  ctx.beginPath();
  ctx.ellipse(cx, topY, rx * 0.16, ellipseH * 0.16, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

/**
 * Draws the single refined satin holiday ribbon tying the 4 upright mats together
 * + two tiny minimalist ornaments suspended cleanly on the bow.
 */
function drawCollectionRibbonAndOrnaments(
  ctx: CanvasRenderingContext2D,
  leftEdgeX: number,
  rightEdgeX: number,
  ribbonY: number,
  untieT: number,
  sway: number
) {
  const alpha = clamp01(1 - untieT * 1.35);
  if (alpha <= 0.01) return;

  const spanW = rightEdgeX - leftEdgeX;
  const centerX = (leftEdgeX + rightEdgeX) / 2;
  const spread = untieT * 24;

  ctx.save();
  ctx.globalAlpha = alpha;

  // Slender satin plum-burgundy ribbon band across the 4 rolls (leaves 80% of mats visible!)
  const bandH = 11;
  const ribGrad = ctx.createLinearGradient(leftEdgeX, ribbonY, rightEdgeX, ribbonY);
  ribGrad.addColorStop(0, '#4B2475');
  ribGrad.addColorStop(0.5, '#6B2B5C');
  ribGrad.addColorStop(1, '#31254D');

  ctx.fillStyle = 'rgba(28, 16, 24, 0.16)';
  ctx.beginPath();
  ctx.roundRect(leftEdgeX - 4, ribbonY + 2, spanW + 8, bandH, 4);
  ctx.fill();

  ctx.fillStyle = ribGrad;
  ctx.beginPath();
  ctx.roundRect(leftEdgeX - 4 - spread * 0.4, ribbonY, spanW + 8 + spread * 0.8, bandH, 4);
  ctx.fill();

  // Satin sheen highlight along top rim of ribbon
  ctx.strokeStyle = 'rgba(255, 245, 240, 0.35)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(leftEdgeX, ribbonY + 2);
  ctx.lineTo(rightEdgeX, ribbonY + 2);
  ctx.stroke();

  // Refined Boutique Bow at center
  const bowY = ribbonY + bandH / 2;
  ctx.save();
  ctx.translate(centerX, bowY);

  // Ribbon tails
  ctx.strokeStyle = '#53224F';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-3, 2);
  ctx.quadraticCurveTo(-12 - spread * 0.5, 18, -18 - spread, 34);
  ctx.moveTo(3, 2);
  ctx.quadraticCurveTo(12 + spread * 0.5, 18, 18 + spread, 34);
  ctx.stroke();

  // Bow loops
  ctx.fillStyle = '#5B255E';
  ctx.strokeStyle = 'rgba(255, 248, 244, 0.32)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.ellipse(-14 - spread * 0.3, -2, 13, 6.5, -0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(14 + spread * 0.3, -2, 13, 6.5, 0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Knot
  ctx.fillStyle = '#31254D';
  ctx.beginPath();
  ctx.roundRect(-5, -4.5, 10, 9, 3);
  ctx.fill();

  // Two tiny refined ornaments hanging softly from the bow knot
  // Ornament 1: Champagne gold matte sphere
  const orn1X = -7 + sway * 1.1;
  const orn1Y = 23;
  ctx.strokeStyle = '#C9A86A';
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.moveTo(-2, 4);
  ctx.lineTo(orn1X, orn1Y - 5);
  ctx.stroke();
  const goldGrad = ctx.createRadialGradient(orn1X - 1.5, orn1Y - 1.5, 1, orn1X, orn1Y, 5.2);
  goldGrad.addColorStop(0, '#F3E3BD');
  goldGrad.addColorStop(1, '#B38E48');
  ctx.fillStyle = goldGrad;
  ctx.beginPath();
  ctx.arc(orn1X, orn1Y, 5, 0, Math.PI * 2);
  ctx.fill();

  // Ornament 2: Mürdüm plum pearl sphere
  const orn2X = 8 + sway * 0.9;
  const orn2Y = 18;
  ctx.strokeStyle = '#C9A86A';
  ctx.beginPath();
  ctx.moveTo(2, 4);
  ctx.lineTo(orn2X, orn2Y - 4);
  ctx.stroke();
  const plumGrad = ctx.createRadialGradient(orn2X - 1.2, orn2Y - 1.2, 0.8, orn2X, orn2Y, 4.2);
  plumGrad.addColorStop(0, '#B06A98');
  plumGrad.addColorStop(1, '#4B2475');
  ctx.fillStyle = plumGrad;
  ctx.beginPath();
  ctx.arc(orn2X, orn2Y, 4.1, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
  ctx.restore();
}

/**
 * Draws a tiny, minimalist refined reindeer silhouette gliding quietly past the side of the collection.
 */
function drawTinyReindeerAccent(
  ctx: CanvasRenderingContext2D,
  x: number,
  groundY: number,
  bounceY: number,
  stride: number,
  opacity: number
) {
  if (opacity <= 0.02) return;
  ctx.save();
  ctx.globalAlpha = opacity;
  ctx.translate(x, groundY);

  // Ground shadow stays planted on floor while reindeer bounds vertically
  ctx.fillStyle = 'rgba(49, 37, 77, 0.08)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 13, 2.4, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.translate(0, bounceY);

  // Refined champagne-plum silhouette
  ctx.fillStyle = '#8F7154';
  ctx.strokeStyle = '#8F7154';
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const legSwing = Math.sin(stride) * 3.5;

  // Slender legs
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-6, -10);
  ctx.lineTo(-8 - legSwing, 0);
  ctx.moveTo(-4, -10);
  ctx.lineTo(-3 + legSwing * 0.7, 0);
  ctx.moveTo(6, -10);
  ctx.lineTo(7 + legSwing, 0);
  ctx.moveTo(8, -10);
  ctx.lineTo(10 - legSwing * 0.7, 0);
  ctx.stroke();

  // Slender body
  ctx.beginPath();
  ctx.ellipse(1, -13, 10, 4.2, -0.05, 0, Math.PI * 2);
  ctx.fill();

  // Neck & head facing right
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(8, -14);
  ctx.lineTo(13, -24);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(15, -25, 4.2, 2.5, 0.15, 0, Math.PI * 2);
  ctx.fill();

  // Delicate antlers
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(13, -27);
  ctx.lineTo(10, -35);
  ctx.moveTo(11.5, -31);
  ctx.lineTo(14.5, -33.5);
  ctx.moveTo(14, -27);
  ctx.lineTo(16, -34.5);
  ctx.stroke();

  ctx.restore();
}

/**
 * Draws a tiny, refined red-and-white holiday gloved pointing cursor hint.
 * Origin (0,0) aligns with the fingertip contact point.
 */
function drawFestiveGloveCursor(
  ctx: CanvasRenderingContext2D,
  tipX: number,
  tipY: number,
  pressAmount: number,
  rippleProgress: number,
  opacity: number
) {
  if (opacity <= 0.01) return;

  ctx.save();
  ctx.globalAlpha = opacity;

  // Delicate tap ripple radiating from fingertip on click
  if (rippleProgress > 0 && rippleProgress < 1) {
    const r = lerp(3.5, 17.5, easeOutCubic(rippleProgress));
    const rAlpha = (1 - rippleProgress) * 0.78;
    ctx.save();
    ctx.strokeStyle = `rgba(49, 37, 77, ${rAlpha * 0.65})`;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(tipX, tipY, r + 0.7, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = `rgba(250, 248, 245, ${rAlpha})`;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.arc(tipX, tipY, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Subtle tactile press translation & balanced editorial scale
  const pressOffset = pressAmount * 1.8;
  const scale = 1.45 * (1 - pressAmount * 0.085);

  ctx.translate(tipX + pressOffset * 0.5, tipY + pressOffset);
  ctx.rotate(-0.22);
  ctx.scale(scale, scale);

  // Soft studio drop shadow
  ctx.save();
  ctx.translate(1.2, 2.2);
  ctx.fillStyle = 'rgba(28, 22, 24, 0.16)';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.roundRect(-1.8, 0, 3.6, 11, 1.8);
  ctx.roundRect(-2.4, 7.5, 10.6, 8.6, 4.2);
  ctx.fill();
  ctx.restore();

  // Sleek burgundy-red cashmere glove body (extended index + compact palm + tucked thumb)
  const gloveGrad = ctx.createLinearGradient(-2, 0, 8, 17);
  gloveGrad.addColorStop(0, '#A81D38');
  gloveGrad.addColorStop(1, '#751126');

  ctx.fillStyle = gloveGrad;
  ctx.strokeStyle = 'rgba(28, 22, 24, 0.22)';
  ctx.lineWidth = 0.75;

  ctx.beginPath();
  // Pointing index finger tip at (0,0)
  ctx.moveTo(-1.7, 1.8);
  ctx.quadraticCurveTo(0, -1.2, 1.7, 1.8);
  ctx.lineTo(2.0, 8.0);
  // Subtle curled finger ridge
  ctx.quadraticCurveTo(4.2, 7.2, 5.2, 8.6);
  ctx.quadraticCurveTo(7.2, 8.0, 8.0, 9.7);
  ctx.lineTo(8.3, 13.4);
  ctx.quadraticCurveTo(8.2, 15.8, 6.4, 16.3);
  ctx.lineTo(-1.2, 16.3);
  // Tucked thumb silhouette on left
  ctx.quadraticCurveTo(-4.4, 14.4, -4.4, 11.4);
  ctx.quadraticCurveTo(-4.3, 9.2, -2.0, 9.8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Soft highlight along pointing index finger edge
  ctx.strokeStyle = 'rgba(255, 246, 242, 0.28)';
  ctx.lineWidth = 0.8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-0.5, 1.6);
  ctx.lineTo(-0.4, 7.2);
  ctx.stroke();

  // Crisp off-white wool/fur wrist cuff trim
  ctx.fillStyle = '#FAF8F5';
  ctx.strokeStyle = '#DDD4C8';
  ctx.lineWidth = 0.75;
  ctx.beginPath();
  ctx.roundRect(-2.1, 15.4, 9.8, 4.1, 2.0);
  ctx.fill();
  ctx.stroke();

  // Delicate cuff knit stitch line
  ctx.strokeStyle = 'rgba(136, 24, 55, 0.22)';
  ctx.lineWidth = 0.6;
  ctx.beginPath();
  ctx.moveTo(-0.6, 17.5);
  ctx.lineTo(6.2, 17.5);
  ctx.stroke();

  ctx.restore();
}

/**
 * Draws the flat unrolled oval-ended tartan mat with photorealistic soft shadow,
 * woven texture, rolling edge bevel, and subtle laser/heat-embossed official YM logo.
 */
function drawUnrolledInspectMat(
  ctx: CanvasRenderingContext2D,
  spec: HolidayMatSpec,
  pattern: CanvasPattern | null,
  cleanLogo: HTMLCanvasElement | null,
  leftX: number,
  topY: number,
  matW: number,
  matH: number,
  unrollT: number
) {
  const corner = matH * 0.46;
  const revealedW = Math.max(corner * 0.85, matW * unrollT);

  // Soft studio drop shadow
  if (unrollT > 0.02) {
    ctx.save();
    ctx.fillStyle = 'rgba(28, 22, 24, 0.12)';
    ctx.beginPath();
    ctx.roundRect(leftX + 4, topY + 9, revealedW, matH, corner);
    ctx.fill();
    ctx.restore();
  }

  // Flat unrolled mat surface
  if (unrollT > 0.01) {
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(leftX, topY, matW, matH, corner);
    ctx.clip();

    ctx.beginPath();
    ctx.rect(leftX - 4, topY - 4, revealedW + 4, matH + 8);
    ctx.clip();

    // Natural rubber 3D thickness edge
    ctx.fillStyle = '#282120';
    ctx.fillRect(leftX, topY + 3.5, matW, matH);

    // Crisp woven tartan surface
    ctx.fillStyle = pattern || spec.hex;
    ctx.fillRect(leftX, topY, matW, matH);

    // Diagonal directional softbox studio lighting
    const sheen = ctx.createLinearGradient(leftX, topY, leftX + matW, topY + matH);
    sheen.addColorStop(0, 'rgba(255, 252, 248, 0.15)');
    sheen.addColorStop(0.5, 'rgba(255, 255, 255, 0.02)');
    sheen.addColorStop(1, 'rgba(20, 8, 12, 0.12)');
    ctx.fillStyle = sheen;
    ctx.fillRect(leftX, topY, matW, matH);

    // Subtle stitched border along oval edges
    ctx.strokeStyle = 'rgba(255, 248, 242, 0.30)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(leftX + 3, topY + 3, matW - 6, matH - 6, Math.max(8, corner - 3));
    ctx.stroke();

    // Genuine laser/heat-pressed YM logo embossed subtly near mat left end
    if (revealedW > matW * 0.22) {
      drawLaserEmbossedLogo(
        ctx,
        cleanLogo,
        leftX + matW * 0.14,
        topY + matH * 0.5,
        Math.min(40, matH * 0.27),
        spec
      );
    }

    ctx.restore();
  }

  // Rolling cylinder bevel on unrolling edge until fully flat
  if (unrollT < 0.992) {
    const rollR = (1 - unrollT * 0.65) * Math.max(15, matH * 0.14);
    const rollX = leftX + Math.max(rollR, matW * unrollT);

    ctx.save();
    ctx.translate(rollX, topY);

    ctx.fillStyle = 'rgba(28, 22, 24, 0.18)';
    ctx.beginPath();
    ctx.ellipse(rollR * 0.25, matH + 3, rollR * 0.95, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = pattern || spec.hex;
    ctx.beginPath();
    ctx.roundRect(-rollR, -rollR * 0.32, rollR * 2, matH + rollR * 0.64, rollR);
    ctx.fill();

    const cylShade = ctx.createLinearGradient(-rollR, 0, rollR, 0);
    cylShade.addColorStop(0, 'rgba(255,255,255,0.24)');
    cylShade.addColorStop(0.45, 'rgba(255,255,255,0.0)');
    cylShade.addColorStop(1, 'rgba(18,6,10,0.34)');
    ctx.fillStyle = cylShade;
    ctx.beginPath();
    ctx.roundRect(-rollR, -rollR * 0.32, rollR * 2, matH + rollR * 0.64, rollR);
    ctx.fill();

    // Rolled end spiral
    ctx.fillStyle = '#F6F1EB';
    ctx.beginPath();
    ctx.ellipse(0, -rollR * 0.24, rollR * 0.84, rollR * 0.36, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = spec.base;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(0, -rollR * 0.24, rollR * 0.5, rollR * 0.2, 0, 0, Math.PI * 1.85);
    ctx.stroke();

    ctx.restore();
  }
}

export const ChristmasHeroIntro: React.FC<ChristmasHeroIntroProps> = ({
  selectedColorHex,
  onSelectColor,
  onInspectProduct,
}) => {
  const { addToCart, openBulkQuoteModal } = useApp();

  const seasonalProduct = useMemo(
    () =>
      CATALOG_PRODUCTS.find((p) => p.slug === 'yilbasina-ozel-ekoseli-yoga-mat') ||
      CATALOG_PRODUCTS[0],
    []
  );

  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const hitRegionsRef = useRef<{ spec: HolidayMatSpec; x1: number; x2: number; y1: number; y2: number }[]>([]);
  const unrolledHitRef = useRef<{ x1: number; x2: number; y1: number; y2: number } | null>(null);

  const [hoveredMatId, setHoveredMatId] = useState<string | null>(null);
  const [hoveredOpenMat, setHoveredOpenMat] = useState(false);
  const hoveredMatIdRef = useRef<string | null>(null);
  hoveredMatIdRef.current = hoveredMatId;
  const hasInteractedRef = useRef(false);

  // Interactive selection state: null = 4-mat ribbon-tied collection, non-null = single unrolled mat view
  const [openMatId, setOpenMatId] = useState<string | null>(null);
  const transitionRef = useRef<{
    mode: 'collection' | 'opening' | 'open' | 'closing';
    matId: string | null;
    startMs: number;
    pendingMatId: string | null;
  }>({
    mode: 'collection',
    matId: null,
    startMs: 0,
    pendingMatId: null,
  });

  const activeSpec = useMemo(
    () => HOLIDAY_MATS.find((m) => m.id === openMatId) || null,
    [openMatId]
  );

  useEffect(() => {
    preloadYmtLogo();
  }, []);

  // Main Interactive Canvas Engine + Automatic Entrance Christmas Jazz Lifecycle
  useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!stage || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let disposed = false;
    let rafId = 0;

    const patternCache = new Map<string, CanvasPattern | null>();
    const getPattern = (spec: HolidayMatSpec): CanvasPattern | null => {
      if (patternCache.has(spec.id)) return patternCache.get(spec.id) || null;
      const tile = createTartanTile(spec);
      const pat = ctx.createPattern(tile, 'repeat');
      patternCache.set(spec.id, pat);
      return pat;
    };

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    // Start single-instance invisible Christmas Jazz synced to 5.5s intro animation
    let jazzHandle: { stop: () => void } | null = null;
    let jazzStopped = false;
    if (!prefersReduced) {
      jazzHandle = playSyncedHeroJazzIntro(INTRO_DURATION_MS / 1000);
    }

    const introStartMs = performance.now();

    const tick = (now: number) => {
      if (disposed) return;

      const elapsedIntro = now - introStartMs;
      const introProgress = prefersReduced ? 1 : clamp01(elapsedIntro / INTRO_DURATION_MS);
      if (!jazzStopped && introProgress >= 1) {
        jazzStopped = true;
        stopActiveChristmasJazz();
      }

      const rect = stage.getBoundingClientRect();
      const width = Math.max(280, Math.round(rect.width));
      const height = Math.max(250, Math.round(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      if (canvas.width !== Math.round(width * dpr) || canvas.height !== Math.round(height * dpr)) {
        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);
      }

      ctx.save();
      ctx.scale(dpr, dpr);

      // Pure crisp white background
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, width, height);

      const cleanLogo = getCleanOfficialLogoCanvas();
      const isNarrow = width < 460;

      // Update active opening/closing transition timeline
      const tr = transitionRef.current;
      let animT = 0;
      if (tr.mode === 'opening') {
        const raw = clamp01((now - tr.startMs) / TRANSITION_MS);
        animT = raw;
        if (raw >= 1) {
          tr.mode = 'open';
          animT = 1;
        }
      } else if (tr.mode === 'open') {
        animT = 1;
      } else if (tr.mode === 'closing') {
        const raw = clamp01((now - tr.startMs) / (TRANSITION_MS * 0.9));
        animT = 1 - raw;
        if (raw >= 1) {
          if (tr.pendingMatId) {
            tr.matId = tr.pendingMatId;
            tr.pendingMatId = null;
            tr.mode = 'opening';
            tr.startMs = now;
            setOpenMatId(tr.matId);
            const nextSpec = HOLIDAY_MATS.find((m) => m.id === tr.matId);
            if (nextSpec) onSelectColor(nextSpec.hex);
            animT = 0;
          } else {
            tr.mode = 'collection';
            tr.matId = null;
            setOpenMatId(null);
            animT = 0;
          }
        }
      }

      // Compute layout for 4 upright vertical rolls standing side by side
      const rollW = isNarrow ? Math.min(54, width * 0.145) : Math.min(72, width * 0.125);
      const rollH = isNarrow ? Math.min(200, height * 0.62) : Math.min(255, height * 0.68);
      const gap = isNarrow ? Math.min(12, width * 0.03) : Math.min(24, width * 0.042);
      const groupW = HOLIDAY_MATS.length * rollW + (HOLIDAY_MATS.length - 1) * gap;
      const startX = (width - groupW) / 2 + rollW / 2;
      const baseBottomY = height * 0.83;

      const untieT = easeOutCubic(clamp01(animT * 2.2));
      const groupAlpha = clamp01(1 - animT * 1.45);
      const entranceEase = easeOutCubic(Math.min(1, introProgress * 1.8));
      const ribbonSway = prefersReduced ? 0 : Math.sin(now / 700) * 1.6;

      // Update hitboxes when in collection view
      const nextHits: typeof hitRegionsRef.current = [];

      // Subtle animated tiny silhouette reindeer gliding left-to-right with vertical bounding stride
      if (animT < 0.15 && !prefersReduced) {
        const passCycle = (elapsedIntro % 7500) / 7500;
        if (passCycle < 0.55) {
          const rProg = passCycle / 0.55;
          const rX = lerp(startX - rollW - 36, startX + groupW + 36, rProg);
          const stridePhase = rProg * Math.PI * 10;
          const bounceY = -Math.abs(Math.sin(stridePhase)) * 6;
          const rAlpha = Math.sin(rProg * Math.PI) * 0.65 * (1 - animT * 6);
          drawTinyReindeerAccent(ctx, rX, baseBottomY + 4, bounceY, stridePhase, rAlpha);
        }
      }

      // Draw the 4 upright rolled mats in exact order: Mor -> Bej -> Koyu Yeşil -> Bordo Kırmızı
      HOLIDAY_MATS.forEach((spec, idx) => {
        const cx = startX + idx * (rollW + gap);
        const dropOffset = (1 - entranceEase) * (-24 - idx * 8);
        const isSelectedRoll = tr.matId === spec.id;
        const isHovered = hoveredMatIdRef.current === spec.id && tr.mode === 'collection';
        const lift = isHovered ? 7 : 0;

        nextHits.push({
          spec,
          x1: cx - rollW / 2 - gap * 0.35,
          x2: cx + rollW / 2 + gap * 0.35,
          y1: baseBottomY - rollH - 22,
          y2: baseBottomY + 12,
        });

        // During opening/closing, selected mat transitions separately into unrolled view
        const rollAlpha = isSelectedRoll ? clamp01(1 - animT * 2.6) : groupAlpha;
        const moveFwdY = isSelectedRoll ? animT * 14 : 0;

        drawVerticalRolledMat(
          ctx,
          spec,
          getPattern(spec),
          cleanLogo,
          cx,
          baseBottomY + dropOffset + moveFwdY,
          rollW,
          rollH,
          lift,
          rollAlpha * entranceEase
        );
      });

      hitRegionsRef.current = nextHits;

      // Single elegant ribbon + tiny ornaments tying the 4 upright rolls
      if (entranceEase > 0.35) {
        const ribbonAppear = clamp01((entranceEase - 0.35) / 0.65);
        const leftEdge = startX - rollW / 2 - 2;
        const rightEdge = startX + (HOLIDAY_MATS.length - 1) * (rollW + gap) + rollW / 2 + 2;
        const ribbonY = baseBottomY - rollH * 0.54;

        ctx.save();
        ctx.globalAlpha = ribbonAppear;
        drawCollectionRibbonAndOrnaments(ctx, leftEdge, rightEdge, ribbonY, untieT, ribbonSway);
        ctx.restore();
      }

      // Draw Unrolled Active Mat in Front When Clicked
      if (tr.matId && animT > 0.22) {
        const active = HOLIDAY_MATS.find((m) => m.id === tr.matId);
        if (active) {
          const matReveal = clamp01((animT - 0.22) / 0.78);
          const unrollT = easeInOutCubic(matReveal);
          const uMatW = Math.min(width * 0.84, 520);
          const uMatH = Math.max(124, Math.min(uMatW * 0.37, height * 0.58));
          const uLeft = (width - uMatW) / 2;
          const uTop = (height - uMatH) / 2 + 6;

          unrolledHitRef.current = {
            x1: uLeft - 12,
            x2: uLeft + uMatW + 12,
            y1: uTop - 16,
            y2: uTop + uMatH + 16,
          };

          ctx.save();
          ctx.globalAlpha = clamp01((animT - 0.22) * 3.5);
          drawUnrolledInspectMat(
            ctx,
            active,
            getPattern(active),
            cleanLogo,
            uLeft,
            uTop,
            uMatW,
            uMatH,
            unrollT
          );
          ctx.restore();
        } else {
          unrolledHitRef.current = null;
        }
      } else {
        unrolledHitRef.current = null;
      }

      // Brief, delicate red-and-white Christmas gloved cursor click hint near upright mats (1.75s - 4.85s)
      if (
        !prefersReduced &&
        !hasInteractedRef.current &&
        animT < 0.04 &&
        elapsedIntro >= 1750 &&
        elapsedIntro <= 4850
      ) {
        const hintT = clamp01((elapsedIntro - 1750) / 3100);
        // Smooth fade in & fade out
        const fadeIn = easeOutCubic(clamp01(hintT / 0.18));
        const fadeOut = clamp01((1 - hintT) / 0.22);
        const hintAlpha = Math.min(fadeIn, fadeOut) * 0.94;

        // Target point on lower-right side of 2nd upright mat (Beige tartan for crisp contrast)
        const targetCx = startX + 1 * (rollW + gap) + rollW * 0.16;
        const targetCy = baseBottomY - rollH * 0.34;

        const approachT = easeOutCubic(clamp01(hintT / 0.3));
        const tipX = lerp(targetCx + 24, targetCx, approachT);
        const tipY = lerp(targetCy + 20, targetCy, approachT);

        // Press down cleanly around hintT 0.40..0.64, then ripple outward 0.48..0.86
        let pressAmount = 0;
        if (hintT >= 0.4 && hintT <= 0.64) {
          pressAmount = Math.sin(((hintT - 0.4) / 0.24) * Math.PI);
        }
        let rippleProgress = 0;
        if (hintT >= 0.48 && hintT <= 0.88) {
          rippleProgress = (hintT - 0.48) / 0.4;
        }

        drawFestiveGloveCursor(ctx, tipX, tipY, pressAmount, rippleProgress, hintAlpha);
      }

      ctx.restore();
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      jazzHandle?.stop();
      stopActiveChristmasJazz();
    };
  }, [onSelectColor]);

  const openMatBySpec = (spec: HolidayMatSpec) => {
    hasInteractedRef.current = true;
    const tr = transitionRef.current;
    onSelectColor(spec.hex);

    if (tr.mode === 'open' || tr.mode === 'opening') {
      if (tr.matId === spec.id) return;
      // Gracefully roll back current mat, then immediately roll out the newly clicked mat
      tr.mode = 'closing';
      tr.pendingMatId = spec.id;
      tr.startMs = performance.now();
      return;
    }

    tr.matId = spec.id;
    tr.pendingMatId = null;
    tr.mode = 'opening';
    tr.startMs = performance.now();
    setOpenMatId(spec.id);
  };

  const closeToCollection = () => {
    const tr = transitionRef.current;
    if (tr.mode === 'collection' || !tr.matId) return;
    tr.pendingMatId = null;
    tr.mode = 'closing';
    tr.startMs = performance.now();
  };

  const handleCanvasPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    if (transitionRef.current.mode === 'collection') {
      if (hoveredOpenMat) setHoveredOpenMat(false);
      const hit = hitRegionsRef.current.find(
        (h) => x >= h.x1 && x <= h.x2 && y >= h.y1 && y <= h.y2
      );
      const nextId = hit ? hit.spec.id : null;
      if (nextId !== hoveredMatId) setHoveredMatId(nextId);
      return;
    }

    if (hoveredMatId !== null) setHoveredMatId(null);

    if (transitionRef.current.mode === 'open' && unrolledHitRef.current) {
      const uh = unrolledHitRef.current;
      const isOver = x >= uh.x1 && x <= uh.x2 && y >= uh.y1 && y <= uh.y2;
      if (isOver !== hoveredOpenMat) setHoveredOpenMat(isOver);
    } else if (hoveredOpenMat) {
      setHoveredOpenMat(false);
    }
  };

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    if (transitionRef.current.mode === 'collection') {
      const hit = hitRegionsRef.current.find(
        (h) => x >= h.x1 && x <= h.x2 && y >= h.y1 && y <= h.y2
      );
      if (hit) {
        openMatBySpec(hit.spec);
      }
      return;
    }

    if (transitionRef.current.mode === 'open' && unrolledHitRef.current) {
      const uh = unrolledHitRef.current;
      if (x >= uh.x1 && x <= uh.x2 && y >= uh.y1 && y <= uh.y2) {
        setHoveredOpenMat(false);
        closeToCollection();
      }
    }
  };

  return (
    <div className="flex flex-col items-stretch justify-center bg-white">
      {/* Upper Corner Editorial Label */}
      <div className="pb-1">
        <p className="font-display text-base sm:text-lg font-semibold tracking-[0.18em] uppercase text-[#31254D]">
          YILBAŞI SEÇKİSİ
        </p>
      </div>

      {/* Interactive 4-Mat Holiday Collection & Unrolling Studio Stage */}
      <div
        ref={stageRef}
        className="relative w-full h-[300px] sm:h-[360px] lg:h-[390px] bg-white overflow-hidden select-none"
      >
        <canvas
          ref={canvasRef}
          onPointerMove={handleCanvasPointerMove}
          onPointerLeave={() => {
            setHoveredMatId(null);
            setHoveredOpenMat(false);
          }}
          onClick={handleCanvasClick}
          className={`w-full h-full block ${
            (hoveredMatId && !openMatId) || hoveredOpenMat ? 'cursor-pointer' : 'cursor-default'
          }`}
          aria-label="Dört renkli ekoseli yılbaşı yoga matı koleksiyonu"
        />
      </div>

      {/* Inline Product Info When Any of the 4 Mats is Unrolled */}
      {activeSpec && (
        <div className="py-4 border-t border-[#1C1917]/10 space-y-3.5">
          <div className="flex items-start gap-4">
            <div className="w-24 h-18 shrink-0 bg-[#FAF9F7] overflow-hidden">
              <ProductPosterImage
                product={seasonalProduct}
                colorHex={activeSpec.hex}
                endShape="oval"
                alt={`${seasonalProduct.name} — ${activeSpec.fullName}`}
                className="w-full h-full"
                instant
              />
            </div>
            <div className="space-y-1 min-w-0">
              <p className="text-xs font-semibold text-[#31254D]">
                Renk: {activeSpec.fullName}
              </p>
              <h3 className="font-display text-lg sm:text-xl font-semibold text-[#1C1917]">
                {seasonalProduct.name}
              </h3>
              <p className="text-xs sm:text-sm text-[#57534E] leading-relaxed">
                {seasonalProduct.description}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-semibold">
            <button
              type="button"
              onClick={() => onInspectProduct(activeSpec.hex)}
              className="text-[#1C1917] hover:text-[#31254D] border-b border-[#1C1917]/30 hover:border-[#31254D] pb-0.5 cursor-pointer"
            >
              Ürünü İncele ↗
            </button>
            <button
              type="button"
              onClick={() =>
                addToCart(seasonalProduct, 1, activeSpec.fullName, false, 'oval')
              }
              className="text-[#31254D] hover:text-[#1C1917] cursor-pointer"
            >
              Pakete Ekle +
            </button>
            <button
              type="button"
              onClick={() =>
                openBulkQuoteModal({
                  items: [
                    {
                      productId: seasonalProduct.id,
                      quantity: 20,
                      color: activeSpec.fullName,
                      customLogo: true,
                      endShape: 'oval',
                    },
                  ],
                  logoRequested: true,
                  requestType: 'Kurumsal',
                  notes: `${seasonalProduct.name} (${activeSpec.fullName}) için teklif talebi.`,
                })
              }
              className="text-[#881837] hover:underline cursor-pointer"
            >
              Teklif İste ↗
            </button>
          </div>
        </div>
      )}

      {/* Always-Visible Concise Single-Line Description & Collection Link */}
      <div className="pt-4 border-t border-[#1C1917]/10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <p className="text-sm sm:text-[15px] text-[#57534E] leading-relaxed max-w-xl">
          Dört özel renkte dokuma ekose yüzey, oval ve dikdörtgen uç seçenekleri, doğal kauçuk kaymaz taban.
        </p>

        <button
          type="button"
          onClick={() => onInspectProduct(activeSpec?.hex || selectedColorHex)}
          className="text-xs sm:text-sm font-semibold text-[#31254D] hover:text-[#1C1917] border-b border-[#31254D] pb-0.5 transition-colors cursor-pointer whitespace-nowrap shrink-0 self-start sm:self-end"
        >
          Yılbaşı Koleksiyonunu Keşfet ↗
        </button>
      </div>
    </div>
  );
};
