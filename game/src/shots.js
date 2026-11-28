// The screenshot scenes behind ?shot=start|play|chase|end. Each one plays the real rules
// forward from a fresh world for a fixed number of steps, steered by a simple autopilot
// (jump the ground obstacles in time, duck under the carving knife, drift toward the
// nearest corn), so the frame is what a short game really looks like and the same seed
// always gives the same frame.
import { FIELD, PLAYER, STEP } from './config.js';
import { EVENT_OVER, KIND_KNIFE } from './world.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

/** Airtime of one jump, in seconds: up and back down at the configured velocity. */
const AIR_TIME = (2 * -PLAYER.jumpVelocity) / PLAYER.gravity;
const JUMP_V = -PLAYER.jumpVelocity;
const JUMP_G = PLAYER.gravity;
/**
 * The jump's height after n fixed steps, exactly as the world integrates it
 * (gravity is applied before the position moves each step): height = A*n -
 * B*n*(n+1)/2, with A = v*dt and B = g*dt^2.
 */
const STEP_A = JUMP_V * STEP;
const STEP_B = JUMP_G * STEP * STEP;
/** Steps after take-off when the turkey first rises past height `h`. */
function riseStep(h) {
  const disc = (STEP_B / 2 - STEP_A) ** 2 - 2 * STEP_B * h;
  return (-(STEP_B / 2 - STEP_A) - Math.sqrt(Math.max(0, disc))) / STEP_B;
}
/** Steps after take-off when the turkey sinks back below height `h`. */
function clearStep(h) {
  const disc = (STEP_B / 2 - STEP_A) ** 2 - 2 * STEP_B * h;
  return (-(STEP_B / 2 - STEP_A) + Math.sqrt(Math.max(0, disc))) / STEP_B;
}

const START_SECONDS = 5;
const PLAY_SECONDS = 26;
const CHASE_SECONDS = 30;
const END_LIMIT_SECONDS = 600;
/**
 * How far ahead, in seconds, the autopilot times its jumps: the play scene's pilot
 * looks well ahead and keeps all its lives; the end scene's looks only a moment ahead,
 * so it mistimes a jump once the farm speeds up, as a hurried player is.
 */
const HORIZON_PLAY = 0.45;
const HORIZON_CHASE = 0.5;
/** The end scene's pilot stops jumping in time, so it is caught out. */
const HORIZON_END = 0.07;

/** The autopilot's control for one step: jump the next ground obstacle, duck the knife. */
function autopilot(state, horizon) {
  const player = state.player;
  const speed = state.scrollSpeed;
  let jump = false;
  let duck = false;
  let nudge = 0;
  let nearest = null;
  let nearestGap = Infinity;
  for (let index = 0; index < state.obstacles.length; index += 1) {
    const item = state.obstacles[index];
    if (!item.active) continue;
    const gap = item.x - (player.x + PLAYER.width);
    // Still a threat while any part of it overlaps the turkey's x-range.
    if (item.x + item.width < player.x + 6) continue;
    if (gap < nearestGap) {
      nearestGap = gap;
      nearest = item;
    }
  }
  if (nearest !== null) {
    if (nearest.kind === KIND_KNIFE) {
      // Duck while the blade is overhead.
      if (nearestGap < 150 && nearest.x < player.x + PLAYER.width + 40) duck = true;
    } else if (player.grounded && !player.ducking) {
      // Jump in the window where the turkey is high enough when the obstacle
      // arrives and still high enough until its rear has passed the turkey's
      // whole body: late enough to have risen clear, early enough to still
      // be above it when its rear slides past (two steps of margin, so the
      // discrete steps never land the turkey on an edge). A short horizon
      // shrinks the window, so the pilot jumps late and gets caught out.
      // Never jump into a carving knife that will sweep across the turkey
      // while it is low at the jump's ends.
      const earliest = speed * (riseStep(nearest.height) * STEP);
      const latest = (speed * ((clearStep(nearest.height) - 2) * STEP) - nearest.width - (PLAYER.width - 12) - 6) * Math.min(1, horizon / HORIZON_PLAY);
      let knifeNear = false;
      for (let index = 0; index < state.obstacles.length; index += 1) {
        const item = state.obstacles[index];
        if (!item.active || item.kind !== KIND_KNIFE) continue;
        const knifeGap = item.x - (player.x + PLAYER.width);
        if (knifeGap > -130 && knifeGap < 260) knifeNear = true;
      }
      if (!knifeNear && nearestGap > earliest && nearestGap < latest) jump = true;
    }
  }
  // Drift toward the nearest pickup when nothing threatens and the turkey is
  // on the ground — never while jumping, or it drifts into the obstacle it
  // just cleared. Stay near home ground instead of camping at the right edge.
  if (!jump && !duck && player.grounded) {
    let pickup = null;
    let pickupGap = Infinity;
    for (let index = 0; index < state.pickups.length; index += 1) {
      const item = state.pickups[index];
      if (!item.active) continue;
      const gap = item.x - player.x;
      if (gap > -20 && gap < pickupGap) {
        pickupGap = gap;
        pickup = item;
      }
    }
    if (pickup !== null) {
      const centre = player.x + PLAYER.width / 2;
      const target = pickup.x + pickup.width / 2;
      if (target > centre + 10 && player.x < 360) nudge = 1;
      else if (target < centre - 10) nudge = -1;
    }
  }
  return { jump, duck, nudge };
}

function runFor(world, seconds, horizon) {
  const steps = Math.floor(seconds / STEP);
  for (let index = 0; index < steps; index += 1) {
    if (world.step(STEP, autopilot(world.state, horizon), false) & EVENT_OVER) break;
  }
}

/**
 * Set `world` to the named scene (start, play, chase or end; any other name is start)
 * and return the screen to draw over it and the best score to show.
 */
export function stageShot(name, world) {
  world.reset();
  if (name !== 'play' && name !== 'chase' && name !== 'end') {
    for (let index = 0; index < START_SECONDS / STEP; index += 1) {
      world.step(STEP, { jump: false, duck: false, nudge: 0 }, true);
    }
    return { screen: SCREEN_TITLE, best: 0 };
  }
  if (name === 'chase') {
    // The farmer is right behind the turkey: a close call, mid-run.
    world.state.farmerGap = 0.5;
    world.state.lives = 3;
    runFor(world, CHASE_SECONDS, HORIZON_CHASE);
    if (world.state.over) {
      world.reset();
      world.state.farmerGap = 0.5;
      world.state.lives = 3;
      runFor(world, CHASE_SECONDS, 0.7);
    }
    // Stage the close call: the farmer is right on the turkey's tail feathers.
    world.state.farmerGap = 0.3;
    return { screen: SCREEN_PLAY, best: Math.floor(world.state.score) };
  }
  if (name === 'end') {
    // A good run first, then the pilot's jumps go late and the farmer catches up.
    runFor(world, 20, HORIZON_PLAY);
    if (!world.state.over) {
      for (let index = 0; index < END_LIMIT_SECONDS / STEP; index += 1) {
        if (world.step(STEP, autopilot(world.state, HORIZON_END), false) & EVENT_OVER) break;
      }
    }
    const over = world.state.over;
    return { screen: over ? SCREEN_OVER : SCREEN_PLAY, best: Math.floor(world.state.score) };
  }
  runFor(world, PLAY_SECONDS, HORIZON_PLAY);
  const over = world.state.over;
  return { screen: over ? SCREEN_OVER : SCREEN_PLAY, best: Math.floor(world.state.score) };
}
