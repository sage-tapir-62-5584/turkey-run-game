// Gobble Dash — tuning numbers and colours in one place. The playfield is a fixed
// 1280x720 logical area; the renderer scales it to the window, so no rule below
// depends on the screen size.
export const FIELD = { width: 1280, height: 720, groundY: 620 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** Metres of farm to cross before the turkey reaches the forest gate and escapes. */
export const ESCAPE_DISTANCE = 1500;
/** Pixels of scroll per metre of distance. */
export const PX_PER_METRE = 40;

export const PLAYER = {
  x: 200,
  width: 62,
  height: 64,
  duckHeight: 34,
  jumpVelocity: -1100,
  gravity: 2400,
  invulnerable: 1.6,
  minX: 90,
  maxX: 520,
};

export const LIVES = 3;

/** Scroll speed of the farm, in px/s, and how it grows with the level. */
export const SCROLL = { base: 300, perLevel: 26, max: 580 };

/** The farmer's gap: 1 is far behind and safe, 0 is caught. Hits shrink it. */
export const FARMER = {
  startGap: 0.72,
  hitLoss: 0.34,
  perMetre: 0.00045,
  cornGain: 0.02,
  pumpkinGain: 0.05,
  catchDistance: 0,
};

export const OBSTACLE = {
  interval: 1.6,
  intervalScale: 0.9,
  minInterval: 0.55,
  intervalJitter: 0.55,
  /** Minimum pixel spacing between spawned obstacles: a knife and a ground
   * obstacle closer than this leave no fair way past both. */
  minSpacing: 470,
  /** Chance each spawn is a swinging knife instead of a ground obstacle. */
  knifeChance: 0.25,
  dodgePoints: 2,
};

export const PICKUP = {
  cornPoints: 10,
  pumpkinPoints: 25,
  interval: 1.7,
  intervalJitter: 1.0,
  pumpkinChance: 0.22,
};

/** Seconds of play per level, and the last level: speeds and spawn rates stop growing there. */
export const LEVEL = { seconds: 18, max: 10 };

/** How many obstacles and pickups can exist at once; the pools are allocated once, at boot. */
export const POOL_SIZE = 48;

export const PALETTE = {
  skyTop: '#2e4a7a',
  skyMid: '#e8825a',
  skyLow: '#f7c873',
  sun: '#ffd98a',
  sunCore: '#fff3c4',
  hillFar: '#7d9b6a',
  hillNear: '#5d8148',
  ground: '#8a6b3f',
  groundTop: '#a8874f',
  grass: '#6f9e4a',
  barn: '#7a3b2e',
  barnRoof: '#5d2c22',
  fence: '#6e4f2a',
  tree: '#3f6b34',
  treeTrunk: '#5a4128',
  turkeyBody: '#8a5230',
  turkeyDark: '#6e3f22',
  turkeyLight: '#b07a45',
  tail: ['#a0522d', '#d2691e', '#e8a33c', '#c96a3b', '#8a5a2b'],
  head: '#d8c9a8',
  beak: '#e8a33c',
  wattle: '#e5534b',
  leg: '#e8a33c',
  farmerShirt: '#4a6fa5',
  farmerOveralls: '#3b5a8a',
  farmerSkin: '#e8b98a',
  farmerHat: '#c9a227',
  ovenBody: '#3a3f47',
  ovenGlow: '#ff7a2a',
  ovenDoor: '#ffcf5c',
  knifeBlade: '#dfe5ec',
  knifeEdge: '#f8fafc',
  knifeHandle: '#7a4a26',
  corn: '#f2c94c',
  cornHusk: '#5d8148',
  pumpkin: '#e8762a',
  pumpkinStem: '#4a6b2f',
  hay: '#d9b25f',
  panel: 'rgba(20, 16, 12, 0.72)',
  text: '#fff6e6',
  muted: '#e8d9b8',
  danger: '#ff5a3c',
  safe: '#7ddb6a',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best score is kept between visits (this browser only). */
export const BEST_KEY = 'gobble-dash.best';
