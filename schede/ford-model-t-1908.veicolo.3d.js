/* Ford Model T 1908: sagoma 3D molto semplificata della torpedo (touring), solo per le proporzioni (unità: mm, avanti = +X, suolo y = 0, asse posteriore a x = 0, sinistra = -Z).
   Da fonte: passo 100 pollici = 2.540 mm, carreggiata 56 pollici = 1.422 mm, ruote da 30 pollici = 762 mm (catalogo anticipato del 1908, copia d'archivio di The Henry Ford);
   lunghezza 134,5 pollici = 3.416 mm, larghezza 68 = 1.727 mm, altezza 83 = 2.108 mm (The Henry Ford, torpedo del 1909); una balestra semiellittica trasversale per assale,
   tubo di spinta verso l'assale posteriore (Wikipedia); volante a sinistra (Ford).
   Stima: telaio, cofano, radiatore, cassa, sedili, parafanghi, pedane, capote, posizione di motore e cambio, forma delle balestre, numero di razze. */
export function build(T) {
  const WB = 2540, R = 381, TK = 711;
  const rod = (a, b, r) => T.rod({ a: a, b: b, r: r, seg: 10 });
  const w = T.wheel({ R: R, w: 70, tyre: 80, spokes: 12, hub: 60, sp: 30, axis: 'z' });
  const asseA = T.merge([T.box({ w: 60, h: 70, d: 2 * TK - 80, at: [WB, R, 0] })]);
  const asseP = T.merge([T.cylinder({ r: 40, l: 2 * TK - 80, axis: 'z', at: [0, R, 0], seg: 16 }), T.sphere({ r: 120, at: [0, R, 0] })]);
  /* balestra trasversale: arco semiellittico sopra l'assale, alto al centro, agganciato agli estremi */
  const trasv = x => { const l = [], N = 10, H = 210, Z = 620; let p = null;
    for (let i = 0; i <= N; i++) { const z = -Z + 2 * Z * i / N, y = R + 60 + H * Math.sqrt(Math.max(0, 1 - (z / Z) * (z / Z)));
      const q = [x, y, z]; if (p) { l.push(rod(p, q, 16)); } p = q; } return T.merge(l); };
  const molle = T.merge([trasv(WB), trasv(0)]);
  const telaio = T.merge([T.box({ w: 3050, h: 80, d: 50, at: [1120, 560, 380] }), T.box({ w: 3050, h: 80, d: 50, at: [1120, 560, -380] }),
    T.box({ w: 60, h: 80, d: 760, at: [2620, 560, 0] }), T.box({ w: 60, h: 80, d: 760, at: [-380, 560, 0] })]);
  const spinta = T.merge([rod([0, R, 0], [1620, 560, 0], 34), rod([WB, R, 560], [1700, 520, 0], 14), rod([WB, R, -560], [1700, 520, 0], 14)]);
  /* motore a quattro cilindri e carter del volano col cambio planetario */
  const motore = T.merge([T.box({ w: 520, h: 420, d: 300, at: [2250, 820, 0] }), T.box({ w: 520, h: 40, d: 320, at: [2250, 1050, 0] }),
    T.cylinder({ r: 240, l: 330, axis: 'x', at: [1830, 640, 0], seg: 32 })]);
  const radiatore = T.box({ w: 90, h: 620, d: 620, at: [2680, 880, 0] });
  const cofano = T.box({ w: 740, h: 440, d: 620, at: [2270, 920, 0] });
  const parafiamma = T.box({ w: 20, h: 700, d: 1000, at: [1880, 960, 0] });
  const cassa = T.merge([T.box({ w: 2440, h: 600, d: 1180, at: [660, 920, 0] })]);
  const sedili = T.merge([T.box({ w: 500, h: 80, d: 1080, at: [1450, 1090, 0] }), T.box({ w: 70, h: 360, d: 1080, at: [1170, 1350, 0] }),
    T.box({ w: 600, h: 80, d: 1080, at: [-100, 1090, 0] }), T.box({ w: 70, h: 460, d: 1080, at: [-430, 1400, 0] })]);
  const capote = T.merge([T.box({ w: 1900, h: 14, d: 1200, at: [700, 2100, 0] }),
    rod([-450, 1250, 600], [-200, 2100, 600], 10), rod([-450, 1250, -600], [-200, 2100, -600], 10),
    rod([1650, 1250, 600], [1650, 2100, 600], 10), rod([1650, 1250, -600], [1650, 2100, -600], 10)]);
  const fender = (cx, a0, a1, z) => { const l = []; let p = null; for (let i = 0; i <= 8; i++) { const a = a0 + (a1 - a0) * i / 8, q = [cx + (R + 110) * Math.cos(a), R + (R + 110) * Math.sin(a)];
    if (p) { const g = T.box({ w: Math.hypot(q[0] - p[0], q[1] - p[1]) + 6, h: 10, d: 200, at: [0, 0, 0] }); g.rotateZ(Math.atan2(q[1] - p[1], q[0] - p[0])); g.translate((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, z); l.push(g); } p = q; } return l; };
  const parafanghi = T.merge([].concat(fender(WB, 0.15, Math.PI - 0.1, TK), fender(WB, 0.15, Math.PI - 0.1, -TK), fender(0, 0.2, Math.PI - 0.15, TK), fender(0, 0.2, Math.PI - 0.15, -TK),
    [T.box({ w: 1700, h: 10, d: 200, at: [1270, 470, TK] }), T.box({ w: 1700, h: 10, d: 200, at: [1270, 470, -TK] })]));
  /* volante a sinistra */
  const corona = T.tube({ ro: 200, ri: 186, l: 20, axis: 'x', seg: 36 }); corona.rotateZ(Math.atan2(720, -590)); corona.translate(1560, 1360, -300);
  const sterzo = T.merge([rod([2150, 640, -300], [1560, 1360, -300], 14), corona]);
  const suolo = T.box({ w: 6000, h: 2, d: 3600, at: [1500, -1, 0] });
  const uomo = T.person({ at: [3500, 0, -200] });
  return {
    label: 'Modello 3D molto semplificato della Ford Model T torpedo con una figura umana di 1,75 m come scala',
    a0: 0, samples: [0], view: 'iso', buttons: ['iso', 'pianta', 'fianco', 'fronte'], pad: 1.08,
    views: { iso: { az: -40, el: 20 } },
    parts: [
      { id: 'suolo', g: suolo, ghost: true, nobox: true },
      { id: 'fd', g: w }, { id: 'fs', g: w }, { id: 'rd', g: w }, { id: 'rs', g: w },
      { id: 'asseA', g: asseA }, { id: 'asseP', g: asseP },
      { id: 'molle', g: molle, accent: true, tint: 0.12 }, { id: 'telaio', g: telaio },
      { id: 'spinta', g: spinta, accent: true, tint: 0.1 }, { id: 'motore', g: motore, accent: true, tint: 0.2 },
      { id: 'radiatore', g: radiatore }, { id: 'cofano', g: cofano, ghost: true }, { id: 'parafiamma', g: parafiamma },
      { id: 'cassa', g: cassa, ghost: true }, { id: 'sedili', g: sedili }, { id: 'capote', g: capote, ghost: true },
      { id: 'parafanghi', g: parafanghi }, { id: 'sterzo', g: sterzo },
      { id: 'uomo', g: uomo, ghost: true }
    ],
    pose(a, H) {
      H.fd.pos.set(WB, R, TK); H.fs.pos.set(WB, R, -TK); H.rd.pos.set(0, R, TK); H.rs.pos.set(0, R, -TK);
      H.sterzo.pos.set(0, 0, 0);
    }
  };
}
