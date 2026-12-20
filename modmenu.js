// SphericalSH Mod Menu Runtime for Spherical Monke (lives until page refresh)
const manifest = JSON.parse(fs.readFileSync('mods.json'));
console.log('[SphericalSH] Initializing ' + manifest.name + ' v' + manifest.version + '...');

// Clean up any previous SphericalSH instance if re-run
const prevRoot = document.getElementById('sphericalsh-root');
if (prevRoot) prevRoot.remove();
if (window.__SPHERICALSH_TICK__) {
  window.clearInterval(window.__SPHERICALSH_TICK__);
  window.__SPHERICALSH_TICK__ = null;
}

const state = {
  open: false,
  speedBoost: false,
  superSpeed: false,
  noGravity: false,
  moonGravity: false,
  reverseGravity: false,
  superJump: false,
  flyMode: false,
  noClip: false,
  rainbowColor: false,
  sparkleAura: false,
  hideArms: false,
  trippyFilter: false,
  hue: 0,
};

function hslToHex(h, s, l) {
  s /= 100;
  l /= 100;
  const k = (n) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  const hex = (x) => Math.round(255 * x).toString(16).padStart(2, '0');
  return ('#' + hex(f(0)) + hex(f(8)) + hex(f(4))).toUpperCase();
}

function applyPhysicsMods() {
  const speed = state.superSpeed ? 3.8 : state.speedBoost ? 2.2 : 1;
  const grav = state.noGravity ? 0 : state.reverseGravity ? -0.35 : state.moonGravity ? 0.28 : 1;
  const jump = state.superJump ? 1.9 : 1;
  game.setSpeedMultiplier(speed);
  game.setGravityScale(grav);
  game.setJumpMultiplier(jump);
  game.setFlyMode(state.flyMode);
  game.setNoClip(state.noClip);
  game.setShowArms(!state.hideArms);
  game.setFilter(state.trippyFilter ? 'saturate(1.9) contrast(1.18) hue-rotate(25deg)' : '');
}

window.__SPHERICALSH_TICK__ = window.setInterval(() => {
  state.hue = (state.hue + 6) % 360;
  if (state.rainbowColor) {
    game.setColor(hslToHex(state.hue, 92, 56));
  }
  if (state.sparkleAura) {
    game.spawnParticles(3, hslToHex((state.hue + 120) % 360, 95, 62));
  }
}, 55);

const root = document.createElement('div');
root.id = 'sphericalsh-root';
document.body.appendChild(root);

// Chunky octagonal SSH button positioned directly ABOVE the bottom-right TTS button
const btn = document.createElement('button');
btn.type = 'button';
btn.title = 'Open SphericalSH Mod Menu';
btn.setAttribute('aria-label', 'Open SphericalSH Mod Menu');
btn.style.cssText = [
  'position:fixed',
  'bottom:92px',
  'right:16px',
  'z-index:45',
  'width:64px',
  'height:64px',
  'display:flex',
  'align-items:center',
  'justify-content:center',
  'background:transparent',
  'border:none',
  'padding:0',
  'cursor:pointer',
  'filter:drop-shadow(0 5px 0 #1D130E)',
  'transition:transform 0.1s ease',
].join(';');
btn.innerHTML =
  '<svg viewBox="0 0 64 64" style="position:absolute;inset:0;width:100%;height:100%" aria-hidden="true">' +
    '<polygon id="ssh-poly" points="20,4 44,4 60,20 60,44 44,60 20,60 4,44 4,20" fill="#F5EEDB" stroke="#1D130E" stroke-width="5.5" stroke-linejoin="round"/>' +
  '</svg>' +
  '<div style="position:relative;z-index:1;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#1D130E;font-family:monospace;font-weight:900;line-height:1">' +
    '<span style="font-size:15px;letter-spacing:0.04em">&gt;_</span>' +
    '<span style="font-size:10px;margin-top:2px;letter-spacing:0.08em">SSH</span>' +
  '</div>';

// Floating SphericalSH Mod Menu Drawer
const panel = document.createElement('div');
panel.style.cssText = [
  'position:fixed',
  'bottom:168px',
  'right:16px',
  'z-index:46',
  'width:310px',
  'max-height:70vh',
  'display:none',
  'flex-direction:column',
  'background:#0C0C0C',
  'color:#E5E5E5',
  'border:3px solid #1D130E',
  'border-radius:16px',
  'box-shadow:0 12px 32px rgba(0,0,0,0.65)',
  'font-family:monospace',
  'overflow:hidden',
].join(';');

const header = document.createElement('div');
header.style.cssText = 'display:flex;align-items:center;justify-content:space-between;padding:10px 14px;background:#18181B;border-bottom:2px solid #27272A';
header.innerHTML =
  '<div><div style="font-weight:900;font-size:14px;color:#4ADE80">SPHERICALSH v' + manifest.version + '</div>' +
  '<div style="font-size:10px;color:#A1A1AA">Resets automatically on refresh</div></div>';
const closeBtn = document.createElement('button');
closeBtn.type = 'button';
closeBtn.textContent = 'X';
closeBtn.style.cssText = 'background:#27272A;color:#fff;border:1px solid #3F3F46;border-radius:6px;padding:3px 8px;cursor:pointer;font-weight:bold';
closeBtn.onclick = () => togglePanel(false);
header.appendChild(closeBtn);
panel.appendChild(header);

const list = document.createElement('div');
list.style.cssText = 'overflow-y:auto;padding:10px;display:flex;flex-direction:column;gap:6px';

const modButtons = {};

function refreshModButtons() {
  for (const mod of manifest.mods) {
    const b = modButtons[mod.id];
    if (!b) continue;
    const on = Boolean(state[mod.id]);
    b.style.background = on ? '#14532D' : '#18181B';
    b.style.borderColor = on ? '#4ADE80' : '#27272A';
    const pill = b.querySelector('.ssh-pill');
    if (pill) {
      pill.textContent = on ? 'ON' : 'OFF';
      pill.style.background = on ? '#4ADE80' : '#27272A';
      pill.style.color = on ? '#052E16' : '#A1A1AA';
    }
  }
}

for (const mod of manifest.mods) {
  const item = document.createElement('button');
  item.type = 'button';
  item.style.cssText = 'display:flex;align-items:center;justify-content:space-between;width:100%;padding:8px 10px;border-radius:10px;border:1.5px solid #27272A;background:#18181B;color:#F4F4F5;cursor:pointer;text-align:left;font-family:monospace';
  item.innerHTML =
    '<div><div style="font-size:12px;font-weight:800">' + mod.label + '</div>' +
    '<div style="font-size:10px;color:#A1A1AA">' + mod.desc + '</div></div>' +
    '<span class="ssh-pill" style="font-size:10px;font-weight:900;padding:2px 7px;border-radius:999px;background:#27272A;color:#A1A1AA">OFF</span>';
  item.onclick = (e) => {
    e.stopPropagation();
    state[mod.id] = !state[mod.id];
    // Mutually exclusive gravity & speed tiers
    if (mod.id === 'speedBoost' && state.speedBoost) state.superSpeed = false;
    if (mod.id === 'superSpeed' && state.superSpeed) state.speedBoost = false;
    if (mod.id === 'noGravity' && state.noGravity) { state.moonGravity = false; state.reverseGravity = false; }
    if (mod.id === 'moonGravity' && state.moonGravity) { state.noGravity = false; state.reverseGravity = false; }
    if (mod.id === 'reverseGravity' && state.reverseGravity) { state.noGravity = false; state.moonGravity = false; }
    applyPhysicsMods();
    refreshModButtons();
  };
  modButtons[mod.id] = item;
  list.appendChild(item);
}

// Instant Rocket Launch action
const rocketBtn = document.createElement('button');
rocketBtn.type = 'button';
rocketBtn.textContent = 'ROCKET LAUNCH (+UP)';
rocketBtn.style.cssText = 'margin-top:4px;padding:8px 10px;border-radius:10px;border:1.5px solid #F59E0B;background:#451A03;color:#FDE68A;cursor:pointer;font-family:monospace;font-weight:900;font-size:12px';
rocketBtn.onclick = (e) => {
  e.stopPropagation();
  game.setVelocity(0, -1450);
  game.spawnParticles(32, '#F59E0B');
  game.setShake(10);
};
list.appendChild(rocketBtn);

// Quick Map Teleport grid
const tpLabel = document.createElement('div');
tpLabel.textContent = 'MAP TELEPORT';
tpLabel.style.cssText = 'margin-top:8px;font-size:10px;font-weight:900;color:#4ADE80;letter-spacing:0.08em';
list.appendChild(tpLabel);

const tpGrid = document.createElement('div');
tpGrid.style.cssText = 'display:grid;grid-template-columns:repeat(3,1fr);gap:5px';
for (const mapName of manifest.maps) {
  const mBtn = document.createElement('button');
  mBtn.type = 'button';
  mBtn.textContent = mapName.toUpperCase();
  mBtn.style.cssText = 'padding:5px 4px;border-radius:7px;border:1px solid #3F3F46;background:#18181B;color:#E4E4E7;cursor:pointer;font-family:monospace;font-size:10px;font-weight:700';
  mBtn.onclick = (e) => {
    e.stopPropagation();
    game.setMap(mapName);
  };
  tpGrid.appendChild(mBtn);
}
list.appendChild(tpGrid);

// Reset All Mods button
const resetBtn = document.createElement('button');
resetBtn.type = 'button';
resetBtn.textContent = 'RESET ALL MODS';
resetBtn.style.cssText = 'margin-top:6px;padding:7px 10px;border-radius:10px;border:1.5px solid #EF4444;background:#450A0A;color:#FCA5A5;cursor:pointer;font-family:monospace;font-weight:900;font-size:11px';
resetBtn.onclick = (e) => {
  e.stopPropagation();
  for (const mod of manifest.mods) state[mod.id] = false;
  applyPhysicsMods();
  refreshModButtons();
};
list.appendChild(resetBtn);

panel.appendChild(list);

function togglePanel(force) {
  state.open = typeof force === 'boolean' ? force : !state.open;
  panel.style.display = state.open ? 'flex' : 'none';
  const poly = btn.querySelector('#ssh-poly');
  if (poly) poly.setAttribute('fill', state.open ? '#4ADE80' : '#F5EEDB');
}

btn.addEventListener('pointerdown', (e) => e.stopPropagation());
panel.addEventListener('pointerdown', (e) => e.stopPropagation());
btn.onclick = (e) => {
  e.stopPropagation();
  togglePanel();
};

root.appendChild(panel);
root.appendChild(btn);

console.log('[SphericalSH] SSH button injected above TTS. Entering game...');
game.enterGame();
