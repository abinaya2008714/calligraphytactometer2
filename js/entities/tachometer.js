export class Tachometer {
  constructor() {
    this.speed = 0;
  }

  update(_dt) {
    // Placeholder for stroke speed calculation
  }

  render(ctx, width, height) {
    ctx.save();

    // Game-space boundary (1100 x 620)
    ctx.strokeStyle = 'rgba(230, 228, 223, 0.14)';
    ctx.lineWidth = 1;
    ctx.strokeRect(0.5, 0.5, width - 1, height - 1);

    // Centered dial in game coordinates
    ctx.beginPath();
    ctx.arc(width / 2, height / 2, Math.min(width, height) * 0.25, 0, Math.PI * 2);
    ctx.stroke();

    ctx.restore();
  }

  reset() {
    this.speed = 0;
  }
}
