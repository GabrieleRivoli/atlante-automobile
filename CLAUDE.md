# Atlante dell'Automobile: istruzioni per Claude

Sito-archivio sulla storia dell'automobile di Gabri: una scheda per modello, impaginata come articolo di una rivista di design minimal, con progettista, spiegazione tecnica delle innovazioni, disegni tecnici, diagrammi SVG, modelli 3D e link contestuali che formano un database.

Questo file è il punto d'ingresso. Lo stato delle schede (pubblicate, prossime, foto in uso, fedeltà dei profili, figure presenti) è in `STATO.md`: leggerlo sempre. Dove questo file e `STATO.md` divergono su una regola, vale la più recente datata; `STATO.md` resta l'archivio.

## Dove vive

- Fonte di verità: questo repo, branch `main`. Si pubblica facendo commit e push su `main`: nessuna PR, nessun branch.
- Online: https://atlante-automobile.pages.dev (Cloudflare Pages, progetto `atlante-automobile`) e https://atlante.gabrielerivoli.com. Pages ridistribuisce da solo a ogni push in 2-3 minuti, con cache di circa 15 minuti.
- Backup facoltativo: Dropbox `/StoriaDellAutomobile` (ns:16694438//StoriaDellAutomobile). Il connettore sa solo creare file: si copiano solo i file nuovi della scheda (`.html`, `.js`, `.3d.js`), mai `assets/tecnico3d.js`. In lettura restituisce gli `.html` senza markup (anche con estensione `.txt`). Se il connettore manca, si salta e lo si dice.
- Il vecchio artifact claude.ai è superato: ignorarlo.

## Struttura

- `index.html`: home, si costruisce dal registro. Contiene la data "Aggiornato" da aggiornare a ogni scheda.
- `assets/style.css`: stile unico. Usare solo le sue classi.
- `assets/atlante.js`: registro delle voci, rilevamento delle schede pubblicate, testata, piede, link contestuali, raggi delle ruote, indice interno, caricatore `ATLANTE.fig3d`.
- `assets/tecnico3d.js`: modulo 3D con Three.js incluso. File GENERATO, non toccarlo a mano. Sorgente `tools/src/tecnico3d.src.js`, build `cd tools && npm install && npm run build`, solo se serve un helper nuovo (poi documentarlo in `STATO.md`).
- `tools/blueprint.py`: generatore della Fig. 1 (disegno tecnico laterale in scala) e della foto di riferimento.
- `schede/<slug>.html`: pagina della scheda. `schede/<slug>.js`: marcatore di pubblicazione. `schede/<slug>.<nome>.3d.js`: modelli 3D.
- Slug: `marca-modello-anno` in minuscolo, trattini (es. `ford-model-t-1908`). Numero progressivo a tre cifre.

## Nuova scheda: checklist

1. **Repo pronto.** Se il clone esiste: `git fetch --depth 50 origin main && git reset --hard origin/main`. Altrimenti un solo `git clone --depth 1` (timeout 10 minuti, mai due clone in parallelo). Subito `git push --dry-run origin HEAD:main`: se dà 403 o errore di autorizzazione, la scheda si costruisce comunque ma il riepilogo si apre con "NON PUBBLICATA: push 403" e non si dichiara nulla online.
2. **Leggere** `STATO.md`, `assets/atlante.js`, l'ultima scheda pubblicata (modello di markup, script inline, registro dei testi) e i suoi `.3d.js`. Controllare che tutte le schede elencate in `STATO.md` esistano in `schede/`; se ne manca una non rigenerarla, dirlo in testa al riepilogo.
3. **Scegliere la voce**: la prima di "Prossime" in `STATO.md` non ancora pubblicata. Esaurita la lista, il modello più importante non ancora trattato, poi varianti, rarità, nicchie. Aggiornare la lista "Prossime" con almeno quattro voci.
4. **Ricerca**: ogni dato letto in una fonte aperta durante la sessione (WebSearch/WebFetch), mai a memoria. Ufficiali prima (costruttore, musei, archivi), poi secondarie (Wikipedia, case d'asta, club), poi forum.
5. **Scrivere `schede/<slug>.html`** sul modello dell'ultima scheda (markup sotto).
6. **Fig. 1 e foto** con `tools/blueprint.py` (sezione sotto).
7. **Figure 3D e 2D** (sezione sotto).
8. **Marcatore `schede/<slug>.js`**: `ATLANTE.publish({s:'<slug>', no:'NNN', date:'AAAA-MM-GG', sum:'una riga'}, [ {s:'slug-voce', t:'persona|tecnologia|modello', n:'Nome', y:'anno'} ]);` Il secondo argomento aggiunge al registro le voci citate e non ancora presenti. Ogni `data-ref` deve esistere nel registro di `atlante.js` o in un marcatore.
9. **Verifica locale** (sezione sotto).
10. **Aggiornare** `STATO.md` (voce in "Pubblicate" con data, commit, figure 3D/2D, voci aggiunte, fonti, intervalli, stime; riga di fedeltà del profilo; foto in uso; "Prossime") e la data "Aggiornato" in `index.html`.
11. **Commit e push**: messaggio `scheda NNN: <Nome>`, poi `git -c push.negotiate=true push origin HEAD:main`. Se rifiutato perché indietro: fetch con depth e rebase dei soli propri commit.
12. **Verifica online** dopo circa tre minuti: WebFetch di `https://atlante-automobile.pages.dev/schede/<slug>.html?v=2`. Se la pagina non esiste Cloudflare restituisce la home: controllare che il titolo sia quello della scheda. Se WebFetch non è disponibile, confermare il push con `git ls-remote origin main` e dire che la verifica online manca. Mai dichiarare online una scheda non verificata.
13. **Backup Dropbox** dei file nuovi, se il connettore c'è.
14. **Riepilogo** in italiano, breve, problemi in testa: modello e progettista, innovazione principale, link verificato, commit, figure 3D e 2D, foto (autore, licenza, modello esatto o stessa famiglia), voci aggiunte, lacune e stime, prossima voce.

## Contenuto e regole editoriali (vincolanti, dal 7 novembre 2026)

- Progettista/i (designer e ingegneri) e spiegazione tecnica delle innovazioni, con diagrammi che fanno capire il funzionamento dei dettagli.
- Registro da rivista di design: frasi con ritmo, immagini concrete, niente elenchi nel corpo, niente frasi fatte né toni da manuale.
- Voce impersonale: mai la prima persona singolare ("ho trovato", "non ho verificato"), mai l'imperativo al lettore ("Trascina", "Muovi", "Scegli", "Apri"). Si scrive "si ruota trascinando". Vale anche per didascalie, microtesti delle animazioni e note.
- Ogni dato porta la fonte, breve, tra parentesi o nella frase ("secondo The Henry Ford").
- Dove la fonte manca o diverge, formula adatta al caso, scritta ogni volta in modo diverso, mai ricopiata: lacuna, stima, divergenza, tradizione o aneddoto. Mai affermare come fatto ciò che è tradizione. Un "primo" si attribuisce a chi lo afferma.
- Dati incerti o discordanti (30 novembre 2026): "tra X e Y" con minimo e massimo riportati dalle fonti, seguiti dalle fonti di ciascun valore. Disegni e modelli usano un valore dichiarato dentro l'intervallo.
- Sezione "Fonti e lacune": elenco fonti con link (`ul.src`), poi `p.note` "Lacune e divergenze" con divergenze, ciò che manca, le stime dei modelli 3D e "Restano da verificare". Non attribuire dati a una fonte non riletta. Il paragrafo deve finire con la frase "Se il 3D non si carica…" (serve a `blueprint.py`).
- Italiano, date con mese in lettere, metri e °C, acronimi sciolti alla prima occorrenza. Testi riformulati, mai copiati da fonti coperte da copyright.

## Markup della scheda

`<html data-root="../">`, `div.card`, `header#top`, `article` con `a.back`, `p.kick`, `h1.title`, `p.stand`, `nav.toc` (bottoni `data-go`), `figure.fig` (SVG o `div.v3d` + `figcaption` con `<b>Fig. N</b>`), `ol.legend`, sezioni `div.sec#id > h2.lab + div.bd` (con `p.k`, `dl.sheet`, `ul.sum`, `ul.src`, `p.note`), `div.pn`; poi `footer#foot`, lo script `../assets/atlante.js` e lo script inline in fondo. Link contestuali `<a data-ref="slug">`: metterne il più possibile verso persone, tecnologie e modelli già presenti. Nelle stringhe JS tra apici singoli gli apostrofi vanno scritti `\'`: uno solo non escapato rompe tutto lo script inline.

## Estetica (non cambiarla)

Scheda arrotondata su fondo azzurro `#C7DAFF`, Inter Tight 300 molto grande con tracking stretto, micro-etichette maiuscole a 11 px, link e accenti blu `#3333CC`, frecce ↘, filetti sottili, tema chiaro/scuro con pulsante "Tema". Figure su fondo grigio caldo, senza griglia. Animazioni leggere, rispettare `prefers-reduced-motion`.

## Fig. 1 e foto di riferimento (dal 23 novembre 2026)

- Fig. 1 = disegno tecnico in scala, vista laterale sola, anteriore a destra, poco dettagliato, sagoma il più fedele possibile al modello reale. Aspetto: linee d'inchiostro su carta grigia, callout blu numerati. Niente sfondo blu, cornice, griglia, cartiglio. Dove la sagoma non è affidabile lo si dice (nel riepilogo e nella riga di fedeltà di `STATO.md`).
- Generazione: voce in `SPECS` (ruote, sagoma a path in mm, callout della legenda, `cap`, `gap`) e in `PHOTOS` di `tools/blueprint.py`, poi `python3 tools/blueprint.py <slug>`. Lo script sostituisce Fig. 1 e didascalia, inserisce la foto prima del disegno e la frase in "Lacune e divergenze". Non modificare a mano quelle parti.
- Prima di disegnare cercare misure da fonte (passo, ruote, altezza, lunghezza); il resto è ricostruzione dichiarata.
- Foto: solo Wikimedia Commons, licenza libera (pubblico dominio, CC0, CC BY, CC BY-SA) letta sulla pagina del file; collegamento diretto `upload.wikimedia.org`, miniatura 960 px; mai scaricata nel repo, mai una foto con licenza non letta. Se manca, niente foto e lo si dice. Commons spesso non è raggiungibile dalle sessioni cloud: tentare WebFetch e WebSearch; una copia della pagina del file vale solo se segnalata "da riconfermare" in `STATO.md`.
- Didascalia foto: una riga sul soggetto, poi "Autore, licenza (link), via Wikimedia Commons". Mai metadati del file, mai elenchi di incertezze ("dalle fonti sembrerebbe…"). Se non è il modello esatto: una frase dice che è della stessa famiglia, cosa condivide e perché è usata, senza tono apologetico.
- Didascalia disegno: "Disegno tecnico in scala, vista laterale, anteriore a destra. Misure da fonte (…): …; il resto è ricostruito."

## Disegni tecnici 3D (dal 6 novembre 2026)

- Resa: camera ortografica, solo spigoli e contorni, linee nascoste tratteggiate con pulsante. Niente quote, niente esploso, niente sezione (scelta di Gabri). Basta che siano credibili; sono ricostruzioni e vanno dichiarate.
- Sempre: sezione "Dimensioni" con sagoma semplificata del veicolo (`schede/<slug>.veicolo.3d.js`) e figura umana di 1,75 m (`T.person`).
- Un modello 3D per ogni meccanismo con parti in movimento reale (motore, cambio, trasmissione, accensione, sterzo, sospensioni, freni), con `pose(a, H, S)` guidata da slider o pulsante Avvia/Pausa. Restano in SVG 2D animato gli schemi di principio con flussi o circuiti (carburatore, raffreddamento, circuiti elettrici) e le tavole numerate.
- Markup: `<div id="x" class="v3d" hidden></div>` (più l'SVG 2D di ripiego con un id) e nello script inline `ATLANTE.fig3d({host:$('x'), svg:$('idsvg'), def:'./<slug>.<nome>.3d.js', cap:$('idcap'), capHtml:'<b>Fig. N</b>…', ready:function(v){ … v.set(a) … }})`. Il modulo si carica quando la figura entra in vista; osservatori di visibilità sulla `figure`, non sull'SVG.
- Modello: `build(T)` restituisce `{label, parts, pose(a,H,S), a0, samples, view, buttons, views, pad}`. Helper: `cylinder, cone, tube, lathe, box, extrude, merge, helix, star, sphere, rod({a,b,r}), wheel({R,w,tyre,spokes,hub,sp,axis,at}), person({at})`. Unità mm, Y su. Parte `{id, g, accent, tint, ghost, vol, nobox, hidden}`. Viste `['iso','pianta','fianco','fronte']`.
- Veicoli: avanti = +X, suolo y = 0 (parte ghost), asse posteriore a x = 0, ruote con asse Z. Nella vista iso la camera sta dal lato +Z: la persona va davanti al muso, non a −Z.
- Formule già risolte per motori, cambi a ingranaggi, epicicloidali e a ingranaggi tripli: sezione "Disegni tecnici 3D" di `STATO.md` e i `.3d.js` delle schede 003-008. `Float32BufferAttribute` copia l'array.
- Non ridisegnare figure già pubblicate se non richiesto.

## Verifica locale

- `python3 -m http.server` dalla radice del repo; Playwright (`pip install playwright` se manca) con `executable_path='/usr/bin/google-chrome'` e args `--no-sandbox --use-angle=swiftshader --enable-unsafe-swiftshader --ignore-gpu-blocklist` (senza, WebGL non parte).
- Controllare desktop, tema scuro e mobile 390 px, scorrendo fino alle `figure` perché parta il caricamento lazy: nessun errore in console (normali i 404 di marcatori non ancora scritti, Google Fonts e Wikimedia), nessuno scroll orizzontale (`scrollWidth == clientWidth`), ogni canvas 3D disegnato (guardare gli screenshot), slider e pulsanti funzionanti, link contestuali risolti, home con la nuova scheda tra le "Ultime schede". Fig. 1 si controlla con screenshot di `figure.fig:not(.photo)`.
- Cercare nel testo di `main` prima persona singolare e imperativi al lettore.

## Comunicazione

Con Gabri in italiano, asciutto, niente emoji né frasi fatte. Date con mese in lettere, ora di Roma.
