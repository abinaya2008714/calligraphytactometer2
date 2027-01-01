import { Engine } from './engine/engine.js';
import { GameMode, GameState } from './engine/gameState.js';
import { ParchmentStudio } from './world/parchmentStudio.js';
import { World } from './world/world.js';
import { Tachometer } from './entities/tachometer.js';
import { HUD } from './ui/hud.js';

function init() {
  const canvas = document.getElementById('main-canvas');
  if (!canvas) {
    throw new Error('Main canvas element not found.');
  }

  const gameState = new GameState(GameMode.MENU);
  const studio = new ParchmentStudio();
  const world = new World(studio);
  const tachometer = new Tachometer();
  world.addEntity(tachometer);

  const hud = new HUD({
    onClear: () => {
      hud.setStatus(gameState.mode);
    },
    onReset: () => {
      world.reset();
      gameState.setMode(GameMode.MENU);
      hud.setSpeed(0);
      hud.setStatus(gameState.mode);
    },
  });

  hud.setStatus(gameState.mode);

  const engine = new Engine(
    canvas,
    (dt) => {
      if (gameState.is(GameMode.PLAYING)) {
        world.update(dt);
      }
      hud.setSpeed(tachometer.speed);
    },
    (ctx, width, height) => {
      world.render(ctx, width, height);
    }
  );

  engine.start();
}

init();
