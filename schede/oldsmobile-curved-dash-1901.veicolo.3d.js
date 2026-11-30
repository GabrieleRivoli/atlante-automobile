/* Oldsmobile Curved Dash 1901: sagoma 3D molto semplificata, solo per le proporzioni (unità: mm, avanti = +X, suolo y = 0, asse posteriore a x = 0).
   Da fonte: passo 66 pollici = 1.676 mm, lunghezza 97 pollici = 2.464 mm, larghezza 62 pollici = 1.575 mm, altezza 56 pollici = 1.422 mm (The Henry Ford, scheda 3851);
   ruote da 28 pollici = 711 mm (Texas Transportation Museum); motore orizzontale sotto il sedile, catena singola, assale posteriore motore, barra di sterzo centrale,
   una molla a balestra lunga per lato che collega gli assali, piccola molla ellittica trasversale davanti (RM Sotheby's).
   Stima: carreggiata, sbalzi, cassa, sedile, curva del cruscotto, posizione del motore e del pignone, numero di razze. */
export function build(T) {
  const WB = 1676, R = 356, TK = 640, ZS = 520;
  const rod = (a, b, r) => T.rod({ a: a, b: b, r: r, seg: 10 });
  const w = T.wheel({ R: R, w: 50, tyre: 28, spokes: 12, hub: 50, sp: 22, axis: 'z' });
  const asseA = T.cylinder({ r: 20, l: 2 * TK - 60, axis: 'z', at: [WB, R, 0], seg: 12 });
  const asseP = T.cylinder({ r: 26, l: 2 * TK - 60, axis: 'z', at: [0, R, 0], seg: 14 });
  /* molla lunga per lato: una balestra leggermente arcuata da assale ad assale */
  const molla = z => { const l = []; for (let i = 0; i < 12; i++) { const x0 = -40 + i * 148, x1 = x0 + 148, y = t => R + 70 - 60 * Math.sin(Math.PI * (t + 40) / (WB + 80));
    l.push(rod([x0, y(x0), z], [x1, y(x1), z], 14)); } return T.merge(l); };
  const molle = T.merge([molla(ZS), molla(-ZS)]);
  const trasv = T.merge([rod([WB, R + 90, -300], [WB, R + 130, 0], 9), rod([WB, R + 130, 0], [WB, R + 90, 300], 9), rod([WB, R + 70, -300], [WB, R + 40, 0], 9), rod([WB, R + 40, 0], [WB, R + 70, 300], 9)]);
  const pianale = T.box({ w: 1940, h: 40, d: 1100, at: [670, 580, 0] });
  const cassa = T.box({ w: 1020, h: 360, d: 1100, at: [210, 780, 0] });
  const sedile = T.merge([T.box({ w: 900, h: 70, d: 1080, at: [230, 995, 0] }), T.box({ w: 70, h: 420, d: 1080, at: [-250, 1200, 0] })]);
  /* cruscotto curvo: una lamina che sale e si ripiega indietro come la prua di una slitta */
  const curva = []; let prev = null;
  for (let i = 0; i <= 14; i++) { const t = i / 14, ang = -Math.PI / 2 + t * Math.PI * 1.15, cx = 1880, cy = 800, rr = 250 - 60 * t;
    const p = [cx + rr * Math.cos(ang), cy + rr * Math.sin(ang)]; if (prev) { curva.push(T.box({ w: Math.hypot(p[0] - prev[0], p[1] - prev[1]) + 6, h: 12, d: 1060, at: [(p[0] + prev[0]) / 2, (p[1] + prev[1]) / 2, 0] })); } prev = p; }
  const sterzo = T.merge([rod([900, 600, 0], [900, 1010, 0], 14), rod([900, 1010, 0], [620, 1100, 0], 12), T.sphere({ r: 22, at: [612, 1102, 0] })]);
  const motore = T.merge([T.cylinder({ r: 70, l: 420, axis: 'x', at: [260, 720, -150], seg: 20 }), T.tube({ ro: 170, ri: 150, l: 40, axis: 'z', at: [260, 720, 120], seg: 40 })]);
  const catena = T.merge([T.tube({ ro: 55, ri: 42, l: 18, axis: 'z', at: [380, 640, 0], seg: 24 }), T.tube({ ro: 150, ri: 134, l: 18, axis: 'z', at: [0, R, 0], seg: 36 }),
    rod([380, 695, 0], [0, R + 150, 0], 5), rod([380, 585, 0], [0, R - 150, 0], 5)]);
  const suolo = T.box({ w: 4000, h: 2, d: 3000, at: [900, -1, 0] });
  const uomo = T.person({ at: [800, 0, -1150] });
  /* le lamine del cruscotto sono ruotate secondo la tangente della curva */
  (function () { let k = 0, pv = null; for (let i = 0; i <= 14; i++) { const t = i / 14, ang = -Math.PI / 2 + t * Math.PI * 1.15, rr = 250 - 60 * t, p = [1880 + rr * Math.cos(ang), 800 + rr * Math.sin(ang)];
    if (pv) { const g = curva[k++], mx = (p[0] + pv[0]) / 2, my = (p[1] + pv[1]) / 2; g.translate(-mx, -my, 0); g.rotateZ(Math.atan2(p[1] - pv[1], p[0] - pv[0])); g.translate(mx, my, 0); } pv = p; } })();
  const crusc = T.merge([T.box({ w: 260, h: 12, d: 1060, at: [1750, 556, 0] })].concat(curva));
  return {
    label: 'Modello 3D molto semplificato della Oldsmobile Curved Dash con una figura umana di 1,75 m come scala',
    a0: 0, samples: [0], view: 'iso', buttons: ['iso', 'pianta', 'fianco', 'fronte'], pad: 1.1,
    views: { iso: { az: -40, el: 20 } },
    parts: [
      { id: 'suolo', g: suolo, ghost: true, nobox: true },
      { id: 'fd', g: w }, { id: 'fs', g: w }, { id: 'rd', g: w }, { id: 'rs', g: w },
      { id: 'asseA', g: asseA }, { id: 'asseP', g: asseP },
      { id: 'molle', g: molle, accent: true, tint: 0.12 }, { id: 'trasv', g: trasv, accent: true, tint: 0.12 },
      { id: 'pianale', g: pianale }, { id: 'cassa', g: cassa, ghost: true }, { id: 'sedile', g: sedile },
      { id: 'crusc', g: crusc },
      { id: 'motore', g: motore, accent: true, tint: 0.2 }, { id: 'catena', g: catena, accent: true, tint: 0.05 },
      { id: 'sterzo', g: sterzo },
      { id: 'uomo', g: uomo, ghost: true }
    ],
    pose(a, H) {
      H.fd.pos.set(WB, R, TK); H.fs.pos.set(WB, R, -TK); H.rd.pos.set(0, R, TK); H.rs.pos.set(0, R, -TK);
    }
  };
}
