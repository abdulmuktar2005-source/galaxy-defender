import Phaser from 'phaser';
import { art, audio, asset } from '../systems/assets.js';
import { makeSpace } from '../systems/space.js';
import { ui } from '../systems/ui.js';

export class Title extends Phaser.Scene {
  constructor() { super('title'); }
  preload() {
    this.load.on('loaderror', file => {
      this.registry.set('loadFailed', true);
      console.error('Unable to load', file.key, file.src);
    });
    for (const [key,name] of Object.entries(art)) this.load.image(key,asset(name,'png'));
    for (const [key,name] of Object.entries(audio)) this.load.audio(key,asset(name,'ogg'));
  }
  create() {
    this.scrollSpace = makeSpace(this);
    this.add.circle(747,300,155,0x57cafa,.08).setStrokeStyle(2,0x74d8f8,.3);
    this.add.circle(747,300,181).setStrokeStyle(1,0x74d8f8,.18);
    const ship = this.add.image(747,300,'player').setScale(2.5).setAngle(26);
    this.tweens.add({ targets:ship, y:268, angle:19, yoyo:true, repeat:-1, duration:2200, ease:'Sine.InOut' });
    if (this.registry.get('loadFailed')) return ui.fail();
    ui.title(() => {
      if (this.sound.locked) this.sound.unlock();
      this.scene.start('play');
    });
  }
  update(_time,delta) { this.scrollSpace(delta); }
}
