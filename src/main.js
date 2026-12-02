import Phaser from 'phaser';
import './style.css';
import { Title } from './scenes/Title.js';
import { Play } from './scenes/Play.js';
import { ui } from './systems/ui.js';

const game = new Phaser.Game({
  type:Phaser.AUTO, parent:'game', width:1000, height:600, backgroundColor:'#081021',
  scale:{ mode:Phaser.Scale.FIT, autoCenter:Phaser.Scale.CENTER_BOTH },
  physics:{ default:'arcade', arcade:{ fps:60 } },
  scene:[Title,Play]
});
ui.connect(game);
