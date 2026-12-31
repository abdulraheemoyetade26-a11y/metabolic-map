// The 3D views. Nothing here loads until the person asks for a 3D view.
{
  let live = null, lib = null, cache = {};
  const box3 = $('view'), stage = $('stage');
  const script = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.append(s); });
  const data = async f => cache[f] ||= await loadData(f);
  const PARTS = {
    beta: ['#b3114f', ['beta']], alpha: ['#f08fb0', ['alpha']], shaft: ['#e09a1f', ['gamma', 'delta', 'epsilon']], ring: ['#6b35ad', ['c']],
    arm: ['#8b93a8', ['OSCP', 'b', 'd', 'F6']], base: ['#0f8077', ['a', '6.8PL', 'A6L', 'f', 'g', 'e']]
  };
  const shape = s => ({ a: Array.from({ length: s[0].length / 4 }, (_, i) => s[0].slice(i * 4, i * 4 + 4)), b: Array.from({ length: s[1].length / 3 }, (_, i) => s[1].slice(i * 3, i * 3 + 3)) });
  window.view3D = async what => {
    if (live) live.stop(); const atp = what === 'atp', back = document.activeElement; stage.hidden = false;
    $('stage-t').textContent = atp ? 'ATP synthase' : DATA.mols[what].label;
    $('stage-f').innerHTML = atp
      ? `<p>Protons turn the violet ring and the yellow shaft. The shaft pushes on the three dark red parts. Each full turn makes 3 ATP.</p><div class="row"><button id="v-run" class="main">Pause</button><button id="v-core" class="quiet">Show only the rotor</button></div><p class="fine">Human structure, Protein Data Bank entry 8H9S. One ball is one amino acid. The rotation is slowed and simplified: in the real enzyme, the red parts also change shape.</p>`
      : `<p>Drag to turn it. Pinch to zoom.</p><p class="fine">Atoms: carbon is dark, oxygen red, hydrogen white, phosphorus orange, nitrogen blue, sulphur yellow. ${what === 'haem' ? 'Shape from the Protein Data Bank, ligand HEM.' : 'A computer calculated this shape from the ChEBI structure. It is one possible shape, because the bonds can turn.'}</p>`;
    box3.innerHTML = '<div id="wait">Loading the 3D view</div>'; $('stage-x').focus();
    const token = {}; live = { stop() { this.dead = 1; }, token };
    try {
      if (!window.THREE) await (lib ||= script('vendor/three.min.js')); const d = await data(atp ? 'data/3d/atp-synthase.json' : 'data/structures/solid.json'); if (live?.token !== token) return;
      live = start(atp ? machine(d) : molecule(shape(d[what])), atp);
    } catch (e) { console.error(e); lib = window.THREE ? lib : null; if (live?.token === token) box3.innerHTML = '<div id="wait">The 3D view could not open on this device. Check the connection, then try again.</div>'; }
    $('stage-x').onclick = () => { live?.stop(); live = null; stage.hidden = true; box3.innerHTML = ''; back?.focus?.(); dirty = true; };
  };
  stage.addEventListener('keydown', e => { if (e.key === 'Escape') $('stage-x').click(); });

  function balls(P, r, col, detail) {
    const geo = new THREE.SphereGeometry(r, detail, Math.round(detail * .7)), m = new THREE.InstancedMesh(geo, new THREE.MeshLambertMaterial({ color: col }), P.length), M = new THREE.Matrix4();
    P.forEach((p, i) => m.setMatrixAt(i, M.makeTranslation(...p))); m.frustumCulled = false; return m;
  }
  function molecule(m) {
    const G = new THREE.Group(), K = { C: ['#3d3148', .4], O: ['#d92b3a', .38], H: ['#ffffff', .24], P: ['#ef8a17', .5], N: ['#2b5fd0', .38], S: ['#e3b90b', .5], I: ['#8a2fb0', .55], Fe: ['#d9601a', .6], Co: ['#e0559b', .6], Mg: ['#2f9d57', .55], Se: ['#d98a00', .5] }, V = m.a.map(a => new THREE.Vector3(a[1], a[2], a[3])), c = new THREE.Vector3();
    V.forEach(v => c.add(v)); c.divideScalar(V.length); V.forEach(v => v.sub(c));
    for (const e in K) { const P = V.filter((_, i) => m.a[i][0] === e).map(v => v.toArray()); if (P.length) G.add(balls(P, K[e][1], K[e][0], 20)); }
    const mat = new THREE.MeshLambertMaterial({ color: '#a795b3' });
    for (const [i, j, o] of m.b) {
      const a = V[i], b = V[j], dir = b.clone().sub(a), side = new THREE.Vector3().crossVectors(dir, Math.abs(dir.z) < .9 * dir.length() ? new THREE.Vector3(0, 0, 1) : new THREE.Vector3(1, 0, 0)).normalize();
      for (const s of o === 2 ? [-.13, .13] : [0]) { const t = new THREE.Mesh(new THREE.CylinderGeometry(o === 2 ? .07 : .11, o === 2 ? .07 : .11, dir.length(), 10), mat); t.position.copy(a).add(b).multiplyScalar(.5).addScaledVector(side, s); t.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize()); G.add(t); }
    }
    return { G, R: Math.max(...V.map(v => v.length())) + .8, tick() {}, labels: [] };
  }
  function machine(S) {
    const G = new THREE.Group(), rotor = new THREE.Group(), fixed = new THREE.Group(), mid = 62, up = p => [p[0], p[1] - mid, p[2]];
    const pts = n => { const o = []; for (const s of S) if (n.includes(s.n)) for (let i = 0; i < s.p.length; i += 3) o.push(up(s.p.slice(i, i + 3))); return o; };
    for (const k in PARTS) (k === 'shaft' || k === 'ring' ? rotor : fixed).add(balls(pts(PARTS[k][1]), 3.1, PARTS[k][0], 7));
    const cen = P => P.reduce((a, p) => a.map((v, i) => v + p[i] / P.length), [0, 0, 0]);
    const slab = new THREE.Mesh(new THREE.CylinderGeometry(88, 88, 34, 48), new THREE.MeshLambertMaterial({ color: '#c77f9b', transparent: true, opacity: .22, depthWrite: false })); slab.position.y = -mid; G.add(slab);
    const a = cen(pts(['a'])), a0 = Math.atan2(-a[2], a[0]), N = 8, H = [];
    for (let i = 0; i < N; i++) { const h = new THREE.Mesh(new THREE.SphereGeometry(3.6, 12, 9), new THREE.MeshLambertMaterial({ color: '#ffd23e', emissive: '#7a5200' })); H.push(h); G.add(h); }
    G.add(rotor, fixed); let run = true, th = 0; const ease = x => x * x * (3 - 2 * x);
    const out = {
      G, R: 134, rotor, tick(dt) {
        if (run) th += dt / 6; // one full turn in 6 seconds
        const s = th * 3, ang = (Math.floor(s) + ease(s % 1)) / 3 * Math.PI * 2; rotor.rotation.y = ang;
        H.forEach((h, i) => { const q = (ang / (Math.PI * 2) + i / N) % 1, r = 27; let y = 0, w = a0 + .2 + q * 5.9; if (q < .12) y = -(1 - q / .12) * 46; else if (q > .88) y = (q - .88) / .12 * 46; h.position.set(r * Math.cos(w), y - mid, -r * Math.sin(w)); });
      },
      labels: [['Makes ATP', [0, 142 - mid, 0]], ['Shaft', cen(pts(['gamma'])), 1], ['Ring turns', [0, -mid - 20, 0]], ['Arm holds the top still', cen(pts(['b'])), 1], ['Membrane', [80, -mid, 0]]]
    };
    setTimeout(() => { $('v-run').onclick = () => { run = !run; $('v-run').textContent = run ? 'Pause' : 'Turn'; }; $('v-core').onclick = () => { fixed.visible = !fixed.visible; $('v-core').textContent = fixed.visible ? 'Show only the rotor' : 'Show all parts'; }; });
    if (!motion) { run = false; setTimeout(() => $('v-run').textContent = 'Turn'); }
    out.show = l => l[0] === 'Shaft' ? !fixed.visible : l[0] === 'Makes ATP' || l[0].startsWith('Arm') ? fixed.visible : true;
    return out;
  }
  function start(o, atp) {
    box3.innerHTML = ''; const r = new THREE.WebGLRenderer({ antialias: true, alpha: true }); let pr = Math.min(atp ? 1.6 : 2, devicePixelRatio), slow = 0; r.setPixelRatio(pr); box3.append(r.domElement);
    const scene = new THREE.Scene(), cam3 = new THREE.PerspectiveCamera(32, 1, .1, 5000), pivot = new THREE.Group(); pivot.add(o.G); scene.add(pivot);
    scene.add(new THREE.HemisphereLight('#ffffff', '#b98aa8', .85)); const sun = new THREE.DirectionalLight('#ffffff', .6); sun.position.set(-1, 1.4, 2); scene.add(sun);
    let z = 1, idle = 1, dead = false, last = 0; pivot.rotation.set(atp ? .12 : .35, .5, 0);
    const tags = o.labels.map(l => { const s = document.createElement('span'); s.textContent = l[0]; box3.append(s); return s; }), F = new Map(), el = r.domElement;
    el.onpointerdown = e => { el.setPointerCapture(e.pointerId); F.set(e.pointerId, [e.clientX, e.clientY]); idle = 0; };
    el.onpointermove = e => { const p = F.get(e.pointerId); if (!p) return; const n = [e.clientX, e.clientY], q = [...F].find(f => f[0] !== e.pointerId); if (q) z *= Math.hypot(p[0] - q[1][0], p[1] - q[1][1]) / (Math.hypot(n[0] - q[1][0], n[1] - q[1][1]) || 1); else { pivot.rotation.y += (n[0] - p[0]) * .01; pivot.rotation.x = Math.max(-1.5, Math.min(1.5, pivot.rotation.x + (n[1] - p[1]) * .01)); } z = Math.max(.35, Math.min(2, z)); F.set(e.pointerId, n); };
    el.onpointerup = el.onpointercancel = e => F.delete(e.pointerId); el.addEventListener('wheel', e => { e.preventDefault(); z = Math.max(.35, Math.min(2, z * Math.exp(e.deltaY * .001))); }, { passive: false });
    const v = new THREE.Vector3();
    function loop(t) {
      if (dead) return; const dt = Math.min(.05, (t - last) / 1000 || 0), w = box3.clientWidth, h = box3.clientHeight; if (t - last > 42 && last) slow++; last = t; if (slow > 25 && pr > 1) { pr = 1; r.setPixelRatio(1); el.dataset.s = ''; } // a slow phone gets fewer pixels
      if (el.dataset.s !== w + 'x' + h) { el.dataset.s = w + 'x' + h; r.setSize(w, h, false); cam3.aspect = w / h; cam3.updateProjectionMatrix(); }
      if (idle && motion && !atp) pivot.rotation.y += dt * .5; o.tick(dt);
      cam3.position.z = o.R * z / Math.sin(16 * Math.PI / 180) / Math.min(1, w / h * (atp ? 1.35 : 1)); r.render(scene, cam3);
      o.labels.forEach((l, i) => { const on = o.show ? o.show(l) : true; tags[i].hidden = !on; if (!on) return; v.set(...l[1]).applyMatrix4(o.G.matrixWorld).project(cam3); const tw = tags[i].offsetWidth; tags[i].style.transform = `translate(${Math.max(6, Math.min(w - tw - 6, (v.x + 1) / 2 * w - (l[2] === 1 && l[0][0] === 'A' ? tw * .85 : tw / 2)))}px,${Math.max(4, Math.min(h - 30, (1 - v.y) / 2 * h - 13))}px)`; });
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
    return { stop() { dead = true; scene.traverse(m => { m.geometry?.dispose(); m.material?.dispose(); }); r.dispose(); r.forceContextLoss(); } };
  }
}
