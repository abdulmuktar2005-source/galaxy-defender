import Phaser from 'phaser';
export function makeSpace(scene) {
  const layer = scene.add.graphics().setDepth(-3);
  const stars = Array.from({ length:106 }, (_, i) => ({
    x:Phaser.Math.Between(0,999), y:Phaser.Math.Between(0,599), band:i % 3
  }));
  scene.add.ellipse(707, 290, 960, 640, 0x22365f, .22).setDepth(-4);
  scene.add.ellipse(707, 290, 690, 460, 0x434984, .14).setDepth(-4);
  return delta => {
    layer.clear();
    for (const star of stars) {
      star.y = (star.y + (18 + star.band * 31) * delta / 1000) % 600;
      layer.fillStyle(0xb4dfff, .27 + star.band * .2).fillRect(star.x, star.y, 1 + star.band * .6, 1.6 + star.band * 1.7);
    }
  };
}
export function burst(scene, x, y, color, large = false) {
  scene.sparks.setParticleTint(color).explode(large ? 34 : 10, x, y);
  const size = large ? 76 : 31;
  const flash = scene.add.image(x,y,'blast').setTint(color).setBlendMode('ADD').setDepth(4).setDisplaySize(size,size);
  scene.tweens.add({ targets:flash, scaleX:flash.scaleX * 2.4, scaleY:flash.scaleY * 2.4,
    alpha:0, duration:290, ease:'Cubic.Out', onComplete:() => flash.destroy() });
}
