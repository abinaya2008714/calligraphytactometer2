import { GAME_WIDTH, GAME_HEIGHT } from '../engine/engine.js';

const BASE_SPEED = 240;
const SURGE_MULTIPLIER = 1.75;
const INK_DRAIN_RATE = 28;
const INK_RECOVER_RATE = 14;
const MAX_INK = 100;

export class PenNib {
  constructor(input) {
    this.input = input;
    this.reset();
  }

  reset() {
    this.x = GAME_WIDTH / 2;
    this.y = GAME_HEIGHT / 2;
    this.vx = 0;
    this.vy = 0;
    this.angle = -Math.PI / 4;
    this.ink = MAX_INK;
    this.speed = 0;
    this.idleTime = 0;
    this.trail = [];
    this._trailAccum = 0;
  }

  update(dt) {
    this.idleTime += dt;

    const move = this.input.getMoveVector();
    let dirX = 0;
    let dirY = 0;
    let hasInput = false;

    if (move.active) {
      dirX = move.x;
      dirY = move.y;
      hasInput = true;
    } else if (this.input.pointer.active) {
      const dx = this.input.pointer.x - this.x;
      const dy = this.input.pointer.y - this.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 6) {
        dirX = dx / dist;
        dirY = dy / dist;
        hasInput = true;
      }
    }

    const wantsSurge = this.input.isSurging() && hasInput && this.ink > 0;
    if (wantsSurge) {
      this.ink = Math.max(0, this.ink - INK_DRAIN_RATE * dt);
    } else {
      this.ink = Math.min(MAX_INK, this.ink + INK_RECOVER_RATE * dt);
    }

    const targetSpeed = hasInput
      ? BASE_SPEED * (wantsSurge ? SURGE_MULTIPLIER : 1)
      : 0;
    const targetVx = dirX * targetSpeed;
    const targetVy = dirY * targetSpeed;

    // Smooth acceleration & deceleration
    const accel = hasInput ? 12 : 9;
    const factor = 1 - Math.exp(-accel * dt);
    this.vx += (targetVx - this.vx) * factor;
    this.vy += (targetVy - this.vy) * factor;

    this.x += this.vx * dt;
    this.y += this.vy * dt;

    // Keep within parchment studio bounds
    this.x = Math.max(40, Math.min(GAME_WIDTH - 40, this.x));
    this.y = Math.max(50, Math.min(GAME_HEIGHT - 50, this.y));

    this.speed = Math.hypot(this.vx, this.vy);

    // Smooth rotation toward movement direction
    if (this.speed > 8) {
      const targetAngle = Math.atan2(this.vy, this.vx);
      let diff = targetAngle - this.angle;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      this.angle += diff * (1 - Math.exp(-14 * dt));
    }

    // Emit fading ink trail points
    this._trailAccum += this.speed * dt;
    if (this.speed > 12 && this._trailAccum >= 4) {
      this._trailAccum = 0;
      this.trail.push({
        x: this.x,
        y: this.y,
        life: 0.75,
        maxLife: 0.75,
        surging: wantsSurge,
      });
    }

    for (let i = this.trail.length - 1; i >= 0; i--) {
      this.trail[i].life -= dt;
      if (this.trail[i].life <= 0) {
        this.trail.splice(i, 1);
      }
    }
  }

  render(ctx) {
    this._renderTrail(ctx);
    this._renderNib(ctx);
  }

  _renderTrail(ctx) {
    if (this.trail.length < 2) return;

    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    for (let i = 1; i < this.trail.length; i++) {
      const p0 = this.trail[i - 1];
      const p1 = this.trail[i];
      const alpha = Math.max(0, p1.life / p1.maxLife) * 0.75;
      ctx.strokeStyle = p1.surging
        ? `rgba(148, 28, 22, ${alpha})`
        : `rgba(28, 22, 18, ${alpha})`;
      ctx.lineWidth = (p1.surging ? 5.5 : 3.5) * (p1.life / p1.maxLife);
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y);
      ctx.lineTo(p1.x, p1.y);
      ctx.stroke();
    }

    ctx.restore();
  }

  _renderNib(ctx) {
    const bobOffset =
      this.speed < 15 ? Math.sin(this.idleTime * 3.5) * 3 : 0;

    ctx.save();
    ctx.translate(this.x, this.y + bobOffset);
    ctx.rotate(this.angle);

    // Shadow
    ctx.fillStyle = 'rgba(25, 16, 8, 0.25)';
    ctx.beginPath();
    ctx.moveTo(22, 3);
    ctx.lineTo(-10, -10);
    ctx.lineTo(-18, 3);
    ctx.lineTo(-10, 14);
    ctx.closePath();
    ctx.fill();

    // Gold nib body
    const goldGrad = ctx.createLinearGradient(-16, -12, 20, 12);
    goldGrad.addColorStop(0, '#a87d24');
    goldGrad.addColorStop(0.45, '#f2d06b');
    goldGrad.addColorStop(1, '#c7972e');

    ctx.fillStyle = goldGrad;
    ctx.strokeStyle = '#5c4110';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(22, 0);
    ctx.lineTo(-8, -11);
    ctx.lineTo(-16, -6);
    ctx.lineTo(-16, 6);
    ctx.lineTo(-8, 11);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Nib slit & breather hole
    ctx.strokeStyle = '#2d1e08';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(2, 0);
    ctx.lineTo(21, 0);
    ctx.stroke();

    ctx.fillStyle = '#2d1e08';
    ctx.beginPath();
    ctx.arc(0, 0, 2.3, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
}
