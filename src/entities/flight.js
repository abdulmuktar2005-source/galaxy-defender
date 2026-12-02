export function steer(keys, ship, delta) {
  const x = Number(keys.D.isDown || keys.RIGHT.isDown) - Number(keys.A.isDown || keys.LEFT.isDown);
  const y = Number(keys.S.isDown || keys.DOWN.isDown) - Number(keys.W.isDown || keys.UP.isDown);
  const length = Math.hypot(x, y) || 1;
  const blend = 1 - Math.exp(-delta / 43);
  const velocity = ship.body.velocity;
  ship.setVelocity(velocity.x + (x * 370 / length - velocity.x) * blend,
    velocity.y + (y * 370 / length - velocity.y) * blend);
  ship.setAngle(velocity.x / 36);
}
export function steerEnemy(ship, elapsed, target, shoot) {
  const age = (elapsed - ship.spawned) / 1000;
  switch (ship.kind) {
    case 'fast':
      ship.setVelocityX(ship.x < 42 ? 138 : ship.x > 958 ? -138 : Math.cos(age * 2.2 + ship.phase) * 150);
      break;
    case 'asteroid':
      ship.setAngle(age * 61);
      break;
    case 'shooter':
      ship.setVelocityX(Math.sin(age * 2 + ship.phase) * 60);
      if (elapsed >= ship.nextShot && ship.y > 75 && ship.y < 420) {
        ship.nextShot = elapsed + 1250;
        shoot(ship, Math.atan2(Math.max(75, target.y - ship.y), target.x - ship.x));
      }
      break;
    case 'boss':
      ship.setVelocityY(ship.y < 163 ? 69 : 0);
      ship.setVelocityX(ship.y < 125 ? 0 : (500 + Math.sin(age * .85) * 284 - ship.x) * 2);
      if (elapsed >= ship.nextShot) {
        ship.nextShot = elapsed + (ship.hp < 60 ? 760 : 1080);
        const aimed = Math.atan2(Math.max(90, target.y - ship.y), target.x - ship.x);
        if (ship.volley++ % 2 === 0) {
          for (const offset of [-.60, -.30, 0, .30, .60]) shoot(ship, Math.PI / 2 + offset);
        } else {
          for (const offset of [-.12, 0, .12]) shoot(ship, aimed + offset, 315);
        }
      }
      break;
  }
}
