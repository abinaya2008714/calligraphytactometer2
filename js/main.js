import { Engine } from './engine/engine.js';
import { GameMode, GameState } from './engine/gameState.js';
import { Input } from './engine/input.js';
import { ParchmentStudio } from './world/parchmentStudio.js';
import { World } from './world/world.js';
import { PenNib } from './entities/penNib.js';
import { Tachometer } from './entities/tachometer.js';
import { HUD } from './ui/hud.js';

function init() {
  const canvas = document.getElementById('main-canvas');
  if (!canvas) {
    throw new Error('Main canvas element not found.');
  }

  const gameState = new GameState(GameMode.PLAYING);
  const studio = new ParchmentStudio();
  const world = new World(studio);

  let penNib = null;

  const hud = new HUD({
    onClear: () => {
      if (penNib) {
        penNib.trail = [];
      }
    },
    onReset: () => {
      world.reset();
      gameState.setMode(GameMode.PLAYING);
      hud.setSpeed(0);
      hud.setInk(100);
      hud.setStatus(gameState.mode);
    },
    onSpeedDown: () => {
      if (penNib) {
        penNib.adjustSpeedSetting(-0.15);
      }
    },
    onSpeedUp: () => {
      if (penNib) {
        penNib.adjustSpeedSetting(0.15);
      }
    },
  });

  hud.setStatus(gameState.mode);

  const engine = new Engine(
    canvas,
    (dt) => {
      if (gameState.is(GameMode.PLAYING)) {
        world.update(dt);
      }
      if (penNib) {
        hud.setSpeed(penNib.speed);
        hud.setInk(penNib.ink);
      }
    },
    (ctx, width, height) => {
      world.render(ctx, width, height);
    }
  );

  const input = new Input(canvas, engine);
  penNib = new PenNib(input, studio);
  const tachometer = new Tachometer(penNib);
  world.addEntity(penNib);
  world.addEntity(tachometer);

  engine.start();
}

init();
