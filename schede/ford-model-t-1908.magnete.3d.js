/* Ford Model T 1908: magnete nel volano, schema 3D (unità: mm, asse dell'albero lungo Z, vista di fianco = volano di fronte). Posa: a = angolo dell'albero, 0..360.
   Da fonte: magnete incorporato nel volano invece che come unità separata (The Henry Ford, artefatto 117112); 16 magneti a V imbullonati al volano, con ogni polo accanto al polo
   uguale del vicino; 16 nuclei di ferro avvolti in nastro di rame, collegati in un anello continuo fissato al blocco, che termina al morsetto sul coperchio del cambio;
   la corrente cresce con la velocità del volano (Model T Central).
   Stima: diametri del volano, dei magneti e dell'anello, distanza tra magneti e bobine, forma dei magneti, posizione del morsetto, legge di intensità usata per il colore delle bobine. */
export function build(T) {
  const N = 16, RV = 260, RM = 175, RB = 175, PI = Math.PI;
  const rod = (a, b, r) => T.rod({ a: a, b: b, r: r, seg: 8 });
  /* volano con i magneti a V: due bracci che dal mozzo si allargano verso il bordo */
  const vol = [T.tube({ ro: RV, ri: RV - 34, l: 70, axis: 'z', at: [0, 0, -40], seg: 72 }), T.tube({ ro: RV - 34, ri: 40, l: 16, axis: 'z', at: [0, 0, -60], seg: 72 }),
    T.cylinder({ r: 40, l: 180, axis: 'z', at: [0, 0, -40], seg: 18 })];
  const mag = [];
  for (let k = 0; k < N; k++) {
    const a = k * 2 * PI / N, b1 = T.box({ w: 120, h: 14, d: 30, at: [0, 0, 0] }), b2 = T.box({ w: 120, h: 14, d: 30, at: [0, 0, 0] });
    b1.rotateZ(0.13); b2.rotateZ(-0.13); b1.translate(RM - 10, 9, -20); b2.translate(RM - 10, -9, -20);
    b1.rotateZ(a); b2.rotateZ(a); mag.push(b1, b2);
  }
  const volano = T.merge(vol);
  const magneti = T.merge(mag);
  /* anello delle bobine, fisso: 16 nuclei con avvolgimento, a pochi millimetri dai magneti */
  const anello = T.tube({ ro: RB + 70, ri: RB + 56, l: 20, axis: 'z', at: [0, 0, 44], seg: 72 });
  const bob = [];
  for (let k = 0; k < N; k++) {
    const a = (k + 0.5) * 2 * PI / N, x = RB * Math.cos(a), y = RB * Math.sin(a);
    bob.push(T.cylinder({ r: 22, l: 36, axis: 'z', at: [x, y, 18], seg: 14 }), T.box({ w: 12, h: 12, d: 46, at: [x, y, 26] }));
  }
  const bobine = T.merge(bob);
  const morsetto = T.merge([rod([0, RB + 70, 44], [0, RB + 200, 44], 8), T.sphere({ r: 16, at: [0, RB + 210, 44] })]);
  const segno = T.box({ w: 30, h: 30, d: 30, at: [RV - 17, 0, -40] });
  const albero = T.cylinder({ r: 30, l: 260, axis: 'z', at: [0, 0, 60], seg: 16 });
  return {
    label: 'Schema 3D del magnete nel volano della Model T: volano con sedici magneti a V che ruota davanti a un anello fisso di sedici bobine',
    a0: 0, samples: [0, 11], view: 'iso', buttons: ['iso', 'fianco', 'pianta'], pad: 1.1,
    views: { iso: { az: -38, el: 22 } },
    parts: [
      { id: 'vol', g: volano }, { id: 'mag', g: magneti, accent: true, tint: 0.15 }, { id: 'seg', g: segno, accent: true, tint: 0.4 },
      { id: 'alb', g: albero, ghost: true },
      { id: 'anello', g: anello }, { id: 'bob', g: bobine, accent: true, tint: 0.3 }, { id: 'mor', g: morsetto }
    ],
    pose(a, H) {
      const th = a * PI / 180;
      H.vol.rot.z = th; H.mag.rot.z = th; H.seg.rot.z = th;
      /* intensità illustrativa: massima quando i magneti passano a metà tra due nuclei */
      const e = Math.abs(Math.sin(N * th / 2));
      H.bob.alpha(0.2 + 0.8 * e);
    }
  };
}
