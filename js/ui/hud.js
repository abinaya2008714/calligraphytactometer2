export class HUD {
  constructor({ onClear, onReset }) {
    this.speedEl = document.getElementById('readout-speed');
    this.inkEl = document.getElementById('readout-ink');
    this.statusEl = document.getElementById('readout-status');
    this.clearBtn = document.getElementById('btn-clear');
    this.resetBtn = document.getElementById('btn-reset');

    if (this.clearBtn && onClear) {
      this.clearBtn.addEventListener('click', onClear);
    }
    if (this.resetBtn && onReset) {
      this.resetBtn.addEventListener('click', onReset);
    }
  }

  setSpeed(speed) {
    if (this.speedEl) {
      this.speedEl.textContent = Math.round(speed).toString();
    }
  }

  setInk(ink) {
    if (this.inkEl) {
      this.inkEl.textContent = Math.round(ink).toString();
    }
  }

  setStatus(status) {
    if (this.statusEl) {
      this.statusEl.textContent = status;
    }
  }
}
