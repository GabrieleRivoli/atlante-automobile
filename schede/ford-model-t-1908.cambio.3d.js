/* Ford Model T 1908: schema 3D del cambio planetario (unità: mm, asse lungo Z, vista di fianco = ingranaggi di fronte). Posa: a = sequenza 0..1600.
   Da fonte: tre ingranaggi tripli su tre perni corti montati sul volano; tre tamburi, della bassa, della retromarcia e del freno; la bassa e la retromarcia si ottengono stringendo
   con un nastro il rispettivo tamburo, la presa diretta con la frizione a dischi alloggiata nel terzo tamburo (Model T Central); ingranaggio della retromarcia da 30 denti in presa
   con la parte da 24 dell'ingranaggio triplo (Model T Central, fordmodelt.net); pedale sinistro per bassa, folle e alta, centrale per la retromarcia, destro per il freno (Wikipedia).
   Stima: gli altri numeri di denti (parti da 27 e 33 dell'ingranaggio triplo, ingranaggio condotto da 27, ingranaggio della bassa da 21, modulo 5), l'ordine dei tamburi lungo l'asse,
   le misure, i nastri, la frizione. Con questi denti la bassa riduce a 1/2,75 e la retromarcia gira a -1/4 della velocità del volano; il folle è mostrato con la vettura ferma.
   Sequenza: 0-200 folle, 200-300 il nastro della bassa stringe, 300-650 bassa, 650-750 la frizione chiude, 750-1100 presa diretta, 1100-1200 si passa per il folle e si stringe il nastro
   della retromarcia, 1200-1600 retromarcia. */
export function build(T) {
  const M = 5, PI = Math.PI, W = 30;
  const ZD = 27, ZL = 21, ZR = 30, PD = 27, PL = 33, PR = 24, RC = M * (ZD + PD) / 2; /* interasse 135 mm per le tre coppie */
  const SD = -60, SL = 0, SR = 60; /* piani dei tre stadi lungo Z */
  const rod = (a, b, r) => T.rod({ a: a, b: b, r: r, seg: 8 });
  const gear = (z, w, at) => { const Rp = M * z / 2, l = [T.cylinder({ r: Rp - 4, l: w, axis: 'z', at: [0, 0, at], seg: Math.max(24, z * 2) })];
    for (let k = 0; k < z; k++) { const g = T.box({ w: 8, h: 7, d: w, at: [Rp, 0, at] }); g.rotateZ(k * 2 * PI / z); l.push(g); } return T.merge(l); };
  /* volano = portatreno, con tre perni */
  const volano = T.merge([T.tube({ ro: 260, ri: 50, l: 20, axis: 'z', at: [0, 0, -120], seg: 64 }), T.tube({ ro: 260, ri: 236, l: 60, axis: 'z', at: [0, 0, -140], seg: 64 })]
    .concat([0, 1, 2].map(k => T.cylinder({ r: 9, l: 200, axis: 'z', at: [RC * Math.cos(k * 2 * PI / 3), RC * Math.sin(k * 2 * PI / 3), -10], seg: 10 }))));
  const triplo = T.merge([gear(PD, W, SD), gear(PL, W, SL), gear(PR, W, SR)]);
  /* tre ingranaggi coassiali: condotto (albero d'uscita), bassa e retromarcia su manicotti, ciascuno col suo tamburo */
  const condotto = T.merge([gear(ZD, W, SD), T.cylinder({ r: 18, l: 520, axis: 'z', at: [0, 0, 170], seg: 14 })]);
  const condottoT = T.merge([T.tube({ ro: 120, ri: 104, l: 60, axis: 'z', at: [0, 0, 300], seg: 56 }), T.tube({ ro: 104, ri: 18, l: 8, axis: 'z', at: [0, 0, 330], seg: 40 })]);
  const bassa = T.merge([gear(ZL, W, SL), T.tube({ ro: 34, ri: 26, l: 160, axis: 'z', at: [0, 0, 100], seg: 18 })]);
  const bassaT = T.merge([T.tube({ ro: 110, ri: 96, l: 50, axis: 'z', at: [0, 0, 160], seg: 56 }), T.tube({ ro: 96, ri: 34, l: 8, axis: 'z', at: [0, 0, 139], seg: 40 })]);
  const retro = T.merge([gear(ZR, W, SR), T.tube({ ro: 50, ri: 40, l: 120, axis: 'z', at: [0, 0, 110], seg: 18 })]);
  const retroT = T.merge([T.tube({ ro: 110, ri: 96, l: 50, axis: 'z', at: [0, 0, 225], seg: 56 }), T.tube({ ro: 96, ri: 50, l: 8, axis: 'z', at: [0, 0, 204], seg: 40 })]);
  const nastroB = T.tube({ ro: 124, ri: 116, l: 40, axis: 'z', at: [0, 0, 160], seg: 56 });
  const nastroR = T.tube({ ro: 124, ri: 116, l: 40, axis: 'z', at: [0, 0, 225], seg: 56 });
  const nastroF = T.tube({ ro: 134, ri: 126, l: 44, axis: 'z', at: [0, 0, 300], seg: 56 });
  const frizione = T.merge([0, 1, 2, 3].map(i => T.tube({ ro: 96, ri: 30, l: 4, axis: 'z', at: [0, 0, 282 + i * 10], seg: 40 })));
  const segnoV = T.box({ w: 24, h: 24, d: 24, at: [248, 0, -140] });
  const segnoU = T.box({ w: 22, h: 22, d: 20, at: [0, 112, 300] });
  const sm = x => x * x * (3 - 2 * x), cl = (x, a, b) => Math.min(b, Math.max(a, x));
  const FN = 1, FL = ZL / PL, FH = 0, FR = ZR / PR;
  /* phi = rotazione dell'ingranaggio triplo rispetto al volano, per giro del volano */
  const mix = (s, s0, s1, a, b) => a + (b - a) * sm(cl((s - s0) / (s1 - s0), 0, 1));
  const phi = s => s < 300 ? mix(s, 200, 300, FN, FL) : s < 750 ? mix(s, 650, 750, FL, FH) : s < 1150 ? mix(s, 1100, 1150, FH, FN) : mix(s, 1150, 1200, FN, FR);
  const RATE = 0.04;
  const parts = [
    { id: 'vol', g: volano }, { id: 'sv', g: segnoV, accent: true, tint: 0.4 },
    { id: 'con', g: condotto, accent: true, tint: 0.15 }, { id: 'su', g: segnoU, accent: true, tint: 0.4 },
    { id: 'bas', g: bassa }, { id: 'ret', g: retro },
    { id: 'conT', g: condottoT, ghost: true }, { id: 'basT', g: bassaT, ghost: true }, { id: 'retT', g: retroT, ghost: true },
    { id: 'nb', g: nastroB, accent: true, tint: 0.3 }, { id: 'nr', g: nastroR, accent: true, tint: 0.3 }, { id: 'nf', g: nastroF, ghost: true },
    { id: 'fri', g: frizione, accent: true, tint: 0.1 }
  ];
  [0, 1, 2].forEach(i => parts.push({ id: 't' + i, g: triplo }));
  return {
    label: 'Schema 3D del cambio planetario della Model T: volano con tre ingranaggi tripli, ingranaggi coassiali della presa, della bassa e della retromarcia con i loro tamburi e nastri',
    a0: 0, samples: [0, 500, 900, 1400], view: 'iso', buttons: ['iso', 'fianco', 'pianta'], pad: 1.08,
    views: { iso: { az: -34, el: 22 } },
    parts: parts,
    pose(a, H) {
      a = cl(a, 0, 1600);
      let tc = 0, ps = 0;
      for (let s = 0; s < a; s += 2) { const d = Math.min(2, a - s) * RATE; tc += d; ps += phi(s + 1) * d; }
      const tD = tc - ps * PD / ZD, tL = tc - ps * PL / ZL, tR = tc - ps * PR / ZR;
      H.vol.rot.z = tc; H.sv.rot.z = tc;
      H.con.rot.z = tD; H.su.rot.z = tD;
      H.bas.rot.z = tL; H.ret.rot.z = tR; H.conT.rot.z = tD; H.basT.rot.z = tL; H.retT.rot.z = tR;
      [0, 1, 2].forEach(i => { const p = tc + i * 2 * PI / 3; H['t' + i].pos.set(RC * Math.cos(p), RC * Math.sin(p), 0); H['t' + i].rot.z = tc + ps + PI / PD; });
      const bB = a < 200 ? 0 : a < 300 ? sm((a - 200) / 100) : a < 650 ? 1 : 1 - sm(cl((a - 650) / 50, 0, 1));
      const bR = a < 1150 ? 0 : sm(cl((a - 1150) / 50, 0, 1));
      const cz = a < 650 ? 0 : a < 1100 ? sm(cl((a - 650) / 100, 0, 1)) : 1 - sm(cl((a - 1100) / 40, 0, 1));
      H.nb.scl.set(1 + 0.08 * (1 - bB), 1 + 0.08 * (1 - bB), 1); H.nb.alpha(0.06 + 0.94 * bB);
      H.nr.scl.set(1 + 0.08 * (1 - bR), 1 + 0.08 * (1 - bR), 1); H.nr.alpha(0.06 + 0.94 * bR);
      H.fri.alpha(0.06 + 0.94 * cz); H.fri.rot.z = tD;
    }
  };
}
