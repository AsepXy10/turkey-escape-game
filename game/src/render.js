// Every pixel of Gobble Dash is drawn here on a 2D canvas: the dawn sky,
// the farm scrolling past, Tom the turkey, the farmer on his heels, the
// oven and the knives, and the HUD. Nothing is an image file.
import { CONFIG, PALETTE } from './config.js';
import { ovenFlameUp, flameBox, obstacleBox } from './world.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawSky(ctx, time) {
  const g = ctx.createLinearGradient(0, 0, 0, CONFIG.viewHeight);
  g.addColorStop(0, PALETTE.skyTop);
  g.addColorStop(0.45, PALETTE.skyMid);
  g.addColorStop(0.75, PALETTE.skyLow);
  g.addColorStop(1, '#3d2340');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, CONFIG.viewWidth, CONFIG.viewHeight);

  // Low dawn sun with a soft glow, bobbing almost imperceptibly.
  const sunX = 1010;
  const sunY = 168 + Math.sin(time * 0.12) * 4;
  const glow = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 150);
  glow.addColorStop(0, PALETTE.sunGlow);
  glow.addColorStop(1, 'rgba(255, 217, 138, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(sunX - 150, sunY - 150, 300, 300);
  ctx.fillStyle = PALETTE.sun;
  ellipse(ctx, sunX, sunY, 46, 46);

  // A few early stars still hanging in the top of the sky.
  ctx.fillStyle = 'rgba(255, 244, 214, 0.8)';
  const stars = [[90, 60], [210, 36], [330, 84], [470, 48], [640, 70], [780, 40], [1120, 96]];
  for (const [sx, sy] of stars) {
    const tw = 0.5 + 0.5 * Math.sin(time * 1.4 + sx);
    ctx.globalAlpha = 0.25 + 0.55 * tw;
    ellipse(ctx, sx, sy, 2.2, 2.2);
  }
  ctx.globalAlpha = 1;
}

function drawClouds(ctx, world, travelled) {
  ctx.fillStyle = 'rgba(255, 226, 196, 0.75)';
  for (const c of world.clouds) {
    const x = (((c.x - travelled * 0.25 - c.speed * 12) % 1500) + 1500) % 1500 - 110;
    const y = c.y;
    ellipse(ctx, x, y, 52 * c.s, 15 * c.s);
    ellipse(ctx, x + 34 * c.s, y + 5 * c.s, 36 * c.s, 12 * c.s);
    ellipse(ctx, x - 36 * c.s, y + 6 * c.s, 30 * c.s, 10 * c.s);
  }
}

function drawHills(ctx, travelled) {
  // Two parallax ridges: the far one barely moves, the near one more.
  ctx.fillStyle = PALETTE.hillFar;
  ctx.beginPath();
  ctx.moveTo(0, CONFIG.groundY);
  for (let x = 0; x <= CONFIG.viewWidth; x += 40) {
    const wx = x + travelled * 0.12;
    ctx.lineTo(x, CONFIG.groundY - 150 - Math.sin(wx * 0.004) * 42 - Math.sin(wx * 0.0013) * 30);
  }
  ctx.lineTo(CONFIG.viewWidth, CONFIG.groundY);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = PALETTE.hillNear;
  ctx.beginPath();
  ctx.moveTo(0, CONFIG.groundY);
  for (let x = 0; x <= CONFIG.viewWidth; x += 40) {
    const wx = x + travelled * 0.3;
    ctx.lineTo(x, CONFIG.groundY - 74 - Math.sin(wx * 0.006 + 2) * 26);
  }
  ctx.lineTo(CONFIG.viewWidth, CONFIG.groundY);
  ctx.closePath();
  ctx.fill();
}

function drawTree(ctx, x, baseY, s, kind, far) {
  const col = far ? PALETTE.treeDark : PALETTE.treeMid;
  ctx.fillStyle = '#4a3419';
  ctx.fillRect(x - 4 * s, baseY - 46 * s, 8 * s, 46 * s);
  ctx.fillStyle = col;
  if (kind === 'pine') {
    for (let i = 0; i < 3; i += 1) {
      const w = (52 - i * 13) * s;
      const y = baseY - 40 * s - i * 26 * s;
      ctx.beginPath();
      ctx.moveTo(x, y - 30 * s);
      ctx.lineTo(x - w / 2, y + 12 * s);
      ctx.lineTo(x + w / 2, y + 12 * s);
      ctx.closePath();
      ctx.fill();
    }
  } else if (kind === 'bare') {
    ctx.strokeStyle = col;
    ctx.lineWidth = 4 * s;
    ctx.beginPath();
    ctx.moveTo(x, baseY - 44 * s);
    ctx.lineTo(x - 16 * s, baseY - 78 * s);
    ctx.moveTo(x, baseY - 52 * s);
    ctx.lineTo(x + 18 * s, baseY - 84 * s);
    ctx.moveTo(x, baseY - 60 * s);
    ctx.lineTo(x + 2 * s, baseY - 96 * s);
    ctx.stroke();
  } else {
    ellipse(ctx, x, baseY - 74 * s, 34 * s, 30 * s);
    ellipse(ctx, x - 24 * s, baseY - 58 * s, 22 * s, 18 * s);
    ellipse(ctx, x + 24 * s, baseY - 58 * s, 22 * s, 18 * s);
  }
}

function drawBarn(ctx, screenX) {
  // The red barn Tom is running away from, sitting on the far ridge.
  const x = screenX;
  const y = CONFIG.groundY - 96;
  ctx.fillStyle = PALETTE.barnRed;
  ctx.fillRect(x, y, 190, 96);
  ctx.fillStyle = PALETTE.barnRoof;
  ctx.beginPath();
  ctx.moveTo(x - 12, y);
  ctx.lineTo(x + 95, y - 58);
  ctx.lineTo(x + 202, y);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = PALETTE.barnTrim;
  ctx.lineWidth = 5;
  ctx.strokeRect(x + 70, y + 34, 50, 62);
  ctx.beginPath();
  ctx.moveTo(x + 70, y + 34);
  ctx.lineTo(x + 120, y + 96);
  ctx.moveTo(x + 120, y + 34);
  ctx.lineTo(x + 70, y + 96);
  ctx.stroke();
  ctx.fillStyle = PALETTE.barnTrim;
  ctx.fillRect(x + 18, y + 22, 30, 26);
  ctx.fillRect(x + 142, y + 22, 30, 26);
}

function drawGround(ctx, world, travelled) {
  const g = ctx.createLinearGradient(0, CONFIG.groundY, 0, CONFIG.viewHeight);
  g.addColorStop(0, PALETTE.groundTop);
  g.addColorStop(0.18, PALETTE.groundDirt);
  g.addColorStop(1, PALETTE.groundDark);
  ctx.fillStyle = g;
  ctx.fillRect(0, CONFIG.groundY, CONFIG.viewWidth, CONFIG.viewHeight - CONFIG.groundY);

  // Fence posts marching past on the far side of the track.
  ctx.fillStyle = PALETTE.fenceWood;
  const spacing = 130;
  const off = -(travelled % spacing);
  for (let x = off; x < CONFIG.viewWidth + spacing; x += spacing) {
    ctx.fillRect(x, CONFIG.groundY - 34, 7, 34);
  }
  ctx.fillRect(0, CONFIG.groundY - 30, CONFIG.viewWidth, 5);
  ctx.fillRect(0, CONFIG.groundY - 16, CONFIG.viewWidth, 5);

  // Grass tufts, seeded along the course.
  ctx.strokeStyle = PALETTE.grassTuft;
  ctx.lineWidth = 2;
  for (const t of world.tufts) {
    const sx = t.x - travelled;
    if (sx < -20 || sx > CONFIG.viewWidth + 20) continue;
    const gy = CONFIG.groundY + 8 + t.y;
    ctx.beginPath();
    ctx.moveTo(sx, gy);
    ctx.lineTo(sx - 4 * t.s, gy - 9 * t.s);
    ctx.moveTo(sx, gy);
    ctx.lineTo(sx + 4 * t.s, gy - 10 * t.s);
    ctx.moveTo(sx, gy);
    ctx.lineTo(sx, gy - 12 * t.s);
    ctx.stroke();
  }
}

// Tom himself: a plump brown turkey with a fanned tail, mid-stride.
// runPhase drives the legs; sliding squashes him low; airborne tucks him.
export function drawTurkey(ctx, x, groundY, runPhase, sliding, airborne, facingRight) {
  ctx.save();
  ctx.translate(x, groundY);
  if (!facingRight) ctx.scale(-1, 1);
  const squash = sliding ? 0.62 : 1;
  ctx.scale(1, squash);

  // Tail fan.
  ctx.fillStyle = PALETTE.turkeyTail;
  for (let i = -2; i <= 2; i += 1) {
    ctx.save();
    ctx.translate(-26, -34);
    ctx.rotate(i * 0.34 - 0.5);
    ellipse(ctx, 0, -16, 8, 20);
    ctx.fillStyle = PALETTE.turkeyTailTip;
    ellipse(ctx, 0, -30, 5, 7);
    ctx.fillStyle = PALETTE.turkeyTail;
    ctx.restore();
  }
  // Body.
  ctx.fillStyle = PALETTE.turkeyBody;
  ellipse(ctx, 0, -26, 34, 26);
  ctx.fillStyle = PALETTE.turkeyWing;
  ellipse(ctx, -4, -24, 20, 13);
  // Legs: two little strides.
  ctx.strokeStyle = PALETTE.turkeyBeak;
  ctx.lineWidth = 4;
  const swing = airborne ? 0.5 : Math.sin(runPhase) * 0.9;
  ctx.beginPath();
  ctx.moveTo(-8, -4);
  ctx.lineTo(-8 + swing * 12, 0);
  ctx.moveTo(8, -4);
  ctx.lineTo(8 - swing * 12, 0);
  ctx.stroke();
  // Neck and head.
  ctx.fillStyle = PALETTE.turkeyHead;
  ellipse(ctx, 26, -52, 9, 15);
  ellipse(ctx, 30, -64, 12, 11);
  // Beak and wattle.
  ctx.fillStyle = PALETTE.turkeyBeak;
  ctx.beginPath();
  ctx.moveTo(38, -66);
  ctx.lineTo(50, -62);
  ctx.lineTo(38, -58);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.turkeyWattle;
  ellipse(ctx, 36, -54, 4, 7);
  // Eye.
  ctx.fillStyle = '#1c1210';
  ellipse(ctx, 32, -66, 2.6, 2.6);
  ctx.restore();
}

function drawFarmer(ctx, x, groundY, runPhase, close) {
  ctx.save();
  ctx.translate(x, groundY);
  // Overalls and shirt.
  ctx.fillStyle = PALETTE.farmerOveralls;
  ctx.fillRect(-14, -52, 28, 52);
  ctx.fillStyle = PALETTE.farmerShirt;
  ctx.fillRect(-15, -74, 30, 26);
  ctx.fillRect(-15, -74, 30, 8);
  // Legs pumping.
  ctx.strokeStyle = PALETTE.farmerOveralls;
  ctx.lineWidth = 7;
  const swing = Math.sin(runPhase) * 0.9;
  ctx.beginPath();
  ctx.moveTo(-6, -2);
  ctx.lineTo(-6 + swing * 14, 0);
  ctx.moveTo(6, -2);
  ctx.lineTo(6 - swing * 14, 0);
  ctx.stroke();
  // Arms: one pumping, one holding the pitchfork up when close.
  ctx.strokeStyle = PALETTE.farmerShirt;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(-12, -66);
  ctx.lineTo(-22, -52 - swing * 8);
  ctx.moveTo(12, -66);
  ctx.lineTo(24, close ? -92 : -56 + swing * 8);
  ctx.stroke();
  // Pitchfork.
  if (close) {
    ctx.strokeStyle = '#c9a35e';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(24, -92);
    ctx.lineTo(30, -118);
    ctx.moveTo(24, -92);
    ctx.lineTo(18, -116);
    ctx.moveTo(24, -92);
    ctx.lineTo(24, -120);
    ctx.stroke();
  }
  // Head and straw hat.
  ctx.fillStyle = PALETTE.farmerSkin;
  ellipse(ctx, 0, -84, 11, 11);
  ctx.fillStyle = PALETTE.farmerHat;
  ellipse(ctx, 0, -92, 17, 5);
  ctx.fillRect(-8, -104, 16, 12);
  ctx.fillStyle = '#1c1210';
  ellipse(ctx, 4, -86, 2, 2);
  // Moustache.
  ctx.strokeStyle = '#7a5230';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-4, -79);
  ctx.lineTo(8, -79);
  ctx.stroke();
  ctx.restore();
}

function drawOven(ctx, box, flameUp, time) {
  // Brick oven with a round mouth; the flame jet roars out of it.
  ctx.fillStyle = PALETTE.ovenBrick;
  roundRect(ctx, box.x, box.y, box.w, box.h, 8);
  ctx.fill();
  ctx.strokeStyle = PALETTE.ovenDark;
  ctx.lineWidth = 3;
  for (let r = 0; r < 4; r += 1) {
    ctx.beginPath();
    ctx.moveTo(box.x + 4, box.y + 22 + r * 28);
    ctx.lineTo(box.x + box.w - 4, box.y + 22 + r * 28);
    ctx.stroke();
  }
  // Mouth.
  ctx.fillStyle = '#1d0d08';
  ellipse(ctx, box.x + box.w / 2, box.y + box.h - 26, 26, 20);
  ctx.fillStyle = flameUp ? PALETTE.flameInner : '#3a140c';
  ellipse(ctx, box.x + box.w / 2, box.y + box.h - 24, 18, 12);
  // Chimney with a lazy smoke curl.
  ctx.fillStyle = PALETTE.ovenDark;
  ctx.fillRect(box.x + box.w - 30, box.y - 26, 20, 26);
  ctx.fillStyle = 'rgba(220, 210, 200, 0.5)';
  const puff = (time * 22) % 60;
  ellipse(ctx, box.x + box.w - 20 + Math.sin(time) * 6, box.y - 34 - puff, 9, 7);
  ellipse(ctx, box.x + box.w - 14 + Math.sin(time + 1) * 6, box.y - 52 - puff * 0.6, 7, 5);
  // Flame jet.
  if (flameUp) {
    const flick = Math.sin(time * 31) * 10;
    ctx.fillStyle = PALETTE.flameOuter;
    ctx.beginPath();
    ctx.moveTo(box.x + 18, box.y - 8);
    ctx.quadraticCurveTo(box.x + box.w / 2 + flick, box.y - 128, box.x + box.w - 18, box.y - 8);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.flameInner;
    ctx.beginPath();
    ctx.moveTo(box.x + 30, box.y - 8);
    ctx.quadraticCurveTo(box.x + box.w / 2 - flick, box.y - 88, box.x + box.w - 30, box.y - 8);
    ctx.closePath();
    ctx.fill();
  }
}

function drawKnife(ctx, box, time) {
  ctx.save();
  ctx.translate(box.x + box.w / 2, box.y + box.h / 2);
  ctx.rotate(Math.sin(time * 2.2) * 0.35 - 0.5);
  // Blade.
  ctx.fillStyle = PALETTE.knifeBlade;
  ctx.beginPath();
  ctx.moveTo(-34, -6);
  ctx.lineTo(18, -9);
  ctx.lineTo(34, 0);
  ctx.lineTo(18, 9);
  ctx.lineTo(-34, 6);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#9fb0c3';
  ctx.fillRect(-34, -6, 52, 3);
  // Handle.
  ctx.fillStyle = PALETTE.knifeHandle;
  roundRect(ctx, -52, -7, 20, 14, 4);
  ctx.fill();
  ctx.restore();
}

function drawCorn(ctx, x, y, time, taken) {
  if (taken) return;
  const bob = Math.sin(time * 3 + x * 0.05) * 3;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.rotate(0.5);
  ctx.fillStyle = PALETTE.cornYellow;
  ellipse(ctx, 0, 0, 9, 15);
  ctx.fillStyle = '#d9a41f';
  for (let r = -1; r <= 1; r += 1) {
    ctx.fillRect(r * 5 - 1, -11, 2, 22);
  }
  ctx.fillStyle = PALETTE.cornHusk;
  ctx.beginPath();
  ctx.moveTo(-9, 6);
  ctx.lineTo(-14, 20);
  ctx.lineTo(-2, 12);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(9, 6);
  ctx.lineTo(14, 20);
  ctx.lineTo(2, 12);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawGate(ctx, world, travelled) {
  const gx = world.gate.x - travelled;
  if (gx < -200 || gx > CONFIG.viewWidth + 200) return;
  const y = CONFIG.groundY;
  // Two posts, a leafy arch and a banner: the forest gate to freedom.
  ctx.fillStyle = '#5d4426';
  ctx.fillRect(gx - 8, y - 210, 16, 210);
  ctx.fillRect(gx + 122, y - 210, 16, 210);
  ctx.fillStyle = PALETTE.treeMid;
  ellipse(ctx, gx + 65, y - 208, 78, 34);
  ellipse(ctx, gx + 20, y - 186, 40, 24);
  ellipse(ctx, gx + 110, y - 186, 40, 24);
  ctx.fillStyle = '#f4e3c2';
  roundRect(ctx, gx - 6, y - 176, 142, 34, 6);
  ctx.fill();
  ctx.fillStyle = '#2e4a2a';
  ctx.font = 'bold 20px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('FREEDOM', gx + 65, y - 158);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
}

// HUD: score, distance, feathers (lives), corn and speed.
function drawHud(ctx, state) {
  ctx.fillStyle = PALETTE.hudPanel;
  roundRect(ctx, 16, 14, 300, 92, 12);
  ctx.fill();
  ctx.fillStyle = PALETTE.hudText;
  ctx.font = 'bold 26px sans-serif';
  ctx.textBaseline = 'top';
  ctx.fillText(`SCORE ${state.score}`, 30, 24);
  ctx.font = '20px sans-serif';
  ctx.fillText(`${state.distanceMetres} m  /  ${CONFIG.escapeDistanceMetres} m`, 30, 58);
  ctx.fillText(`CORN ${state.corn}`, 30, 82);

  // Feather lives, top right.
  ctx.fillStyle = PALETTE.hudPanel;
  roundRect(ctx, CONFIG.viewWidth - 216, 14, 200, 46, 12);
  ctx.fill();
  for (let i = 0; i < CONFIG.lives; i += 1) {
    const fx = CONFIG.viewWidth - 192 + i * 52;
    const fy = 37;
    ctx.save();
    ctx.translate(fx, fy);
    ctx.rotate(-0.5);
    if (i < state.lives) {
      ctx.fillStyle = PALETTE.turkeyTailTip;
      ellipse(ctx, 0, 0, 9, 16);
      ctx.fillStyle = PALETTE.turkeyTail;
      ellipse(ctx, 0, -6, 5, 9);
    } else {
      ctx.strokeStyle = 'rgba(255, 233, 184, 0.4)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(0, 0, 9, 16, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Distance bar along the bottom: Tom's dot, the gate, the farmer.
  const barX = 16;
  const barW = CONFIG.viewWidth - 32;
  const barY = CONFIG.viewHeight - 26;
  ctx.fillStyle = 'rgba(20, 12, 32, 0.55)';
  roundRect(ctx, barX, barY, barW, 10, 5);
  ctx.fill();
  const frac = Math.min(1, state.distanceMetres / CONFIG.escapeDistanceMetres);
  ctx.fillStyle = PALETTE.hudAccent;
  roundRect(ctx, barX, barY, Math.max(10, barW * frac), 10, 5);
  ctx.fill();
  ctx.fillStyle = '#ffe9b8';
  ellipse(ctx, barX + barW * frac, barY + 5, 6, 6);
  ctx.fillStyle = '#7dff8a';
  ellipse(ctx, barX + barW, barY + 5, 6, 6);
}

function drawTitle(ctx, state, world) {
  ctx.fillStyle = PALETTE.titleCard;
  roundRect(ctx, 240, 120, 800, 330, 18);
  ctx.fill();
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.hudAccent;
  ctx.font = 'bold 64px sans-serif';
  ctx.fillText('GOBBLE DASH', CONFIG.viewWidth / 2, 168);
  ctx.fillStyle = PALETTE.hudText;
  ctx.font = 'bold 28px sans-serif';
  ctx.fillText('a Thanksgiving breakout', CONFIG.viewWidth / 2, 214);
  ctx.font = '22px sans-serif';
  ctx.fillText('Tom the turkey is on the run. The farmer is right behind him,', CONFIG.viewWidth / 2, 268);
  ctx.fillText('the oven is lit and the carving knives are flying.', CONFIG.viewWidth / 2, 298);
  ctx.fillText('Reach the forest gate, 1000 m away, and Tom is free.', CONFIG.viewWidth / 2, 328);
  ctx.fillStyle = '#ffd98a';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText('SPACE / CLICK — jump (twice = double jump)      ↓ — slide', CONFIG.viewWidth / 2, 384);
  ctx.fillText('← → — ease off / push on      P — pause', CONFIG.viewWidth / 2, 414);
  ctx.fillStyle = PALETTE.hudAccent;
  ctx.font = 'bold 24px sans-serif';
  const blink = 0.6 + 0.4 * Math.sin(state.time * 3);
  ctx.globalAlpha = blink;
  ctx.fillText('press SPACE or click to start', CONFIG.viewWidth / 2, 452);
  ctx.globalAlpha = 1;
  ctx.textAlign = 'left';
}

function drawEnd(ctx, state) {
  const escaped = state.phase === 'escaped';
  ctx.fillStyle = PALETTE.titleCard;
  roundRect(ctx, 290, 150, 700, 300, 18);
  ctx.fill();
  ctx.textAlign = 'center';
  ctx.fillStyle = escaped ? '#7dff8a' : '#ff8a7a';
  ctx.font = 'bold 58px sans-serif';
  ctx.fillText(escaped ? 'ESCAPED!' : 'CAUGHT!', CONFIG.viewWidth / 2, 196);
  ctx.fillStyle = PALETTE.hudText;
  ctx.font = '26px sans-serif';
  ctx.fillText(
    escaped
      ? 'Tom slipped through the forest gate — Thanksgiving is cancelled.'
      : 'The farmer got him… this time. The oven was already warm.',
    CONFIG.viewWidth / 2,
    258,
  );
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText(`Score ${state.score}    •    ${state.distanceMetres} m    •    Corn ${state.corn}`, CONFIG.viewWidth / 2, 316);
  ctx.fillStyle = PALETTE.hudAccent;
  const blink = 0.6 + 0.4 * Math.sin(state.time * 3);
  ctx.globalAlpha = blink;
  ctx.fillText('press R or click to run again', CONFIG.viewWidth / 2, 372);
  ctx.globalAlpha = 1;
  ctx.textAlign = 'left';
}

function drawPaused(ctx) {
  ctx.fillStyle = 'rgba(20, 12, 32, 0.6)';
  ctx.fillRect(0, 0, CONFIG.viewWidth, CONFIG.viewHeight);
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.hudText;
  ctx.font = 'bold 48px sans-serif';
  ctx.fillText('PAUSED', CONFIG.viewWidth / 2, 330);
  ctx.font = '22px sans-serif';
  ctx.fillText('press P to keep running', CONFIG.viewWidth / 2, 378);
  ctx.textAlign = 'left';
}

// The one entry point: draw the whole frame for the current state.
export function render(ctx, state, world) {
  const { travelled, time } = state;
  drawSky(ctx, time);
  drawClouds(ctx, world, travelled);
  drawHills(ctx, travelled);
  // The barn sits at the start of the course, behind Tom.
  drawBarn(ctx, 60 - travelled * 0.55);
  for (const t of world.trees) {
    const sx = t.x - travelled * (t.far ? 0.45 : 0.8);
    if (sx < -80 || sx > CONFIG.viewWidth + 80) continue;
    drawTree(ctx, sx, CONFIG.groundY + 2, t.s, t.kind, t.far);
  }
  drawGate(ctx, world, travelled);
  drawGround(ctx, world, travelled);

  // Corn first (behind the obstacles), then obstacles, then the runners.
  for (const c of world.corns) {
    const sx = c.x - travelled;
    if (sx < -30 || sx > CONFIG.viewWidth + 30) continue;
    drawCorn(ctx, sx, c.y, time, c.taken);
  }
  for (const ob of world.obstacles) {
    const box = obstacleBox(ob, travelled, time);
    if (box.x < -180 || box.x > CONFIG.viewWidth + 180) continue;
    if (ob.kind === 'oven') drawOven(ctx, box, ovenFlameUp(ob, time), time);
    else if (ob.kind === 'knife') drawKnife(ctx, box, time);
    else if (ob.kind === 'hay') {
      ctx.fillStyle = '#c9a35e';
      ellipse(ctx, box.x + box.w / 2, box.y + box.h / 2, box.w / 2, box.h / 2);
      ctx.strokeStyle = '#8a6a34';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(box.x + box.w / 2, box.y + box.h / 2, box.w / 2 - 8, box.h / 2 - 8, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(box.x + box.w / 2, box.y + box.h / 2, box.w / 4, box.h / 4, 0, 0, Math.PI * 2);
      ctx.stroke();
    } else if (ob.kind === 'fence') {
      ctx.fillStyle = PALETTE.fenceWood;
      ctx.fillRect(box.x + 4, box.y + 8, 8, box.h - 8);
      ctx.fillRect(box.x + box.w - 12, box.y + 8, 8, box.h - 8);
      ctx.fillRect(box.x, box.y + 12, box.w, 8);
      ctx.fillRect(box.x, box.y + 34, box.w, 8);
    } else if (ob.kind === 'branch') {
      ctx.fillStyle = '#4a3419';
      ctx.fillRect(box.x - 10, box.y - 34, box.w + 20, 12);
      ctx.fillStyle = PALETTE.treeMid;
      ellipse(ctx, box.x + box.w / 2, box.y + 12, box.w / 2, 26);
      ellipse(ctx, box.x + 14, box.y + 26, 24, 16);
      ellipse(ctx, box.x + box.w - 14, box.y + 26, 24, 16);
    }
    // A soft red blink on an obstacle Tom just hit.
    if (ob.hitAt && time - ob.hitAt < 0.4) {
      ctx.fillStyle = 'rgba(255, 60, 40, 0.35)';
      ctx.fillRect(box.x - 4, box.y - 4, box.w + 8, box.h + 8);
    }
  }

  // The farmer chases from behind; the gap tells you how close he is.
  const farmerX = CONFIG.turkeyX - state.farmerGap;
  drawFarmer(ctx, farmerX, CONFIG.groundY, state.runPhase, state.farmerGap < 110);
  drawTurkey(ctx, CONFIG.turkeyX, CONFIG.groundY - state.yOffset, state.runPhase, state.sliding, state.yOffset > 0.5, true);

  // Stumble flash: the screen edges redden briefly after a hit.
  if (state.invulnerable > 0 && Math.floor(time * 10) % 2 === 0) {
    ctx.fillStyle = 'rgba(255, 40, 30, 0.12)';
    ctx.fillRect(0, 0, CONFIG.viewWidth, CONFIG.viewHeight);
  }

  drawHud(ctx, state);
  if (state.phase === 'title') drawTitle(ctx, state, world);
  else if (state.phase === 'escaped' || state.phase === 'caught') drawEnd(ctx, state);
  else if (state.phase === 'paused') drawPaused(ctx);

  // The flame's danger box is drawn after everything, translucent, so
  // the player can read exactly when the oven is hot.
  for (const ob of world.obstacles) {
    if (ob.kind !== 'oven' || !ovenFlameUp(ob, time)) continue;
    const fb = flameBox(ob, travelled);
    if (fb.x < -140 || fb.x > CONFIG.viewWidth + 140) continue;
    ctx.fillStyle = 'rgba(255, 122, 26, 0.18)';
    ctx.fillRect(fb.x, fb.y, fb.w, fb.h);
  }
}
