import { art, asset } from './assets.js';
const byId = id => document.getElementById(id);
const overlay = byId('overlay');
const primary = byId('primary');
const pause = byId('pause');
const mute = byId('mute');
const boss = byId('boss');
let game;
let active;
let muted = false;

function panel(label, title, copy, action, handler) {
  overlay.hidden = false;
  byId('eyebrow').textContent = label;
  byId('title').innerHTML = title;
  byId('description').textContent = copy;
  primary.textContent = action;
  primary.disabled = false;
  primary.onclick = handler;
  primary.focus({ preventScroll:true });
}

function toggleMute() {
  muted = !muted;
  game.sound.setMute(muted);
  mute.textContent = muted ? 'Sound off' : 'Sound on';
  mute.setAttribute('aria-pressed',String(muted));
}

export const ui = {
  connect(instance) {
    game = instance;
    mute.onclick = toggleMute;
    pause.onclick = () => active?.togglePause();
    window.addEventListener('keydown', event => {
      if (event.repeat) return;
      if (event.code === 'Escape') active?.togglePause();
      if (event.code === 'KeyM' || event.key.toLowerCase() === 'm') toggleMute();
    });
    window.addEventListener('blur', () => active?.pauseRun());
  },
  title(start) {
    panel('Deep space patrol','Galaxy<br><em>Defender</em>','Intercept five waves and take down the Dreadnought.','Launch mission',start);
  },
  fail() {
    panel('Connection error','Assets unavailable','Reload the page to try again.','Reload',() => location.reload());
  },
  play(scene) {
    active = scene;
    byId('hud').hidden = false;
    overlay.hidden = true;
    pause.disabled = false;
    pause.textContent = 'Pause';
    document.activeElement?.blur();
  },
  stats({ score, wave, hp, lives, shield, armed }) {
    byId('score').value = String(score).padStart(6,'0');
    byId('wave').value = `${wave} / 5`;
    byId('hp').value = hp;
    byId('health').value = hp;
    const icons = byId('lives');
    if (icons.children.length !== lives) {
      icons.replaceChildren(...Array.from({ length:lives }, () => {
        const icon = new Image();
        icon.src = asset(art.life,'png');
        icon.alt = 'Life';
        return icon;
      }));
    }
    byId('equipment').value = [shield && 'Shield', armed && 'Spread'].filter(Boolean).join(' + ') || 'Standard';
  },
  boss(hp,max) {
    boss.hidden = hp <= 0;
    const meter = boss.querySelector('progress');
    meter.max = max;
    meter.value = hp;
  },
  paused(resume) {
    pause.textContent = 'Resume';
    panel('Flight on hold','Paused','Press Esc or resume when ready.','Resume flight',resume);
  },
  end(won,score,retry) {
    active = null;
    pause.disabled = true;
    boss.hidden = true;
    panel(won ? 'Mission complete' : 'Signal lost', won ? 'Sector<br><em>secured</em>' : 'Game<br><em>over</em>',
      `Final score Â· ${score.toLocaleString()}`,won ? 'Fly again' : 'Retry mission',retry);
  }
};
