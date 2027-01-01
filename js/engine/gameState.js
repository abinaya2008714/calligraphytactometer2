export const GameMode = Object.freeze({
  MENU: 'MENU',
  INTRO: 'INTRO',
  PLAYING: 'PLAYING',
  PAUSED: 'PAUSED',
  WIN: 'WIN',
  LOSE: 'LOSE',
});

export class GameState {
  constructor(initialMode = GameMode.MENU) {
    this.mode = initialMode;
  }

  setMode(mode) {
    if (!Object.values(GameMode).includes(mode)) {
      throw new Error(`Invalid game mode: ${mode}`);
    }
    this.mode = mode;
  }

  is(mode) {
    return this.mode === mode;
  }
}
