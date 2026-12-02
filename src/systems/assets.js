export const art = {
  player:'playerShip1_blue', basic:'enemyBlack1', fast:'enemyRed2', shooter:'enemyBlue3',
  heavy:'enemyBlack4', boss:'enemyRed5', bolt:'laserBlue01', hostile:'laserRed01',
  asteroid:'meteorBrown_big1', shield:'powerupBlue_shield', repair:'powerupGreen_bolt',
  weapon:'powerupRed_bolt', spark:'star1', blast:'laserRed08', flame:'fire03', life:'playerLife1_blue'
};
export const audio = {
  fire:'laserSmall_000', boom:'explosionCrunch_000', damage:'impactMetal_000', pickup:'forceField_002',
  arrival:'spaceEngineLarge_001', victory:'forceField_004', loss:'lowFrequency_explosion_001'
};
export const asset = (name, ext) => `${import.meta.env.BASE_URL}assets/${name}.${ext}`;
