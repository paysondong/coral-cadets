import { Scene } from "phaser";
import { constant } from "./Constant";
import { Level } from "./Level";

import { levelMask } from "./reef/Shapes";

const matrix = levelMask(8);

export class Level8 extends Level {
  constructor(scene: Scene, moveCallback: () => void) {
    super(scene, moveCallback, constant.TEXTURE_KEY_LEVEL_8, matrix, 8);
    this.setGameAreaX(0.5);
    this.setGameAreaY(626);
    this.setGameAreaCellX(143);
  }
}
