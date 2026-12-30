/* ================= CE QU'ON A SOUS LES YEUX =================
   Une question posée devant une carte parle d'abord d'elle : « c'était quand ? », « avec quoi ? », « et avant ? ». Elle part donc vers l'IA avec ce qu'on peut lire à cet instant :
   ou, l'endroit (un projet, une étape de son parcours, le calendrier...), et lu, les mots à l'écran. Le serveur vérifie l'endroit et relit les mots : voir serveur/ecran.mjs.
   Ce que le visiteur a écrit lui-même dans un formulaire n'y est jamais */
const LU_MAX = 900;
/* les mots qu'on voit dans la zone z, dans l'ordre. Un paragraphe dont le titre a défilé garde son titre : on sait de quoi il parle */
function motsVus(z) {
  const c = z.getBoundingClientRect(),
    T = [],
    lire_ = (e) => e.textContent.replace(/\s+/g, ' ').trim(),
    vu = (e) => {
      const r = e.getBoundingClientRect();
      return r.width > 0 && Math.min(r.bottom, c.bottom) - Math.max(r.top, c.top) > Math.min(12, r.height * 0.5) && r.right > c.left + 8 && r.left < c.right - 8;
    };
  let titre = null;
  for (const e of z.querySelectorAll('h2,h3,h4,p,li,dt,dd,.actes .a,.jalon button')) {
    if (e.closest('.chat,form,.signe') || !lire_(e)) continue;
    const t = /^(H\d|DT)$/.test(e.tagName);
    if (t) titre = e;
    if (!vu(e)) continue;
    if (!t && titre) T.push(lire_(titre));
    T.push(/^(A|BUTTON)$/.test(e.tagName) ? `(bouton « ${lire_(e)} »)` : lire_(e));
    titre = null;
  }
  return T;
}
/* le calendrier : les jours et les heures libres qu'il montre */
function motsRdv() {
  if (RDV.t) return [`Il a choisi ${jourDe(RDV.t)} à ${heureDe(RDV.t)}. Il lui reste à laisser son mail.`];
  const J = [...joursLibres().keys()];
  return [
    ...(J.length ? [`Ses jours libres : ${J.slice(0, 12).map(jourDe).join(', ')}.`] : []),
    ...(jourVu() ? [`Le jour affiché : ${jourDe(RDV.j)}, libre à ${joursLibres().get(RDV.j).map(heureDe).join(', ')}.`] : []),
    ...motsVus(comp).filter((t) => !/@/.test(t)),
  ];
}
/* null : rien de particulier, il est debout et il attend. retour : le bouton qui y ramène, une fois qu'il a répondu */
function sousLesYeux() {
  const g = gde(L.id),
    la = comp.classList.contains('in'),
    rend = (ou, mots, retour) => ({ ou, lu: mots.join('\n').slice(0, LU_MAX), retour }),
    numero = (g) => PROJETS.findIndex((p) => p.t === g.t);
  if (L.genre === 'fiche' && !L.sort) {
    if (L.id === 'resume') return null; // son projet à lui : voir atelier.js
    const z = comp.querySelector('.defile') || comp,
      mots = la ? (L.id === 'rdv' ? motsRdv() : motsVus(z)) : [];
    if (g?.jeu) return rend('tetris', mots, ['Revenir au Tetris', g.id]);
    if (g?.q) return rend('projet:' + numero(g), mots, ['Revenir à ' + g.t, g.id]);
    if (g?.jalons) return rend('parcours:' + lue, mots, ['Revenir à son parcours', g.id]);
    if (L.id === 'rdv') return rend('contact', mots, ['Revenir au calendrier', 'rdv']);
    return mots.length ? rend('page', mots) : null;
  }
  if (L.id) return null; // sa réponse, en lettres géantes : elle est déjà dans les derniers échanges
  if (vue === 'projets' && scene === 'atelier') {
    const e = etape(),
      dit = $('dire').classList.contains('in') ? [$('dire').innerText.replace(/\s+/g, ' ')] : [],
      ici = 'etape:' + e.j; // voir agir()
    if (e.noir) return rend('bout', dit, ['Revenir aux projets', ici]);
    return rend(e.jeu ? 'tetris' : 'tunnel:' + numero(e), [e.t + (e.etat ? ` (${e.etat})` : ''), e.adr, e.q, ...dit].filter(Boolean), ['Revenir à ' + e.t, ici]);
  }
  return null;
}
/* et si on enchaîne ? « Et ensuite ? », devant sa réponse, parle toujours de la carte d'où on est parti : elle n'est plus à l'écran (ici : faux), mais le fil tient jusqu'à ce qu'on fasse autre chose */
let lisait = null;
function deQuoiOnParle() {
  const la = sousLesYeux();
  return (lisait = la ? { ...la, ici: true } : L.genre === 'mot' && lisait ? { ...lisait, ici: false } : null);
}
/* le projet dont parle ce qu'on lit : sa carte, sa fenêtre dans le tunnel, ou l'étape de son parcours qui y mène. -1 : aucun */
function projetVu(vu) {
  const [k, i] = (vu?.ou || '').split(':');
  if (k === 'projet' || k === 'tunnel') return +i;
  return k === 'parcours' ? PROJETS.findIndex((p) => p.t === PARCOURS[i]?.projet) : -1;
}
/* ces sujets-là parlent de ce qu'on lit : devant UniCSE, « quels outils ? », ce sont ceux d'UniCSE. Dès qu'on dit « ses » ou « Ahmet », ce sont les siens.
   Rend vrai si la réponse toute faite du site tomberait à côté */
const DE_LA_CARTE = new Set('outils projets combien tarif date lieu habite qui code methode motif age reponse42'.split(' ')),
  UN_MOT = /^(et )?(le |la |les |l.)?(projet|problemes?|soucis?|idees?|besoins?|difficultes?|galeres?|defis?|challenges?|demande|mission|prestation|proposition)\W*$/,
  D_ELLE = /^(et )?(quand|(quel |le |un )?(poste|stage|metier|diplome))\W*$/; // devant le calendrier, « quand » et « un stage » parlent du rendez-vous
function parleDeCeQuOnLit(r, q, vu) {
  const t = plat(q);
  if (!vu) return false;
  if (vu.ou !== 'contact' && D_ELLE.test(t)) return true;
  if (r.id === 'probleme') return vu.ou !== 'contact' && vu.ou !== 'bout' && UN_MOT.test(t); // « j'ai un projet », « collaborer » : ça parle de lui
  if (!DE_LA_CARTE.has(r.id) || /\b(ses|son|sa|ahmet|tous|toutes|tu|toi|ton|ta|tes|vous|votre)\b/.test(t)) return false;
  if (r.id === 'projets') return !/projet|realisation|travaux|portfolio|creation/.test(t);
  if (r.id === 'reponse42') return vu.ou.startsWith('parcours'); // devant son parcours, 42 est son école
  return true;
}
/* « ses études », devant son parcours : la réponse écrite rouvrirait la carte qu'il est en train de lire */
const dejaLa = (rep, vu) => !!vu?.ici && !!rep.ouvre && rep.ouvre !== 'rdv' && rep.ouvre === vu.retour?.[1];
/* « quels outils ? », devant un projet : la réponse est écrite, inutile d'attendre l'IA */
function outilsVus(r, q, vu) {
  const p = r.id === 'outils' && parleDeCeQuOnLit(r, q, vu) && PROJETS[projetVu(vu)];
  if (!p?.avec) return null;
  const l = [...p.avec],
    fin = l.pop();
  return { v: 'Les outils', d: `Pour ${p.t}, ${l.length ? l.join(', ') + ' et ' : ''}${fin}.`, act: [vu.retour] };
}
/* il a répondu : un bouton ramène à ce qu'on lisait, à la même ligne. Sauf si sa réponse en propose un meilleur */
function avecRetour(rep, vu) {
  if (!vu?.retour || rep.v == null) return rep;
  const [un] = rep.act || [];
  return !un || un[1] === vu.retour[1] ? { ...rep, act: [vu.retour] } : rep;
}
/* la ligne où il en était dans sa carte : en y revenant après une question, on la retrouve */
const LIGNE = { id: '', y: 0 };
const noterLigne = () => Object.assign(LIGNE, { id: L.genre === 'fiche' ? L.id : '', y: comp.querySelector('.defile')?.scrollTop || 0 });
function retrouverLigne(d, id) {
  if (d && LIGNE.id === id && LIGNE.y > 4) d.scrollTop = LIGNE.y;
  LIGNE.id = '';
}
