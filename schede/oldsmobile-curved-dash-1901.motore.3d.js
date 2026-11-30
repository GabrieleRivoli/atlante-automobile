/* Oldsmobile Curved Dash 1901: motore monocilindrico orizzontale a quattro tempi con valvole laterali (testa a L), modello 3D (unità: mm, testa a sinistra). Posa: a = angolo di manovella, 0..720.
   Da fonte: un cilindro, un pistone, una biella, una manovella, un volano, due valvole (The Henry Ford, motore 181785); valvole laterali «L-head», 95 pollici cubi, 4,5 cavalli a 600 giri/min (The Henry Ford, scheda 3851);
   cilindro orizzontale sotto il sedile (RM Sotheby's); raffreddamento ad acqua (Wikipedia); candela Champion (iscrizione, The Henry Ford, motore 181785).
   Stima: alesaggio (114 mm) e corsa (152 mm), scelti coerenti con i 1.560 cm³ di fonte; biella (380 mm), camera, tasca delle valvole, volano, fasatura.
   L'azionamento delle valvole non è rappresentato: aspirazione e scarico si sollevano nelle rispettive fasi. */
export function build(T) {
  const r = 76, L = 380, BORE = 114, PIN = 60, CH = 70, rad = d => d * Math.PI / 180;
  const rod = (a, b, rr) => T.rod({ a: a, b: b, r: rr, seg: 10 });
  const xTDC = -(r + L) - PIN, hx = xTDC - CH;
  const cilindro = T.tube({ ro: 78, ri: BORE / 2, l: 400, axis: 'x', at: [hx + 200, 0, 0], seg: 36 });
  const testa = T.merge([T.cylinder({ r: 80, l: 18, axis: 'x', at: [hx - 9, 0, 0], seg: 36 })]);
  /* tasca laterale della testa a L, sotto il cilindro: le valvole si aprono verso l'alto, dentro la tasca */
  const tasca = T.box({ w: 120, h: 60, d: 80, at: [hx + 45, -85, 0] });
  const valv = () => T.merge([T.cylinder({ r: 18, l: 5, axis: 'y', at: [0, 2, 0], seg: 18 }), rod([0, 0, 0], [0, -80, 0], 5)]);
  const vIn = valv(), vEx = valv();
  const candela = T.merge([rod([hx + 30, 60, 0], [hx + 30, 120, 0], 8), T.cylinder({ r: 12, l: 20, axis: 'y', at: [hx + 30, 128, 0], seg: 12 })]);
  const pistone = T.merge([T.cylinder({ r: BORE / 2 - 1, l: 110, axis: 'x', at: [-5, 0, 0], seg: 32 }), T.cylinder({ r: 10, l: 90, axis: 'z', seg: 12 })]);
  const biella = T.merge([rod([0, 0, 0], [L, 0, 0], 11), T.tube({ ro: 18, ri: 10, l: 26, axis: 'z', at: [0, 0, 0], seg: 16 }), T.tube({ ro: 22, ri: 11, l: 30, axis: 'z', at: [L, 0, 0], seg: 16 })]);
  const volano = T.merge([T.tube({ ro: 220, ri: 196, l: 50, axis: 'z', at: [0, 0, 90], seg: 60 }), T.cylinder({ r: 50, l: 40, axis: 'z', at: [0, 0, 90], seg: 20 })]
    .concat([0, 1, 2, 3, 4, 5].map(k => { const g = T.box({ w: 160, h: 16, d: 16, at: [125, 0, 90] }); g.rotateZ(k * Math.PI / 3); return g; })));
  const manovella = T.merge([volano, rod([0, 0, 50], [r, 0, 50], 14), rod([0, 0, -50], [r, 0, -50], 14), T.cylinder({ r: 16, l: 100, axis: 'z', at: [r, 0, 0], seg: 16 }), T.cylinder({ r: 22, l: 240, axis: 'z', at: [0, 0, 30], seg: 16 })]);
  const segno = T.box({ w: 36, h: 36, d: 54, at: [206, 0, 90] });
  const gas = T.cylinder({ r: BORE / 2 - 1.5, l: 1, axis: 'x', at: [0.5, 0, 0], seg: 32 });
  const lampo = T.star({ size: 30, at: [hx + 30, 34, 0] });
  const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));
  return {
    label: 'Modello 3D del motore monocilindrico orizzontale della Curved Dash: pistone, biella, manovella con volano, valvole laterali e candela',
    a0: 0, samples: [0, 180, 90], view: 'fianco', buttons: ['iso', 'fianco', 'pianta'], pad: 1.08,
    views: { iso: { az: -32, el: 24 } },
    parts: [
      { id: 'cil', g: cilindro, ghost: true }, { id: 'testa', g: testa }, { id: 'tasca', g: tasca, ghost: true },
      { id: 'vin', g: vIn, accent: true, tint: 0.2 }, { id: 'vex', g: vEx },
      { id: 'cand', g: candela },
      { id: 'man', g: manovella }, { id: 'segno', g: segno, accent: true, tint: 0.4 },
      { id: 'bie', g: biella }, { id: 'pis', g: pistone },
      { id: 'gas', g: gas, vol: true, nobox: true }, { id: 'lampo', g: lampo, accent: true, nobox: true }
    ],
    pose(a, H) {
      const tm = ((a % 720) + 720) % 720, th = rad(tm), c = tm % 360, ph = Math.floor(tm / 180);
      const px = -r * Math.cos(th), py = -r * Math.sin(th);
      const xp = px - Math.sqrt(L * L - py * py);
      H.man.pos.set(0, 0, 0); H.man.rot.z = th; H.segno.pos.set(0, 0, 0); H.segno.rot.z = th;
      H.bie.pos.set(px, py, 0); H.bie.rot.z = Math.atan2(-py, xp - px);
      H.pis.pos.set(xp, 0, 0);
      H.testa.pos.set(0, 0, 0); H.tasca.pos.set(0, 0, 0); H.cand.pos.set(0, 0, 0);
      const crown = xp - PIN;
      H.gas.pos.set(hx, 0, 0); H.gas.scl.x = Math.max(2, crown - hx);
      const al = [0.10, 0.12 + 0.30 * ((c - 180) / 180), 0.55 * (1 - c / 240), 0.12 * (1 - (c - 180) / 180)][ph];
      H.gas.alpha(clamp(al, 0.03, 0.6));
      const li = ph === 0 ? 14 * Math.sin(Math.PI * c / 180) : 0, le = ph === 3 ? 14 * Math.sin(Math.PI * c / 180) : 0;
      H.vin.pos.set(hx + 15, -115 + li, 0); H.vex.pos.set(hx + 75, -115 + le, 0);
      H.lampo.alpha(tm > 356 && tm < 388 ? 1 : 0);
    }
  };
}
