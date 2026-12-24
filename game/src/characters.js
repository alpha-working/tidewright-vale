// characters.js — Wren the tidewright, the keepers, the wind-skiff and the wisps.
// Everyone is drawn from the same little rig (cloak, head, hat, lantern) with their
// own colours, so the character reads at thumbnail size and in every screenshot.
export function drawPerson(ctx, x, y, opts) {
  const { cloak, hat, hatKind, facing = 1, walk = 0, scale = 1, lantern = false, t = 0 } = opts;
  const s = scale, bob = Math.abs(Math.sin(walk)) * 3.2, legSwing = Math.sin(walk) * 8;
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = 'rgba(30,45,30,0.30)';
  ctx.beginPath(); ctx.ellipse(0, 4, 17 * s, 6 * s, 0, 0, 7); ctx.fill();
  // Boots
  ctx.fillStyle = '#4a3626';
  ctx.fillRect(-9 * s + legSwing * s * 0.6, -8 * s, 7 * s, 9 * s);
  ctx.fillRect(3 * s - legSwing * s * 0.6, -8 * s, 7 * s, 9 * s);
  // Cloak body: tapered, with a lighter front panel and belt.
  ctx.fillStyle = cloak;
  ctx.beginPath();
  ctx.moveTo(-14 * s, -4 * s - bob); ctx.quadraticCurveTo(-15 * s, -34 * s - bob, -8 * s, -44 * s - bob);
  ctx.lineTo(8 * s, -44 * s - bob); ctx.quadraticCurveTo(15 * s, -34 * s - bob, 14 * s, -4 * s - bob);
  ctx.quadraticCurveTo(0, 2 * s - bob, -14 * s, -4 * s - bob); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  ctx.beginPath(); ctx.moveTo(-4 * s, -44 * s - bob); ctx.lineTo(4 * s, -44 * s - bob); ctx.lineTo(6 * s, -6 * s - bob); ctx.lineTo(-6 * s, -6 * s - bob); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#5a4028'; ctx.fillRect(-11 * s, -22 * s - bob, 22 * s, 5 * s);
  ctx.fillStyle = '#ffd166'; ctx.fillRect(-3 * s, -22 * s - bob, 6 * s, 5 * s);
  // Arms swing opposite the legs; lantern arm reaches forward.
  ctx.strokeStyle = cloak; ctx.lineWidth = 7 * s; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-10 * s, -40 * s - bob); ctx.lineTo(-16 * s - legSwing * s * 0.5, -20 * s - bob); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(10 * s, -40 * s - bob);
  ctx.lineTo(lantern ? 24 * s * facing : 16 * s + legSwing * s * 0.5, lantern ? -26 * s - bob : -20 * s - bob); ctx.stroke();
  // Head, hair, face.
  ctx.fillStyle = '#f2c49b'; ctx.beginPath(); ctx.arc(0, -54 * s - bob, 11 * s, 0, 7); ctx.fill();
  ctx.fillStyle = '#5a3a22';
  ctx.beginPath(); ctx.arc(0, -57 * s - bob, 11 * s, Math.PI * 0.95, Math.PI * 2.05); ctx.fill();
  ctx.fillStyle = '#333';
  ctx.beginPath(); ctx.arc(-4 * s + facing * 2, -53 * s - bob, 1.6 * s, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(4 * s + facing * 2, -53 * s - bob, 1.6 * s, 0, 7); ctx.fill();
  ctx.strokeStyle = '#a86a4a'; ctx.lineWidth = 1.6 * s;
  ctx.beginPath(); ctx.arc(facing * 2, -48 * s - bob, 3.4 * s, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  // Hats: each keeper's silhouette is their job.
  ctx.fillStyle = hat;
  if (hatKind === 'hood') {
    ctx.beginPath(); ctx.arc(0, -56 * s - bob, 14 * s, Math.PI * 0.85, Math.PI * 2.15); ctx.lineTo(13 * s, -42 * s - bob); ctx.lineTo(-13 * s, -42 * s - bob); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#f2c49b'; ctx.beginPath(); ctx.arc(0, -53 * s - bob, 9.5 * s, 0, 7); ctx.fill();
    ctx.fillStyle = '#333';
    ctx.beginPath(); ctx.arc(-3.5 * s + facing * 2, -52 * s - bob, 1.5 * s, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(3.5 * s + facing * 2, -52 * s - bob, 1.5 * s, 0, 7); ctx.fill();
  } else if (hatKind === 'top') {
    ctx.fillRect(-13 * s, -64 * s - bob, 26 * s, 4 * s); ctx.fillRect(-9 * s, -82 * s - bob, 18 * s, 19 * s);
    ctx.fillStyle = '#ffd166'; ctx.fillRect(-9 * s, -68 * s - bob, 18 * s, 4 * s);
  } else if (hatKind === 'scarf') {
    ctx.beginPath(); ctx.arc(0, -57 * s - bob, 12 * s, Math.PI, 0); ctx.fill();
    ctx.fillRect(-12 * s, -58 * s - bob, 24 * s, 5 * s);
    ctx.beginPath(); ctx.moveTo(10 * s, -54 * s - bob); ctx.quadraticCurveTo(20 * s + Math.sin(t * 3) * 3, -40 * s - bob, 15 * s, -30 * s - bob); ctx.lineTo(8 * s, -34 * s - bob); ctx.closePath(); ctx.fill();
  } else { // courier cap with a brass badge
    ctx.beginPath(); ctx.arc(0, -58 * s - bob, 12 * s, Math.PI, 0); ctx.fill();
    ctx.fillRect(facing > 0 ? 2 * s : -17 * s, -59 * s - bob, 15 * s, 4 * s);
    ctx.fillStyle = '#ffd166'; ctx.beginPath(); ctx.arc(0, -66 * s - bob, 3.4 * s, 0, 7); ctx.fill();
  }
  // Scarf tails for the hero.
  if (opts.scarf) {
    ctx.fillStyle = opts.scarf;
    ctx.beginPath();
    ctx.moveTo(-8 * s, -45 * s - bob);
    ctx.quadraticCurveTo(-24 * s - Math.sin(t * 4) * 4, -38 * s - bob, -27 * s, -24 * s - bob);
    ctx.quadraticCurveTo(-16 * s, -28 * s - bob, -7 * s, -34 * s - bob);
    ctx.closePath(); ctx.fill();
    ctx.fillRect(-9 * s, -47 * s - bob, 18 * s, 6 * s);
  }
  // The tidewright lantern: warm core, brass cage, halo.
  if (lantern) {
    const lx = 27 * s * facing, ly = -20 * s - bob + Math.sin(t * 2.4) * 1.6;
    const rg = ctx.createRadialGradient(lx, ly, 2, lx, ly, 52 * s);
    rg.addColorStop(0, 'rgba(255,225,150,0.85)'); rg.addColorStop(1, 'rgba(255,225,150,0)');
    ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(lx, ly, 52 * s, 0, 7); ctx.fill();
    ctx.fillStyle = '#ffe9a8'; ctx.fillRect(lx - 6 * s, ly - 8 * s, 12 * s, 15 * s);
    ctx.strokeStyle = '#7a5410'; ctx.lineWidth = 2 * s; ctx.strokeRect(lx - 6 * s, ly - 8 * s, 12 * s, 15 * s);
    ctx.beginPath(); ctx.moveTo(lx - 6 * s, ly - 8 * s); ctx.lineTo(lx, ly - 15 * s); ctx.lineTo(lx + 6 * s, ly - 8 * s); ctx.stroke();
  }
  ctx.restore();
}

// The wind-skiff: hull, striped sail, lantern mast, wake. Boarding it is the
// "cross the world by vehicle" half of the brief, drawn big enough to prove it.
export function drawSkiff(ctx, x, y, angle, t, occupied) {
  ctx.save(); ctx.translate(x, y);
  // Wake
  ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.arc(-Math.cos(angle) * (30 + i * 22), -Math.sin(angle) * (30 + i * 22) + 16, 16 + i * 12, 0.2, Math.PI - 0.2);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(20,50,60,0.35)';
  ctx.beginPath(); ctx.ellipse(4, 18, 58, 15, 0, 0, 7); ctx.fill();
  // Hull
  ctx.fillStyle = '#8a4a2e';
  ctx.beginPath();
  ctx.moveTo(-56, -2); ctx.quadraticCurveTo(-40, 20, 0, 22); ctx.quadraticCurveTo(44, 20, 60, -8);
  ctx.lineTo(48, -14); ctx.quadraticCurveTo(0, -4, -46, -12); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#a85f3a'; ctx.fillRect(-48, -14, 100, 7);
  ctx.fillStyle = '#6e3a22';
  for (let i = -3; i <= 3; i++) ctx.fillRect(i * 14 - 2, -6, 4, 20);
  // Mast + striped sail billowing with the wind
  ctx.fillStyle = '#5a4028'; ctx.fillRect(-3, -104, 6, 96);
  const billow = Math.sin(t * 2.2) * 7;
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = i % 2 ? '#f4ead2' : '#c94f4f';
    ctx.beginPath();
    ctx.moveTo(3, -102 + i * 21);
    ctx.quadraticCurveTo(38 + billow, -92 + i * 21, 44 + billow * 0.6, -81 + i * 21);
    ctx.lineTo(3, -81 + i * 21); ctx.closePath(); ctx.fill();
  }
  ctx.strokeStyle = 'rgba(90,64,40,0.7)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, -104); ctx.lineTo(52, -10); ctx.moveTo(0, -104); ctx.lineTo(-50, -12); ctx.stroke();
  // Pennant + stern lantern
  ctx.fillStyle = '#ffd166';
  ctx.beginPath(); ctx.moveTo(3, -104); ctx.lineTo(26 + Math.sin(t * 6) * 3, -98); ctx.lineTo(3, -92); ctx.closePath(); ctx.fill();
  const rg = ctx.createRadialGradient(-50, -26, 2, -50, -26, 40);
  rg.addColorStop(0, 'rgba(255,225,150,0.9)'); rg.addColorStop(1, 'rgba(255,225,150,0)');
  ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(-50, -26, 40, 0, 7); ctx.fill();
  ctx.fillStyle = '#ffe9a8'; ctx.fillRect(-55, -34, 10, 13);
  ctx.strokeStyle = '#7a5410'; ctx.strokeRect(-55, -34, 10, 13);
  if (occupied) drawPerson(ctx, -18, -6, { cloak: '#2e6f8e', hat: '#e0a33e', hatKind: 'cap', scarf: '#e0a33e', facing: 1, scale: 0.92, t });
  ctx.restore();
}

export function drawWisp(ctx, w, cam, t) {
  const x = w.x - cam.x, y = w.y - cam.y + Math.sin(t * 2.6 + w.phase) * 7;
  if (x < -70 || x > 1350 || y < -90 || y > 570) return;
  const rg = ctx.createRadialGradient(x, y - 22, 2, x, y - 22, 42);
  rg.addColorStop(0, 'rgba(170,240,220,0.85)'); rg.addColorStop(0.5, 'rgba(90,200,180,0.35)'); rg.addColorStop(1, 'rgba(90,200,180,0)');
  ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(x, y - 22, 42, 0, 7); ctx.fill();
  ctx.fillStyle = '#d8fff2';
  ctx.beginPath();
  ctx.moveTo(x - 13, y - 6);
  ctx.quadraticCurveTo(x - 16, y - 34, x, y - 40);
  ctx.quadraticCurveTo(x + 16, y - 34, x + 13, y - 6);
  ctx.quadraticCurveTo(x + 7, y - 14, x + 3, y - 5);
  ctx.quadraticCurveTo(x - 2, y - 14, x - 7, y - 5);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#173d33';
  ctx.beginPath(); ctx.arc(x - 5, y - 26, 2.6, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 5, y - 26, 2.6, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.ellipse(x, y - 17, 3, 4.4, 0, 0, 7); ctx.fill();
}

export function drawShard(ctx, s, cam, t) {
  const x = s.x - cam.x, y = s.y - cam.y + Math.sin(t * 2.8 + s.id) * 5;
  if (x < -50 || x > 1330 || y < -70 || y > 550) return;
  const rg = ctx.createRadialGradient(x, y - 16, 2, x, y - 16, 40);
  rg.addColorStop(0, 'rgba(160,235,255,0.9)'); rg.addColorStop(1, 'rgba(160,235,255,0)');
  ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(x, y - 16, 40, 0, 7); ctx.fill();
  ctx.fillStyle = '#bfefff';
  ctx.beginPath(); ctx.moveTo(x, y - 36); ctx.lineTo(x + 11, y - 14); ctx.lineTo(x, y + 2); ctx.lineTo(x - 11, y - 14); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#5ab8d8';
  ctx.beginPath(); ctx.moveTo(x, y - 36); ctx.lineTo(x + 11, y - 14); ctx.lineTo(x, y - 10); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.6; ctx.stroke();
}
