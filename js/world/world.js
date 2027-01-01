export class World {
  constructor(background = null) {
    this.background = background;
    this.entities = [];
  }

  addEntity(entity) {
    this.entities.push(entity);
  }

  update(dt) {
    for (const entity of this.entities) {
      if (typeof entity.update === 'function') {
        entity.update(dt);
      }
    }
  }

  render(ctx, width, height) {
    ctx.clearRect(0, 0, width, height);
    if (this.background && typeof this.background.render === 'function') {
      this.background.render(ctx, width, height);
    }
    for (const entity of this.entities) {
      if (typeof entity.render === 'function') {
        entity.render(ctx, width, height);
      }
    }
  }

  reset() {
    for (const entity of this.entities) {
      if (typeof entity.reset === 'function') {
        entity.reset();
      }
    }
  }
}
