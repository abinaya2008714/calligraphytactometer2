import { Engine } from './engine/engine.js';
import { World } from './world/world.js';
import { Tachometer } from './entities/tachometer.js';
import { HUD } from './ui/hud.js';

function init() {
  const canvas = document.getElementById('main-canvas');
  if (!canvas) {
    throw new Error('Main canvas element not found.');
  }

  const world = new World();
  const tachometer = new Tachometer();
  world.addEntity(tachometer);

  const hud = new HUD({
    onClear: () => {
      hud.setStatus('Cleared');
    },
    onReset: () => {
      world.reset();
      hud.setSpeed(0);
      hud.setStatus('Ready');
    },
  });

  const engine = new Engine(
    canvas,
    (dt) => {
      world.update(dt);
      hud.setSpeed(tachometer.speed);
    },
    (ctx, width, height) => {
      world.render(ctx, width, height);
    }
  );

  engine.start();
}

init();
