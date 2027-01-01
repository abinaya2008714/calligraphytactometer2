import { GAME_WIDTH, GAME_HEIGHT } from '../engine/engine.js';
import {
  resolveCircleRect,
  resolveCircleCircle,
  circleIntersectsCircle,
} from '../engine/collision.js';

const BASE_SPEED = 240;
const SURGE_MULTIPLIER = 1.75;
const INK_SPILL_SPEED_MULTIPLIER = 0.4;
const INK_SPILL_PRESSURE_BONUS = 14;
const INK_DRAIN_RATE = 28;
const INK_RECOVER_RATE = 14;
const MAX_INK = 100;

export const MIN_SPEED_SETTING = 0.25;
export const MAX_SPEED_SETTING = 2.5;
export const DEFAULT_SPEED_SETTING = 1.0;
const SPEED_HOLD_RATE = 0.85;
const SPEED_STEP = 0.15;
const OVERDRIVE_THRESHOLD = 1.2;
const OVERDRIVE_INK_DRAIN = 8;

export class PenNib {
  constructor(input, studio = null) {
    this.input = input;
    this.studio = studio;
    this.radius = 14;
    this.baseTargetPressure = 0;
    this.targetPressure = 0;
    this.inInkSpill = false;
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
    this.speedSetting = DEFAULT_SPEED_SETTING;
    this.idleTime = 0;
    this.trail = [];
    this._trailAccum = 0;
  }

  adjustSpeedSetting(delta) {
    this.speedSetting = Math.max(
      MIN_SPEED_SETTING,
      Math.min(MAX_SPEED_SETTING, this.speedSetting + delta)
    );
  }

  update(dt) {
    this.idleTime += dt;

    // Speed control via Q/R hold and mouse wheel
    const holdDir = this.input.getSpeedHoldDirection();
    if (holdDir !== 0) {
      this.adjustSpeedSetting(holdDir * SPEED_HOLD_RATE * dt);
    }
    const wheelSteps = this.input.consumeWheelSteps();
    if (wheelSteps !== 0) {
      this.adjustSpeedSetting(wheelSteps * SPEED_STEP);
    }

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
    const isOverdrive = this.speedSetting > OVERDRIVE_THRESHOLD;

    if (wantsSurge) {
      this.ink = Math.max(0, this.ink - INK_DRAIN_RATE * dt);
    }
    if (isOverdrive) {
      const overdriveDrain = (this.speedSetting - OVERDRIVE_THRESHOLD) * OVERDRIVE_INK_DRAIN;
      this.ink = Math.max(0, this.ink - overdriveDrain * dt);
      if (this.ink <= 0) {
        this.speedSetting = DEFAULT_SPEED_SETTING;
      }
    }
    if (!wantsSurge && !isOverdrive) {
      this.ink = Math.min(MAX_INK, this.ink + INK_RECOVER_RATE * dt);
    }

    // Check ink spills (do not block; slow to 40% and add 14 to target pressure)
    this.inInkSpill = false;
    if (this.studio && this.studio.inkSpills) {
      const nibCircle = { x: this.x, y: this.y, r: this.radius };
      for (const spill of this.studio.inkSpills) {
        if (circleIntersectsCircle(nibCircle, spill)) {
          this.inInkSpill = true;
          break;
        }
      }
    }

    this.targetPressure =
      this.baseTargetPressure + (this.inInkSpill ? INK_SPILL_PRESSURE_BONUS : 0);

    const spillFactor = this.inInkSpill ? INK_SPILL_SPEED_MULTIPLIER : 1;
    const targetSpeed = hasInput
      ? BASE_SPEED * this.speedSetting * (wantsSurge ? SURGE_MULTIPLIER : 1) * spillFactor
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

    this._resolveCollisions();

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

  _resolveCollisions() {
    const bounds = this.studio
      ? this.studio.bounds
      : { minX: 30, maxX: GAME_WIDTH - 30, minY: 39, maxY: GAME_HEIGHT - 39 };

    const nibCircle = { x: this.x, y: this.y, r: this.radius };

    for (let iter = 0; iter < 2; iter++) {
      if (this.studio) {
        for (const circle of this.studio.solidCircles) {
          resolveCircleCircle(nibCircle, circle);
        }
        for (const rect of this.studio.solidRects) {
          resolveCircleRect(nibCircle, rect);
        }
      }

      nibCircle.x = Math.max(
        bounds.minX + nibCircle.r,
        Math.min(bounds.maxX - nibCircle.r, nibCircle.x)
      );
      nibCircle.y = Math.max(
        bounds.minY + nibCircle.r,
        Math.min(bounds.maxY - nibCircle.r, nibCircle.y)
      );
    }

    this.x = nibCircle.x;
    this.y = nibCircle.y;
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
