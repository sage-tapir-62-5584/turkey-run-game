// The game's rules and state, with no drawing and no browser in it: the turkey, the
// farmer closing in behind it, the fences, ovens and hay bales to jump, the carving
// knife to duck under, and the corn and pumpkins to grab. step() advances one fixed
// step and returns what happened as bit flags, so the caller can react without the
// world knowing about screens or sound. Nothing here allocates after createWorld
// returns.
import {
  ESCAPE_DISTANCE, FARMER, FIELD, LEVEL, LIVES, OBSTACLE, PICKUP, PLAYER,
  POOL_SIZE, PX_PER_METRE, SCROLL,
} from './config.js';

export const KIND_FENCE = 0;
export const KIND_OVEN = 1;
export const KIND_HAY = 2;
export const KIND_KNIFE = 3;
export const KIND_CORN = 4;
export const KIND_PUMPKIN = 5;

export const EVENT_HIT = 1;
export const EVENT_PICKUP = 2;
export const EVENT_OVER = 4;
export const EVENT_ESCAPED = 8;
export const EVENT_LEVEL = 16;

/** A knife blade sweeps at neck height: standing runs into it, ducking clears it. */
export const KNIFE_Y = FIELD.groundY - 90;
export const KNIFE_H = 45;

function overlaps(a, b) {
  return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
}

export function createWorld(random) {
  const player = {
    x: PLAYER.x, y: FIELD.groundY, vy: 0, grounded: true, ducking: false,
    invulnerable: 0, runPhase: 0,
  };
  const obstacles = [];
  const pickups = [];
  for (let index = 0; index < POOL_SIZE; index += 1) {
    obstacles.push({ active: false, kind: KIND_FENCE, x: 0, y: 0, width: 0, height: 0, passed: false, wobble: 0 });
    pickups.push({ active: false, kind: KIND_CORN, x: 0, y: 0, width: 0, height: 0, phase: 0, taken: false });
  }
  const state = {
    player, obstacles, pickups,
    score: 0, distance: 0, lives: LIVES, level: 1, elapsed: 0,
    farmerGap: FARMER.startGap, scrollSpeed: SCROLL.base,
    obstacleTimer: 0, pickupTimer: 0, over: false, escaped: false, levelFlash: 0,
  };

  function reset() {
    player.x = PLAYER.x;
    player.y = FIELD.groundY;
    player.vy = 0;
    player.grounded = true;
    player.ducking = false;
    player.invulnerable = 0;
    player.runPhase = 0;
    for (const item of obstacles) item.active = false;
    for (const item of pickups) item.active = false;
    state.score = 0;
    state.distance = 0;
    state.lives = LIVES;
    state.level = 1;
    state.elapsed = 0;
    state.farmerGap = FARMER.startGap;
    state.scrollSpeed = SCROLL.base;
    state.obstacleTimer = 1.0;
    state.pickupTimer = 1.4;
    state.over = false;
    state.escaped = false;
    state.levelFlash = 0;
  }

  function freeObstacle() {
    for (let index = 0; index < obstacles.length; index += 1) {
      if (!obstacles[index].active) return obstacles[index];
    }
    return null;
  }

  function freePickup() {
    for (let index = 0; index < pickups.length; index += 1) {
      if (!pickups[index].active) return pickups[index];
    }
    return null;
  }

  function spawnObstacle() {
    const item = freeObstacle();
    if (item === null) return;
    item.active = true;
    item.passed = false;
    item.x = FIELD.width + 60;
    item.wobble = random() * Math.PI * 2;
    if (random() < OBSTACLE.knifeChance) {
      item.kind = KIND_KNIFE;
      item.width = 74;
      item.height = KNIFE_H;
      item.y = KNIFE_Y;
      return;
    }
    const roll = random();
    if (roll < 0.4) {
      item.kind = KIND_FENCE;
      item.width = 26;
      item.height = 72;
    } else if (roll < 0.65) {
      item.kind = KIND_HAY;
      item.width = 74;
      item.height = 56;
    } else {
      item.kind = KIND_OVEN;
      item.width = 96;
      item.height = 66;
    }
    item.y = FIELD.groundY - item.height;
  }

  function spawnPickup() {
    const item = freePickup();
    if (item === null) return;
    item.active = true;
    item.taken = false;
    item.phase = random() * Math.PI * 2;
    item.x = FIELD.width + 60;
    if (random() < PICKUP.pumpkinChance) {
      item.kind = KIND_PUMPKIN;
      item.width = 40;
      item.height = 34;
      item.y = FIELD.groundY - item.height - 4;
    } else {
      item.kind = KIND_CORN;
      item.width = 30;
      item.height = 44;
      // Corn hangs at jump-arc height half the time, on the ground the rest.
      item.y = random() < 0.5 ? FIELD.groundY - 168 : FIELD.groundY - item.height - 4;
    }
  }

  function obstacleInterval() {
    return Math.max(
      OBSTACLE.minInterval,
      OBSTACLE.interval * OBSTACLE.intervalScale ** (state.level - 1),
      OBSTACLE.minSpacing / state.scrollSpeed,
    );
  }

  function playerBox() {
    const height = player.ducking ? PLAYER.duckHeight : PLAYER.height;
    return { x: player.x + 6, y: player.y - height, width: PLAYER.width - 12, height };
  }

  /**
   * One fixed step. `control` is { jump, duck, nudge }: jump is an edge (pressed this
   * step), duck is held, nudge is -1, 0 or 1. With `harmless` set (the title screen's
   * backdrop) things scroll past but nothing touches the player and nothing scores.
   */
  function step(dt, control, harmless) {
    let events = 0;
    if (state.over || state.escaped) return events;
    state.elapsed += dt;
    const level = Math.min(LEVEL.max, 1 + Math.floor(state.elapsed / LEVEL.seconds));
    if (level !== state.level) {
      state.level = level;
      state.levelFlash = 1.6;
      events |= EVENT_LEVEL;
    }
    if (state.levelFlash > 0) state.levelFlash -= dt;
    state.scrollSpeed = Math.min(SCROLL.max, SCROLL.base + SCROLL.perLevel * (state.level - 1));
    const speed = harmless ? SCROLL.base * 0.55 : state.scrollSpeed;

    // The turkey's own motion: jump, gravity, duck, and a small left/right nudge.
    player.ducking = control.duck && player.grounded;
    if (control.jump && player.grounded) {
      player.vy = PLAYER.jumpVelocity;
      player.grounded = false;
      player.ducking = false;
    }
    if (!player.grounded) {
      player.vy += PLAYER.gravity * dt;
      player.y += player.vy * dt;
      if (player.y >= FIELD.groundY) {
        player.y = FIELD.groundY;
        player.vy = 0;
        player.grounded = true;
      }
    }
    player.x = Math.min(PLAYER.maxX, Math.max(PLAYER.minX, player.x + control.nudge * 170 * dt));
    player.runPhase += dt * (player.grounded ? speed / 26 : 6);
    if (player.invulnerable > 0) player.invulnerable = Math.max(0, player.invulnerable - dt);

    // The farm scrolls by; the farmer gains a little ground with every metre.
    state.distance += (speed * dt) / PX_PER_METRE;
    if (!harmless) {
      state.score += (speed * dt) / PX_PER_METRE;
      state.farmerGap = Math.min(1, state.farmerGap + FARMER.perMetre * (speed * dt) / PX_PER_METRE);
    }
    if (state.distance >= ESCAPE_DISTANCE) {
      state.escaped = true;
      return events | EVENT_ESCAPED;
    }

    state.obstacleTimer -= dt;
    if (state.obstacleTimer <= 0) {
      spawnObstacle();
      state.obstacleTimer += obstacleInterval() + random() * OBSTACLE.intervalJitter;
    }
    state.pickupTimer -= dt;
    if (state.pickupTimer <= 0) {
      spawnPickup();
      state.pickupTimer += PICKUP.interval + random() * PICKUP.intervalJitter;
    }

    const box = playerBox();
    for (let index = 0; index < obstacles.length; index += 1) {
      const item = obstacles[index];
      if (!item.active) continue;
      item.x -= speed * dt;
      item.wobble += dt * 3;
      if (item.x + item.width < -80) {
        item.active = false;
        continue;
      }
      if (!harmless && !item.passed && item.x + item.width < player.x) {
        item.passed = true;
        state.score += OBSTACLE.dodgePoints;
      }
      if (harmless || player.invulnerable > 0) continue;
      if (overlaps(box, item)) {
        item.active = false;
        state.lives -= 1;
        state.farmerGap -= FARMER.hitLoss;
        player.invulnerable = PLAYER.invulnerable;
        events |= EVENT_HIT;
        if (state.lives <= 0 || state.farmerGap <= FARMER.catchDistance) {
          state.over = true;
          return events | EVENT_OVER;
        }
      }
    }

    for (let index = 0; index < pickups.length; index += 1) {
      const item = pickups[index];
      if (!item.active) continue;
      item.x -= speed * dt;
      item.phase += dt * 4;
      if (item.x + item.width < -80) {
        item.active = false;
        continue;
      }
      if (harmless) continue;
      const bob = { x: item.x, y: item.y + Math.sin(item.phase) * 4, width: item.width, height: item.height };
      if (overlaps(box, bob)) {
        item.active = false;
        if (item.kind === KIND_CORN) {
          state.score += PICKUP.cornPoints;
          state.farmerGap = Math.min(1, state.farmerGap + FARMER.cornGain);
        } else {
          state.score += PICKUP.pumpkinPoints;
          state.farmerGap = Math.min(1, state.farmerGap + FARMER.pumpkinGain);
        }
        events |= EVENT_PICKUP;
      }
    }

    return events;
  }

  reset();
  return { state, reset, step };
}
