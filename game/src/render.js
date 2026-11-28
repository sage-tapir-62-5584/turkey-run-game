// Every picture in the game, drawn with Canvas 2D shapes: a farm at dawn, the turkey,
// the farmer closing in behind it, the fences, the glowing oven, the hay bales and
// the sweeping carving knife, and the title, pause and end screens over them.
import { ESCAPE_DISTANCE, FIELD, PLAYER, PX_PER_METRE } from './config.js';
import { KIND_CORN, KIND_FENCE, KIND_HAY, KIND_KNIFE, KIND_OVEN, KIND_PUMPKIN, KNIFE_H, KNIFE_Y } from './world.js';
import { PALETTE, FONT } from './config.js';

export const SCREEN_TITLE = 0;
export const SCREEN_PLAY = 1;
export const SCREEN_PAUSED = 2;
export const SCREEN_OVER = 3;

function mod(n, m) {
  return ((n % m) + m) % m;
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const DPR = Math.min(window.devicePixelRatio || 1, 2);

  function fit() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    canvas.width = Math.round(w * DPR);
    canvas.height = Math.round(h * DPR);
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;
  }
  fit();
  window.addEventListener('resize', fit);

  function scaleToField() {
    const scale = Math.min(canvas.width / FIELD.width, canvas.height / FIELD.height);
    const ox = (canvas.width - FIELD.width * scale) / 2;
    const oy = (canvas.height - FIELD.height * scale) / 2;
    ctx.setTransform(scale, 0, 0, scale, ox, oy);
  }

  function roundRect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function drawSky(distance) {
    const g = ctx.createLinearGradient(0, 0, 0, FIELD.groundY);
    g.addColorStop(0, PALETTE.skyTop);
    g.addColorStop(0.55, PALETTE.skyMid);
    g.addColorStop(1, PALETTE.skyLow);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, FIELD.width, FIELD.groundY);
    // Low sun, rising over the farm.
    ctx.fillStyle = PALETTE.sunCore;
    ctx.beginPath();
    ctx.arc(1050, 150, 58, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.sun;
    ctx.globalAlpha = 0.35;
    ctx.beginPath();
    ctx.arc(1050, 150, 88, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
    // Slow clouds on a far parallax.
    ctx.fillStyle = 'rgba(255, 240, 220, 0.85)';
    for (let i = 0; i < 5; i += 1) {
      const base = i * 317 + 120;
      const x = mod(base - distance * 8, 1600) - 160;
      const y = 70 + (i % 3) * 52;
      ctx.beginPath();
      ctx.ellipse(x, y, 74, 20, 0, 0, Math.PI * 2);
      ctx.ellipse(x + 46, y + 8, 52, 16, 0, 0, Math.PI * 2);
      ctx.ellipse(x - 48, y + 8, 44, 14, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawHills(distance) {
    ctx.fillStyle = PALETTE.hillFar;
    ctx.beginPath();
    ctx.moveTo(0, FIELD.groundY);
    for (let x = 0; x <= FIELD.width; x += 40) {
      ctx.lineTo(x, FIELD.groundY - 118 - Math.sin((x + distance * 6) * 0.004) * 34);
    }
    ctx.lineTo(FIELD.width, FIELD.groundY);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.hillNear;
    ctx.beginPath();
    ctx.moveTo(0, FIELD.groundY);
    for (let x = 0; x <= FIELD.width; x += 40) {
      ctx.lineTo(x, FIELD.groundY - 62 - Math.sin((x + distance * 14) * 0.006 + 2) * 26);
    }
    ctx.lineTo(FIELD.width, FIELD.groundY);
    ctx.closePath();
    ctx.fill();
  }

  function drawBarnAndTrees(distance) {
    // The barn drifts by at half speed; trees at three-quarter speed.
    const barnX = mod(900 - distance * 20, 2600) - 400;
    ctx.fillStyle = PALETTE.barn;
    ctx.fillRect(barnX, FIELD.groundY - 190, 220, 190);
    ctx.fillStyle = PALETTE.barnRoof;
    ctx.beginPath();
    ctx.moveTo(barnX - 16, FIELD.groundY - 190);
    ctx.lineTo(barnX + 110, FIELD.groundY - 268);
    ctx.lineTo(barnX + 236, FIELD.groundY - 190);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#e8d9b8';
    ctx.fillRect(barnX + 82, FIELD.groundY - 108, 56, 108);
    ctx.strokeStyle = '#5d2c22';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(barnX + 82, FIELD.groundY - 108);
    ctx.lineTo(barnX + 138, FIELD.groundY);
    ctx.moveTo(barnX + 138, FIELD.groundY - 108);
    ctx.lineTo(barnX + 82, FIELD.groundY);
    ctx.stroke();
    ctx.fillStyle = PALETTE.treeTrunk;
    for (let i = 0; i < 4; i += 1) {
      const tx = mod(i * 431 + 260 - distance * 30, 1700) - 200;
      ctx.fillRect(tx - 7, FIELD.groundY - 96, 14, 96);
      ctx.fillStyle = PALETTE.tree;
      ctx.beginPath();
      ctx.arc(tx, FIELD.groundY - 130, 52, 0, Math.PI * 2);
      ctx.arc(tx - 34, FIELD.groundY - 100, 34, 0, Math.PI * 2);
      ctx.arc(tx + 34, FIELD.groundY - 100, 34, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = PALETTE.treeTrunk;
    }
  }

  function drawGround(distance) {
    ctx.fillStyle = PALETTE.ground;
    ctx.fillRect(0, FIELD.groundY, FIELD.width, FIELD.height - FIELD.groundY);
    ctx.fillStyle = PALETTE.groundTop;
    ctx.fillRect(0, FIELD.groundY, FIELD.width, 10);
    ctx.fillStyle = PALETTE.grass;
    for (let x = 0; x < FIELD.width; x += 46) {
      const gx = mod(x - distance * PX_PER_METRE, FIELD.width + 46) - 23;
      ctx.beginPath();
      ctx.moveTo(gx, FIELD.groundY + 2);
      ctx.lineTo(gx + 5, FIELD.groundY - 12);
      ctx.lineTo(gx + 10, FIELD.groundY + 2);
      ctx.closePath();
      ctx.fill();
    }
    // A fence line ticking past at the back of the field.
    ctx.fillStyle = PALETTE.fence;
    for (let x = 0; x < FIELD.width + 140; x += 140) {
      const fx = mod(x - distance * PX_PER_METRE, FIELD.width + 140) - 70;
      ctx.fillRect(fx, FIELD.groundY - 52, 10, 52);
    }
    ctx.fillRect(0, FIELD.groundY - 46, FIELD.width, 6);
    ctx.fillRect(0, FIELD.groundY - 28, FIELD.width, 6);
    // The forest gate, waiting at the end of the run.
    const remaining = ESCAPE_DISTANCE - distance;
    if (remaining < 420) {
      const gateX = FIELD.width - remaining * PX_PER_METRE + 260;
      ctx.fillStyle = '#2f4a26';
      ctx.fillRect(gateX - 14, FIELD.groundY - 210, 28, 210);
      ctx.fillRect(gateX + 186, FIELD.groundY - 210, 28, 210);
      ctx.fillStyle = '#3f6b34';
      ctx.fillRect(gateX - 14, FIELD.groundY - 224, 228, 26);
      ctx.fillStyle = PALETTE.text;
      ctx.font = `bold 26px ${FONT}`;
      ctx.textAlign = 'center';
      ctx.fillText('FOREST GATE', gateX + 100, FIELD.groundY - 232);
    }
  }

  function drawTurkey(player, time) {
    const blink = player.invulnerable > 0 && Math.floor(time * 12) % 2 === 0;
    if (blink) return;
    const x = player.x;
    const feet = player.y;
    const ducking = player.ducking;
    const squash = ducking ? 0.55 : 1;
    const bodyW = 62;
    const bodyH = 58 * squash;
    const cx = x + PLAYER.width / 2;
    const cy = feet - bodyH / 2 - 6;
    const run = player.grounded ? Math.sin(player.runPhase * 2) : 0.4;
    // Tail fan, fanned behind the body.
    ctx.save();
    ctx.translate(cx - 24, cy - 6);
    for (let i = 0; i < 5; i += 1) {
      const angle = -0.9 + i * 0.45 + (ducking ? 0.3 : 0);
      ctx.save();
      ctx.rotate(angle);
      ctx.fillStyle = PALETTE.tail[i];
      ctx.beginPath();
      ctx.ellipse(0, -26, 9, 26, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
    // Legs, pumping while running, tucked while airborne.
    ctx.strokeStyle = PALETTE.leg;
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    const legSwing = player.grounded ? run * 12 : 8;
    ctx.beginPath();
    ctx.moveTo(cx - 8, feet - 10);
    ctx.lineTo(cx - 8 + legSwing, feet);
    ctx.moveTo(cx + 8, feet - 10);
    ctx.lineTo(cx + 8 - legSwing, feet);
    ctx.stroke();
    // Body.
    ctx.fillStyle = PALETTE.turkeyBody;
    ctx.beginPath();
    ctx.ellipse(cx, cy, bodyW / 2, bodyH / 2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.turkeyLight;
    ctx.beginPath();
    ctx.ellipse(cx + 6, cy + 8, 18, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    // Wing.
    ctx.fillStyle = PALETTE.turkeyDark;
    ctx.beginPath();
    ctx.ellipse(cx - 4, cy + 2, 16, 10, -0.3 + run * 0.15, 0, Math.PI * 2);
    ctx.fill();
    // Head, beak and wattle at the front.
    const hx = cx + 26;
    const hy = cy - bodyH / 2 + (ducking ? 16 : 2);
    ctx.fillStyle = PALETTE.head;
    ctx.beginPath();
    ctx.arc(hx, hy, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.beak;
    ctx.beginPath();
    ctx.moveTo(hx + 10, hy - 2);
    ctx.lineTo(hx + 24, hy + 3);
    ctx.lineTo(hx + 10, hy + 7);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.wattle;
    ctx.beginPath();
    ctx.ellipse(hx + 8, hy + 12, 5, 8, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1c1c1c';
    ctx.beginPath();
    ctx.arc(hx + 4, hy - 3, 2.4, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawFarmer(player, gap, time) {
    // The farmer runs in from the left; the smaller the gap, the closer he is.
    const fx = player.x - 58 - gap * 300;
    if (fx < -140) return;
    const feet = FIELD.groundY;
    const bob = Math.sin(time * 14) * 4;
    const cx = fx + 40;
    // Legs.
    ctx.strokeStyle = PALETTE.farmerOveralls;
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    const swing = Math.sin(time * 14) * 14;
    ctx.beginPath();
    ctx.moveTo(cx - 6, feet - 52 + bob);
    ctx.lineTo(cx - 6 + swing, feet);
    ctx.moveTo(cx + 6, feet - 52 + bob);
    ctx.lineTo(cx + 6 - swing, feet);
    ctx.stroke();
    // Body: shirt and overalls.
    ctx.fillStyle = PALETTE.farmerShirt;
    roundRect(cx - 22, feet - 108 + bob, 44, 62, 10);
    ctx.fill();
    ctx.fillStyle = PALETTE.farmerOveralls;
    ctx.fillRect(cx - 20, feet - 62 + bob, 40, 34);
    // Reaching arms, grabbing for the turkey.
    ctx.strokeStyle = PALETTE.farmerShirt;
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(cx + 16, feet - 96 + bob);
    ctx.lineTo(cx + 52, feet - 78 + bob + Math.sin(time * 10) * 4);
    ctx.moveTo(cx + 16, feet - 84 + bob);
    ctx.lineTo(cx + 50, feet - 62 + bob - Math.sin(time * 10) * 4);
    ctx.stroke();
    ctx.fillStyle = PALETTE.farmerSkin;
    ctx.beginPath();
    ctx.arc(cx + 54, feet - 76 + bob, 7, 0, Math.PI * 2);
    ctx.arc(cx + 52, feet - 60 + bob, 7, 0, Math.PI * 2);
    ctx.fill();
    // Head, hat and moustache.
    ctx.fillStyle = PALETTE.farmerSkin;
    ctx.beginPath();
    ctx.arc(cx, feet - 122 + bob, 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.farmerHat;
    ctx.beginPath();
    ctx.ellipse(cx, feet - 136 + bob, 26, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(cx - 14, feet - 156 + bob, 28, 20);
    ctx.fillStyle = '#5a4128';
    ctx.fillRect(cx - 8, feet - 126 + bob, 16, 5);
    ctx.fillStyle = '#1c1c1c';
    ctx.beginPath();
    ctx.arc(cx + 6, feet - 124 + bob, 2.2, 0, Math.PI * 2);
    ctx.arc(cx + 13, feet - 124 + bob, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawObstacle(item) {
    if (item.kind === KIND_FENCE) {
      ctx.fillStyle = PALETTE.fence;
      ctx.fillRect(item.x, item.y, 10, item.height);
      ctx.fillRect(item.x + item.width - 10, item.y, 10, item.height);
      ctx.fillRect(item.x - 6, item.y + 12, item.width + 12, 8);
      ctx.fillRect(item.x - 6, item.y + 38, item.width + 12, 8);
    } else if (item.kind === KIND_HAY) {
      ctx.fillStyle = PALETTE.hay;
      ctx.beginPath();
      ctx.arc(item.x + item.width / 2, item.y + item.height / 2, item.height / 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#a8843c';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(item.x + item.width / 2, item.y + item.height / 2, item.height / 2 - 8, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(item.x + 8, item.y + 8);
      ctx.lineTo(item.x + item.width - 8, item.y + item.height - 8);
      ctx.moveTo(item.x + item.width - 8, item.y + 8);
      ctx.lineTo(item.x + 8, item.y + item.height - 8);
      ctx.stroke();
    } else if (item.kind === KIND_OVEN) {
      ctx.fillStyle = PALETTE.ovenBody;
      roundRect(item.x, item.y, item.width, item.height, 8);
      ctx.fill();
      ctx.fillStyle = PALETTE.ovenDoor;
      roundRect(item.x + 14, item.y + 22, item.width - 28, 34, 6);
      ctx.fill();
      ctx.fillStyle = PALETTE.ovenGlow;
      roundRect(item.x + 20, item.y + 28, item.width - 40, 22, 4);
      ctx.fill();
      ctx.fillStyle = '#22252b';
      ctx.fillRect(item.x + item.width - 26, item.y - 26, 16, 26);
      ctx.fillStyle = 'rgba(200, 200, 200, 0.5)';
      for (let i = 0; i < 3; i += 1) {
        const puff = (item.wobble * 0.7 + i * 2.1) % 6;
        ctx.beginPath();
        ctx.arc(item.x + item.width - 18 + Math.sin(puff) * 6, item.y - 34 - puff * 7, 5 + puff, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = PALETTE.text;
      ctx.font = `bold 15px ${FONT}`;
      ctx.textAlign = 'center';
      ctx.fillText('HOT!', item.x + item.width / 2, item.y + 16);
    } else if (item.kind === KIND_KNIFE) {
      // A carving knife on a pole, sweeping at neck height: duck under it.
      const poleX = item.x + item.width / 2;
      ctx.fillStyle = '#4a3a28';
      ctx.fillRect(poleX - 4, FIELD.groundY - 190, 8, 190 - (FIELD.groundY - KNIFE_Y - KNIFE_H));
      const sway = Math.sin(item.wobble) * 8;
      ctx.save();
      ctx.translate(poleX + sway, KNIFE_Y + KNIFE_H / 2);
      ctx.rotate(Math.sin(item.wobble * 0.5) * 0.12);
      ctx.fillStyle = PALETTE.knifeBlade;
      ctx.beginPath();
      ctx.moveTo(-item.width / 2, -KNIFE_H / 2);
      ctx.lineTo(item.width / 2 - 16, -KNIFE_H / 2);
      ctx.lineTo(item.width / 2, 0);
      ctx.lineTo(item.width / 2 - 16, KNIFE_H / 2);
      ctx.lineTo(-item.width / 2, KNIFE_H / 2);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = PALETTE.knifeEdge;
      ctx.fillRect(-item.width / 2 + 4, KNIFE_H / 2 - 6, item.width - 22, 4);
      ctx.fillStyle = PALETTE.knifeHandle;
      ctx.fillRect(-item.width / 2 - 26, -9, 28, 18);
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.beginPath();
      ctx.moveTo(item.width / 2 - 26, -KNIFE_H / 2 + 4);
      ctx.lineTo(item.width / 2 - 14, -KNIFE_H / 2 + 4);
      ctx.lineTo(item.width / 2 - 30, KNIFE_H / 2 - 8);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      ctx.fillStyle = PALETTE.danger;
      ctx.font = `bold 15px ${FONT}`;
      ctx.textAlign = 'center';
      ctx.fillText('DUCK!', poleX, KNIFE_Y - 12);
    }
  }

  function drawPickup(item) {
    const bob = Math.sin(item.phase) * 4;
    if (item.kind === KIND_CORN) {
      ctx.save();
      ctx.translate(item.x + item.width / 2, item.y + item.height / 2 + bob);
      ctx.rotate(Math.sin(item.phase * 0.5) * 0.15);
      ctx.fillStyle = PALETTE.corn;
      ctx.beginPath();
      ctx.ellipse(0, 0, 11, 19, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#d9a92e';
      for (let i = -1; i <= 1; i += 1) {
        ctx.fillRect(i * 6 - 1, -14, 2, 28);
      }
      ctx.fillStyle = PALETTE.cornHusk;
      ctx.beginPath();
      ctx.moveTo(-10, 6);
      ctx.lineTo(-16, 24);
      ctx.lineTo(-4, 18);
      ctx.closePath();
      ctx.moveTo(10, 6);
      ctx.lineTo(16, 24);
      ctx.lineTo(4, 18);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    } else if (item.kind === KIND_PUMPKIN) {
      ctx.save();
      ctx.translate(item.x + item.width / 2, item.y + item.height / 2 + bob);
      ctx.fillStyle = PALETTE.pumpkin;
      ctx.beginPath();
      ctx.ellipse(0, 0, 20, 16, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#b85a17';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(0, 0, 11, 16, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = PALETTE.pumpkinStem;
      ctx.fillRect(-3, -20, 6, 8);
      ctx.restore();
    }
  }

  function heart(x, y, size, filled) {
    ctx.fillStyle = filled ? '#ff5a6e' : 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.moveTo(x, y + size * 0.35);
    ctx.bezierCurveTo(x - size * 0.55, y - size * 0.25, x - size * 0.25, y - size * 0.6, x, y - size * 0.15);
    ctx.bezierCurveTo(x + size * 0.25, y - size * 0.6, x + size * 0.55, y - size * 0.25, x, y + size * 0.35);
    ctx.closePath();
    ctx.fill();
  }

  function drawHUD(state, best) {
    ctx.fillStyle = PALETTE.panel;
    roundRect(16, 14, 1248, 64, 12);
    ctx.fill();
    ctx.fillStyle = PALETTE.text;
    ctx.textAlign = 'left';
    ctx.font = `bold 30px ${FONT}`;
    ctx.fillText(`SCORE ${Math.floor(state.score)}`, 36, 56);
    ctx.font = `22px ${FONT}`;
    ctx.fillStyle = PALETTE.muted;
    ctx.fillText(`BEST ${Math.max(best, Math.floor(state.score))}`, 330, 54);
    const distText = `${Math.floor(state.distance)} m / ${ESCAPE_DISTANCE} m`;
    ctx.fillStyle = PALETTE.text;
    ctx.font = `bold 24px ${FONT}`;
    ctx.fillText(distText, 560, 54);
    // Progress to the forest gate.
    ctx.fillStyle = 'rgba(255,255,255,0.2)';
    roundRect(560, 62, 220, 8, 4);
    ctx.fill();
    ctx.fillStyle = PALETTE.safe;
    roundRect(560, 62, 220 * Math.min(1, state.distance / ESCAPE_DISTANCE), 8, 4);
    ctx.fill();
    // Lives.
    for (let i = 0; i < 3; i += 1) heart(880 + i * 40, 46, 26, i < state.lives);
    // The farmer's gap: red when he is close, green when he is far.
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `bold 16px ${FONT}`;
    ctx.fillText('FARMER', 1010, 34);
    ctx.fillStyle = 'rgba(255,255,255,0.2)';
    roundRect(1010, 40, 180, 14, 7);
    ctx.fill();
    ctx.fillStyle = state.farmerGap < 0.3 ? PALETTE.danger : PALETTE.safe;
    roundRect(1010, 40, 180 * Math.max(0, state.farmerGap), 14, 7);
    ctx.fill();
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `bold 16px ${FONT}`;
    ctx.fillText(`LEVEL ${state.level}`, 1010, 72 - 0);
    if (state.levelFlash > 0) {
      ctx.globalAlpha = Math.min(1, state.levelFlash);
      ctx.fillStyle = PALETTE.text;
      ctx.font = `bold 44px ${FONT}`;
      ctx.textAlign = 'center';
      ctx.fillText(`LEVEL ${state.level} — FASTER!`, FIELD.width / 2, 180);
      ctx.globalAlpha = 1;
    }
  }

  function drawPanel(title, lines, accent) {
    ctx.fillStyle = PALETTE.panel;
    roundRect(290, 150, 700, 400, 18);
    ctx.fill();
    ctx.strokeStyle = accent;
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = accent;
    ctx.font = `bold 64px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText(title, FIELD.width / 2, 250);
    ctx.fillStyle = PALETTE.text;
    ctx.font = `26px ${FONT}`;
    lines.forEach((line, i) => {
      ctx.fillText(line, FIELD.width / 2, 310 + i * 40);
    });
  }

  function drawWorld(state, time) {
    drawSky(state.distance);
    drawHills(state.distance);
    drawBarnAndTrees(state.distance);
    drawGround(state.distance);
    for (const item of state.pickups) if (item.active) drawPickup(item);
    for (const item of state.obstacles) if (item.active) drawObstacle(item);
    drawFarmer(state.player, state.farmerGap, time);
    drawTurkey(state.player, time);
  }

  function draw(state, screen, best, time) {
    scaleToField();
    ctx.clearRect(0, 0, FIELD.width, FIELD.height);
    drawWorld(state, time);
    if (screen === SCREEN_TITLE) {
      ctx.fillStyle = 'rgba(20, 16, 12, 0.45)';
      ctx.fillRect(0, 0, FIELD.width, FIELD.height);
      ctx.fillStyle = PALETTE.text;
      ctx.textAlign = 'center';
      ctx.font = `bold 96px ${FONT}`;
      ctx.fillText('GOBBLE DASH', FIELD.width / 2, 190);
      ctx.fillStyle = '#ffd98a';
      ctx.font = `bold 34px ${FONT}`;
      ctx.fillText('A turkey escape for Thanksgiving', FIELD.width / 2, 244);
      ctx.fillStyle = PALETTE.text;
      ctx.font = `26px ${FONT}`;
      ctx.fillText('The farmer is coming for dinner — run for the forest gate, 1500 m away.', FIELD.width / 2, 320);
      ctx.fillText('SPACE / ↑ / click — jump the fences, ovens and hay bales', FIELD.width / 2, 366);
      ctx.fillText('↓ — duck under the carving knife    •    ← → — shuffle', FIELD.width / 2, 404);
      ctx.fillText('Grab corn (+10) and pumpkins (+25) to slow the farmer down.', FIELD.width / 2, 442);
      ctx.fillText('Every hit costs a heart — and the farmer gets closer.', FIELD.width / 2, 480);
      ctx.fillStyle = '#ffd98a';
      ctx.font = `bold 30px ${FONT}`;
      const pulse = 0.75 + Math.sin(time * 4) * 0.25;
      ctx.globalAlpha = pulse;
      ctx.fillText('Press SPACE or click to start', FIELD.width / 2, 560);
      ctx.globalAlpha = 1;
      if (best > 0) {
        ctx.fillStyle = PALETTE.muted;
        ctx.font = `22px ${FONT}`;
        ctx.fillText(`Best score: ${best}`, FIELD.width / 2, 606);
      }
    } else if (screen === SCREEN_PLAY) {
      drawHUD(state, best);
    } else if (screen === SCREEN_PAUSED) {
      drawHUD(state, best);
      drawPanel('PAUSED', ['Press P or Space to keep running.', `Score ${Math.floor(state.score)}  •  ${Math.floor(state.distance)} m`], PALETTE.muted);
    } else if (screen === SCREEN_OVER) {
      drawHUD(state, best);
      if (state.escaped) {
        drawPanel('ESCAPED!', [
          'You made it through the forest gate —',
          'no Thanksgiving dinner for this turkey!',
          '',
          `Score ${Math.floor(state.score)}  •  Best ${Math.max(best, Math.floor(state.score))}`,
          `Distance ${Math.floor(state.distance)} m  •  Level ${state.level}`,
          'Press SPACE or click to run again',
        ], PALETTE.safe);
      } else {
        drawPanel('CAUGHT!', [
          'The farmer got his Thanksgiving dinner…',
          'but the turkey will be back for another run.',
          '',
          `Score ${Math.floor(state.score)}  •  Best ${Math.max(best, Math.floor(state.score))}`,
          `Distance ${Math.floor(state.distance)} m  •  Level ${state.level}`,
          'Press SPACE or click to try again',
        ], PALETTE.danger);
      }
    }
  }

  return { draw };
}
