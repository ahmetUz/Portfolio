/* ================= L'AGENDA DU SITE =================
   À coller dans script.google.com : les étapes sont dans le README, « Les rendez-vous ».
   Il lit les événements « Dispo » de l'agenda, et y place les rendez-vous pris sur le site.
   Il vous envoie aussi par mail les projets qu'un visiteur a racontés au personnage.

   Ouvrir des créneaux : créer un événement « Dispo » dans Google Agenda, une fois ou chaque semaine.
   En fermer : supprimer « Dispo », ou poser n'importe quel autre événement par-dessus. */

const TITRE = 'Échange avec Ahmet Uzun'; // le nom du rendez-vous, pour vous et pour le visiteur
const DUREE = 30; // minutes
const PREAVIS = 4; // heures : on ne peut pas réserver au dernier moment
const HORIZON = 45; // jours : jusqu'où on voit vos dispos
const JOURNEE = ['09:00', '18:00']; // ce que vaut un « Dispo » posé sur toute la journée
const MAX = 10; // rendez-vous pris en 24 heures, au plus : contre les abus
const PROJETS_MAX = 10; // et projets reçus en six heures

const MIN = 60 * 1000,
  SEMAINE = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'],
  MOIS = 'janvier février mars avril mai juin juillet août septembre octobre novembre décembre'.split(' ');

/* les moments libres, et les rendez-vous déjà pris par le site */
function lire() {
  const t0 = Date.now(),
    d = DUREE * MIN,
    ouverts = [],
    occupes = [],
    pris = [],
    libres = {};
  for (const e of CalendarApp.getDefaultCalendar().getEvents(new Date(t0), new Date(t0 + HORIZON * 1440 * MIN))) {
    const de = e.getStartTime().getTime(),
      a = e.getEndTime().getTime();
    if (/^\s*dispo(s|nib\S*)?\b/i.test(e.getTitle())) {
      ouverts.push(...(e.isAllDayEvent() ? journees(e) : [[de, a]]));
      continue;
    }
    if (e.getTitle() === TITRE) pris.push(e);
    // un événement marqué « Disponible », ou refusé, ne prend pas de place
    if (e.getTransparency() === CalendarApp.EventTransparency.TRANSPARENT) continue;
    if (e.getMyStatus() === CalendarApp.GuestStatus.NO) continue;
    occupes.push([de, a]);
  }
  for (const [de, a] of ouverts)
    for (let t = de; t + d <= a; t += d)
      if (t >= t0 + PREAVIS * 60 * MIN && !occupes.some(([x, y]) => t < y && t + d > x)) libres[t] = true;
  return { libres: Object.keys(libres).map(Number).sort((x, y) => x - y), pris };
}

/* un « Dispo » posé sur une journée entière, ou sur plusieurs */
function journees(e) {
  const J = [],
    fin = e.getAllDayEndDate();
  for (const d = e.getAllDayStartDate(); d < fin; d.setDate(d.getDate() + 1)) {
    const j = Utilities.formatDate(d, Session.getScriptTimeZone(), 'yyyy-MM-dd');
    J.push(JOURNEE.map((h) => Utilities.parseDate(j + ' ' + h, fuseau(), 'yyyy-MM-dd HH:mm').getTime()));
  }
  return J;
}

function reserver(r) {
  const verrou = LockService.getScriptLock();
  verrou.waitLock(15000); // deux visiteurs en même temps passent l'un après l'autre
  try {
    const t = Number(r.debut),
      mail = String(r.mail),
      mot = String(r.mot || '').trim(),
      { libres, pris } = lire(),
      hier = Date.now() - 1440 * MIN;
    if (!libres.includes(t)) return { erreur: 'pris' };
    if (
      pris.filter((e) => e.getDateCreated().getTime() > hier).length >= MAX ||
      pris.filter((e) => e.getGuestByEmail(mail)).length >= 2
    )
      return { erreur: 'trop' };
    poser(t, mail, mot);
    prevenir(t, mail, mot);
    return { ok: true };
  } finally {
    verrou.releaseLock();
  }
}

/* le rendez-vous : le visiteur reçoit l'invitation par mail, avec un lien Google Meet */
function poser(t, mail, mot) {
  const de = new Date(t),
    a = new Date(t + DUREE * MIN),
    meet = typeof Calendar !== 'undefined', // le service « Google Calendar API » est ajouté
    texte = [
      mot && 'Votre message\n« ' + mot + ' »',
      !meet && 'Ahmet enverra le lien de l’appel avant le rendez-vous.',
      'Un empêchement ? Il suffit de répondre à cette invitation.',
    ]
      .filter(Boolean)
      .join('\n\n');
  if (!meet)
    return CalendarApp.getDefaultCalendar().createEvent(TITRE, de, a, {
      description: texte,
      guests: mail,
      sendInvites: true,
    });
  Calendar.Events.insert(
    {
      summary: TITRE,
      description: texte,
      start: { dateTime: de.toISOString() },
      end: { dateTime: a.toISOString() },
      attendees: [{ email: mail }],
      conferenceData: {
        createRequest: {
          requestId: Utilities.getUuid(),
          conferenceSolutionKey: { type: 'hangoutsMeet' },
        },
      },
    },
    'primary',
    { conferenceDataVersion: 1, sendUpdates: 'all' },
  );
}

/* vous êtes prévenu par mail ; y répondre écrit au visiteur */
function prevenir(t, mail, mot) {
  try {
    MailApp.sendEmail(
      Session.getEffectiveUser().getEmail(),
      'Nouveau rendez-vous ' + quand(t),
      mail + ' a réservé ' + quand(t) + '.\n\n' + (mot ? 'Son message\n« ' + mot + ' »' : 'Pas de message.'),
      { replyTo: mail },
    );
  } catch (e) {
    console.error(e); // le rendez-vous, lui, est bien pris
  }
}

/* un projet raconté sur le site : il vous arrive par mail, et y répondre écrit au visiteur */
function transmettre(r) {
  const verrou = LockService.getScriptLock();
  verrou.waitLock(15000);
  try {
    const mail = String(r.mail || ''),
      P = (Array.isArray(r.projet) ? r.projet : []).map((t) => String(t || '').trim()),
      memoire = CacheService.getScriptCache(),
      n = Number(memoire.get('projets') || 0);
    if (!/^[^\s@]+@[^\s@]+$/.test(mail) || !P.some(Boolean)) return { erreur: 'vide' };
    if (n >= PROJETS_MAX) return { erreur: 'trop' };
    MailApp.sendEmail(
      Session.getEffectiveUser().getEmail(),
      'Nouveau projet de ' + mail,
      mail +
        ' a raconté un projet sur votre portfolio.\n\n' +
        ['Situation', 'Objectif', 'Actions', 'Résultat'].map((e, i) => e.toUpperCase() + '\n' + (P[i] || 'À voir ensemble.')).join('\n\n') +
        '\n\nPour lui répondre, répondez simplement à ce mail.',
      { replyTo: mail },
    );
    memoire.put('projets', String(n + 1), 21600);
    return { ok: true };
  } finally {
    verrou.releaseLock();
  }
}

const fuseau = () => CalendarApp.getDefaultCalendar().getTimeZone();
function quand(t) {
  const f = (x) => Number(Utilities.formatDate(new Date(t), fuseau(), x)),
    m = f('mm');
  return `${SEMAINE[f('u') % 7]} ${f('d')} ${MOIS[f('M') - 1]} à ${f('H')} h${m ? ' ' + (m < 10 ? '0' : '') + m : ''}`;
}

/* le site demande ici */
function doPost(e) {
  let r;
  try {
    const d = JSON.parse(e.postData.contents);
    r = d.quoi === 'reserver' ? reserver(d) : d.quoi === 'projet' ? transmettre(d) : { creneaux: lire().libres, duree: DUREE };
  } catch (x) {
    console.error(x);
    r = { erreur: 'script' };
  }
  return ContentService.createTextOutput(JSON.stringify(r)).setMimeType(ContentService.MimeType.JSON);
}

/* pour vérifier : ouvrez l'adresse du script dans un navigateur, il dit ce qu'il voit */
function doGet() {
  const L = lire().libres;
  return ContentService.createTextOutput(
    [
      'Le script marche.',
      typeof Calendar === 'undefined'
        ? 'Lien Google Meet : non. Ajoutez le service « Google Calendar API », puis redéployez.'
        : 'Lien Google Meet : oui.',
      L.length
        ? `${L.length} créneaux libres :\n${L.map((t) => '- ' + quand(t)).join('\n')}`
        : 'Aucun créneau libre : créez un événement « Dispo » dans Google Agenda.',
    ].join('\n\n'),
  );
}
