import Phaser from 'phaser';
import { steer, steerEnemy } from '../entities/flight.js';
import { waves, enemies } from '../systems/waves.js';
import { makeSpace, burst } from '../systems/space.js';
import { ui } from '../systems/ui.js';

const colors = { shield: 0x65eaff, repair: 0x7dffbf, weapon: 0xff828e };
const dropOrder = ['shield', 'repair', 'weapon'];

export class Play extends Phaser.Scene {
  constructor() { super('play'); }
  create() {
    this.run = { score: 0, wave: 0, hp: 100, lives: 3, shield: false, armed: false };
    this.elapsed = this.lastShot = this.safeUntil = this.weaponUntil = this.kills = 0;
    this.endAt = 0;
    this.paused = false;
    this.finished = false;
    this.scrollSpace = makeSpace(this);
    this.keys = this.input.keyboard.addKeys('W,A,S,D,UP,LEFT,DOWN,RIGHT,SPACE');
    this.ship = this.physics.add.sprite(500, 510, 'player').setScale(.55).setDepth(2)
      .setCollideWorldBounds(true);
    this.ship.body.setSize(73, 53, true);
    this.flame = this.add.image(500, 529, 'flame').setScale(.6).setBlendMode('ADD');
    this.shieldRing = this.add.circle(500, 510, 36, 0x58eafa, .12)
      .setStrokeStyle(2, 0x8cf7ff, .8).setDepth(3).setVisible(false);
    this.sparks = this.add.particles(0, 0, 'spark', {
      emitting: false, speed: { min: 35, max: 215 }, angle: { min: 0, max: 360 },
      scale: { start: .75, end: 0 }, alpha: { start: .9, end: 0 }, lifespan: 480, blendMode: 'ADD'
    }).setDepth(5);
    this.fleet = this.physics.add.group();
    this.pickups = this.physics.add.group();
    this.bolts = this.physics.add.group({ maxSize: 58 });
    this.hostile = this.physics.add.group({ maxSize: 90 });
    this.physics.add.overlap(this.bolts, this.fleet, (bolt, enemy) => this.hit(bolt, enemy));
    this.physics.add.overlap(this.ship, this.hostile, (_ship, bolt) => {
      bolt.disableBody(true, true);
      this.damage(19);
    });
    this.physics.add.overlap(this.ship, this.fleet, (_ship, enemy) => {
      const boss = enemy.kind === 'boss';
      this.damage(boss ? 48 : 34);
      if (!boss && enemy.active) this.destroyEnemy(enemy, false);
    });
    this.physics.add.overlap(this.ship, this.pickups, (_ship, pickup) => this.collect(pickup));
    ui.boss(0, 100);
    ui.play(this);
    this.advance();
  }
  soundEffect(key, volume, rate = 1) {
    this.sound.play(key, { volume, rate });
  }
  advance() {
    this.run.wave++;
    const wave = waves[this.run.wave - 1];
    this.spawnIndex = 0;
    this.nextSpawn = this.elapsed + 1750;
    this.hostile.children.each(bolt => { if (bolt.active) bolt.disableBody(true, true); });
    ui.stats(this.run);
    const label = this.add.text(500, 285, `WAVE ${this.run.wave} / 5\n${wave.title.toUpperCase()}`, {
      align: 'center', fontFamily: 'system-ui', fontSize: '28px', fontStyle: 'bold',
      color: '#b9f8ff', stroke: '#081021', strokeThickness: 6, lineSpacing: 9
    }).setOrigin(.5).setDepth(8);
    this.tweens.add({ targets: label, alpha: 0, delay: 1040, duration: 550, onComplete: () => label.destroy() });
    if (this.run.wave === 5) this.soundEffect('arrival', .46);
  }
  spawn(kind) {
    const data = enemies[kind];
    const x = kind === 'boss' ? 500 : Phaser.Math.Between(85, 915);
    const enemy = this.fleet.create(x, -90, kind);
    enemy.setScale(data.width / enemy.width).setDepth(1);
    enemy.body.setSize(enemy.width * .79, enemy.height * .73, true);
    enemy.setVelocityY(data.speed);
    enemy.kind = kind;
    enemy.hp = data.hp;
    enemy.spawned = this.elapsed;
    enemy.phase = Math.random() * Math.PI * 2;
    enemy.nextShot = this.elapsed + (kind === 'boss' ? 3900 : 2350);
    enemy.volley = 0;
    if (kind === 'boss') ui.boss(enemy.hp, data.hp);
  }
  projectile(group, key, x, y, vx, vy) {
    const bolt = group.get(x, y, key);
    if (!bolt) return;
    bolt.enableBody(true, x, y, true, true).setScale(.62).setDepth(2)
      .setAngle(Phaser.Math.RadToDeg(Math.atan2(vy, vx)) + (key === 'bolt' ? 90 : -90))
      .setBlendMode('ADD').setVelocity(vx, vy);
    bolt.body.setSize(Math.min(bolt.width, 19), Math.min(bolt.height, 43), true);
  }
  fire() {
    const {x, y} = this.ship;
    this.projectile(this.bolts, 'bolt', x, y - 25, 0, -680);
    if (this.run.armed) {
      this.projectile(this.bolts, 'bolt', x - 12, y - 16, -125, -640);
      this.projectile(this.bolts, 'bolt', x + 12, y - 16, 125, -640);
    }
    this.lastShot = this.elapsed + 145;
    this.soundEffect('fire', .12, Phaser.Math.FloatBetween(.96, 1.05));
  }
  fireEnemy(enemy, angle, speed = 235) {
    this.projectile(this.hostile, 'hostile', enemy.x, enemy.y + (enemy.kind === 'boss' ? 42 : 18),
      Math.cos(angle) * speed, Math.sin(angle) * speed);
  }
  hit(bolt, enemy) {
    bolt.disableBody(true, true);
    enemy.hp--;
    if (enemy.kind === 'boss') ui.boss(enemy.hp, enemies.boss.hp);
    if (enemy.hp <= 0) {
      this.destroyEnemy(enemy, true);
      return;
    }
    enemy.setTint(0xffc3cb);
    this.time.delayedCall(55, () => { if (enemy.active) enemy.clearTint(); });
  }
  destroyEnemy(enemy, scored) {
    const { x, y, kind } = enemy;
    const boss = kind === 'boss';
    enemy.destroy();
    burst(this, x, y, kind === 'asteroid' ? 0xffbd81 : 0xff799e, boss);
    this.soundEffect('boom', boss ? .58 : .24);
    if (!scored) return;
    this.run.score += enemies[kind].points;
    this.kills++;
    if (boss) {
      this.endAt = this.elapsed + 1700;
      this.hostile.clear(true, true);
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches) this.cameras.main.shake(320, .009);
      for (let i = 0; i < 6; i++) this.time.delayedCall(i * 160, () =>
        burst(this, x + Phaser.Math.Between(-74, 74), y + Phaser.Math.Between(-55, 55), 0xffdf9b, true));
      this.soundEffect('victory', .55);
    } else if (this.kills % 3 === 0) {
      const type = dropOrder[(this.kills / 3 - 1) % dropOrder.length];
      const pickup = this.pickups.create(Phaser.Math.Clamp(x, 28, 972), y, type)
        .setDepth(2).setVelocityY(98).setScale(.9);
      this.tweens.add({ targets: pickup, angle: 24, duration: 430, yoyo: true, repeat: -1 });
    }
    ui.stats(this.run);
  }
  collect(pickup) {
    const type = pickup.texture.key;
    burst(this, pickup.x, pickup.y, colors[type]);
    this.tweens.killTweensOf(pickup);
    pickup.destroy();
    if (type === 'shield') this.run.shield = true;
    if (type === 'repair') this.run.hp = Math.min(100, this.run.hp + 45);
    if (type === 'weapon') {
      this.run.armed = true;
      this.weaponUntil = this.elapsed + 13000;
    }
    ui.stats(this.run);
    this.soundEffect('pickup', .43);
  }
  damage(amount) {
    if (this.elapsed < this.safeUntil || this.finished || this.endAt) return;
    this.safeUntil = this.elapsed + 850;
    if (this.run.shield) {
      this.run.shield = false;
    } else {
      this.run.hp = Math.max(0, this.run.hp - amount);
      if (!this.run.hp) {
        this.run.lives--;
        if (this.run.lives) {
          this.run.hp = 100;
          this.safeUntil = this.elapsed + 1800;
          this.ship.body.reset(500, 510);
        }
      }
    }
    this.soundEffect('damage', .36);
    burst(this, this.ship.x, this.ship.y, 0x73e8ff);
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) this.cameras.main.shake(165, .004);
    ui.stats(this.run);
    if (!this.run.lives) this.finish(false);
  }
  pauseRun() {
    if (this.paused || this.finished) return;
    this.paused = true;
    this.sound.pauseAll();
    this.scene.pause();
    ui.paused(() => this.togglePause());
  }
  togglePause() {
    if (!this.paused) {
      this.pauseRun();
      return;
    }
    this.paused = false;
    this.input.keyboard.resetKeys();
    this.input.activePointer.reset();
    this.scene.resume();
    this.sound.resumeAll();
    ui.play(this);
  }
  finish(won) {
    this.finished = true;
    if (!won) {
      this.ship.setVisible(false);
      this.flame.setVisible(false);
      this.sound.stopAll();
      this.soundEffect('loss', .5);
    }
    this.physics.pause();
    ui.end(won, this.run.score, () => {
      this.sound.stopAll();
      this.scene.restart();
    });
  }
  update(_time, delta) {
    this.scrollSpace(delta);
    if (this.finished) return;
    this.elapsed += delta;
    if (this.endAt && this.elapsed >= this.endAt) {
      this.finish(true);
      return;
    }
    if (this.run.armed && this.elapsed > this.weaponUntil) {
      this.run.armed = false;
      ui.stats(this.run);
    }
    steer(this.keys, this.ship, delta);
    this.ship.alpha = this.elapsed < this.safeUntil ? .58 + .36 * Math.abs(Math.cos(this.elapsed / 56)) : 1;
    this.flame.setPosition(this.ship.x, this.ship.y + 27).setAlpha(.69 + Math.sin(this.elapsed / 54) * .24);
    this.shieldRing.setPosition(this.ship.x, this.ship.y).setVisible(this.run.shield);
    if (!this.endAt && this.elapsed >= this.lastShot &&
      (this.keys.SPACE.isDown || this.input.activePointer.leftButtonDown())) this.fire();

    const wave = waves[this.run.wave - 1];
    if (this.spawnIndex < wave.ships.length && this.elapsed >= this.nextSpawn) {
      this.spawn(wave.ships[this.spawnIndex++]);
      this.nextSpawn = this.elapsed + wave.cadence;
    }
    for (const enemy of this.fleet.getChildren().slice()) {
      if (enemy.y > 665) enemy.destroy();
      else steerEnemy(enemy, this.elapsed, this.ship, (actor, angle, speed) => this.fireEnemy(actor, angle, speed));
    }
    for (const bolt of [...this.bolts.getChildren(), ...this.hostile.getChildren()]) {
      if (bolt.active && (bolt.y < -55 || bolt.y > 655 || bolt.x < -55 || bolt.x > 1055)) {
        bolt.disableBody(true, true);
      }
    }
    for (const pickup of this.pickups.getChildren().slice()) {
      if (pickup.y > 640) {
        this.tweens.killTweensOf(pickup);
        pickup.destroy();
      }
    }
    if (this.run.wave < 5 && this.spawnIndex === wave.ships.length && this.fleet.getLength() === 0) this.advance();
  }
}