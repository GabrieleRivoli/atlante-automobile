/* Oldsmobile Curved Dash 1901: schema 3D di principio del cambio epicicloidale (unità: mm, ruote con asse Z, vista di fianco). Posa: a = sequenza 0..1500.
   Da fonte: cambio epicicloidale a due marce avanti e retromarcia, con la prima e la retromarcia ottenute da treni epicicloidali (Wikipedia); freno a nastro nel cambio (Texas Transportation Museum).
   Stima: un solo treno con solare 20 denti, tre satelliti da 16 e corona interna da 52 (modulo 6), nastro sul tamburo della corona, frizione a dischi per la presa diretta.
   La disposizione reale dei treni e il treno della retromarcia non sono descritti dalle fonti rilette e non sono modellati.
   Sequenza: 0-300 folle (corona libera, portatreno fermo), 300-400 il nastro stringe la corona, 400-900 marcia bassa, 900-1000 la frizione blocca il treno, 1000-1500 presa diretta. */
export function build(T) {
  const M = 6, ZS = 20, ZP = 16, ZR = 52, W = 40, PI = Math.PI;
  const RS = M * ZS / 2, RP = M * ZP / 2, RR = M * ZR / 2, RC = RS + RP;
  const rod = (a, b, r) => T.rod({ a: a, b: b, r: r, seg: 8 });
  const gear = (z, w) => { const Rp = M * z / 2, l = [T.cylinder({ r: Rp - 4, l: w, axis: 'z', seg: Math.max(24, z * 2) })];
    for (let k = 0; k < z; k++) { const g = T.box({ w: 9, h: 8, d: w, at: [Rp, 0, 0] }); g.rotateZ(k * 2 * PI / z); l.push(g); } return T.merge(l); };
  const ring = () => { const l = [T.tube({ ro: RR + 22, ri: RR + 4, l: W, axis: 'z', seg: 72 })];
    for (let k = 0; k < ZR; k++) { const g = T.box({ w: 9, h: 8, d: W, at: [RR, 0, 0] }); g.rotateZ((k + 0.5) * 2 * PI / ZR); l.push(g); }
    l.push(T.tube({ ro: RR + 50, ri: RR + 22, l: 60, axis: 'z', at: [0, 0, -50], seg: 72 }));
    return T.merge(l); };
  const solare = T.merge([gear(ZS, W), T.cylinder({ r: 16, l: 420, axis: 'z', at: [0, 0, 150], seg: 14 })]);
  const sat = gear(ZP, W);
  const porta = T.merge([T.tube({ ro: RC + 30, ri: 30, l: 14, axis: 'z', at: [0, 0, -34], seg: 48 }),
    T.cylinder({ r: 34, l: 200, axis: 'z', at: [0, 0, -140], seg: 16 })]
    .concat([0, 1, 2].map(k => T.cylinder({ r: 8, l: 82, axis: 'z', at: [RC * Math.cos(k * 2 * PI / 3), RC * Math.sin(k * 2 * PI / 3), 0], seg: 10 }))));
  const pignone = T.merge([T.cylinder({ r: 58, l: 20, axis: 'z', at: [0, 0, -230], seg: 32 }), T.box({ w: 24, h: 24, d: 26, at: [48, 0, -230] })]);
  const corona = ring();
  const nastro = T.tube({ ro: RR + 62, ri: RR + 54, l: 50, axis: 'z', at: [0, 0, -50], seg: 72 });
  const frizione = T.merge([T.tube({ ro: 46, ri: 18, l: 12, axis: 'z', seg: 32 }), T.box({ w: 16, h: 16, d: 16, at: [36, 0, 0] })]);
  const segnoS = T.box({ w: 20, h: 20, d: 16, at: [0, 0, 330] });
  const sm = x => x * x * (3 - 2 * x), cl = (x, a, b) => Math.min(b, Math.max(a, x));
  const k = ZS / ZR, low = k / (1 + k);
  /* velocità relative alla velocità del solare (= 1): wr corona, wc portatreno */
  const speeds = s => {
    if (s < 900) { const wr = -k * (1 - sm(cl((s - 300) / 100, 0, 1))); return [(wr + k) / (1 + k), wr]; }
    const wc = low + (1 - low) * sm(cl((s - 900) / 100, 0, 1)); return [wc, wc - (1 - wc) * k];
  };
  const RATE = 0.045;
  const parts = [
    { id: 'sol', g: solare, accent: true, tint: 0.15 }, { id: 'ss', g: segnoS, accent: true, tint: 0.4 },
    { id: 'por', g: porta }, { id: 'pig', g: pignone, accent: true, tint: 0.2 },
    { id: 'cor', g: corona }, { id: 'nas', g: nastro, accent: true, tint: 0.3 },
    { id: 'fri', g: frizione, accent: true, tint: 0.1 }
  ];
  [0, 1, 2].forEach(i => parts.push({ id: 'p' + i, g: sat }));
  return {
    label: 'Schema 3D di principio del cambio epicicloidale: solare, tre satelliti sul portatreno, corona interna con tamburo e nastro, frizione di presa diretta',
    a0: 0, samples: [0, 600, 1200], view: 'fianco', buttons: ['iso', 'fianco', 'pianta'], pad: 1.1,
    views: { iso: { az: -35, el: 24 } },
    parts: parts,
    pose(a, H) {
      a = cl(a, 0, 1500);
      let ts = 0, tc = 0, tr = 0;
      for (let s = 0; s < a; s += 2) { const d = Math.min(2, a - s) * RATE, v = speeds(s + 1); ts += d; tc += v[0] * d; tr += v[1] * d; }
      H.sol.rot.z = ts; H.ss.rot.z = ts;
      H.por.rot.z = tc; H.pig.rot.z = tc;
      H.cor.rot.z = tr;
      const tp = tc - (ts - tc) * ZS / ZP;
      [0, 1, 2].forEach(i => { const ph = tc + i * 2 * PI / 3; H['p' + i].pos.set(RC * Math.cos(ph), RC * Math.sin(ph), 0); H['p' + i].rot.z = tp + PI / ZP; });
      const band = a < 300 ? 0 : a < 400 ? sm((a - 300) / 100) : a < 900 ? 1 : 1 - sm(cl((a - 900) / 60, 0, 1));
      H.nas.scl.set(1 + 0.08 * (1 - band), 1 + 0.08 * (1 - band), 1); H.nas.alpha(0.25 + 0.75 * band);
      const cz = a < 900 ? 0 : sm(cl((a - 900) / 100, 0, 1));
      H.fri.pos.set(0, 0, 130 - 80 * cz); H.fri.rot.z = cz > 0.5 ? tc : ts; H.fri.alpha(0.35 + 0.65 * cz);
    }
  };
}
