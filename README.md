# Ahmet Uzun

Mon portfolio. On arrive dans ma chambre, le soir, devant mon ordinateur allumé. On entre dans l'écran : les accolades deviennent des arches, les caractères deviennent de l'eau, et un géant blanc répond aux questions et montre mes projets.

## Voir la page

Ouvrir `index.html`. Tout est dans ce seul fichier, sans dépendance, sauf les courtes vidéos des projets, dans `films/`. Seul le chat a besoin d’un serveur, et uniquement pour les questions que ses règles ne reconnaissent pas : voir « L’IA du chat ».

## Changer les textes

Avant d'écrire, lire le mot au-dessus d'`ESPRIT`, dans `src/contenu.js` : qui est le géant, comment il parle, et pourquoi aucun texte affiché n'a de deux-points.

Tout ce qui se lit est dans `src/contenu.js` : nom, phrase d'accueil, projets, parcours, adresse mail, lien de l'agenda (les créneaux, eux, se règlent dans Google Agenda). Ensuite :

```sh
python3 construire.py
```

La commande assemble `src/` dans `index.html` et recopie les textes pour l’IA dans `serveur/contenu.mjs`. Python 3.8 ou plus suffit, il n'y a rien à installer.

### Ajouter un projet

1. Dans `src/contenu.js`, copier un bloc de `PROJETS` et le remplir. Chaque champ est expliqué au-dessus de la liste.
2. Poser une capture du site dans `src/images/projets/`, avec le nom écrit dans `img` : `unicse.webp`, par exemple. Format paysage, 960 pixels de large, moins de 120 Ko. Sans capture, la fenêtre montre le nom du projet.
3. S'il y a une animation à montrer, poser une vidéo muette de quelques secondes dans `films/` (MP4 H.264, 832 × 520, moins de 500 Ko) et l'indiquer dans `film`. Elle n'est chargée qu'à l'ouverture de la fenêtre.
4. Lancer `python3 construire.py`.

La fenêtre, la carte, la version texte et l’IA du chat se mettent à jour toutes seules. Ce que le chat doit savoir sans que la carte le montre (le poste, l'accès, un détail) va dans `aussi`.

Les projets se suivent dans le tunnel, dans l'ordre de la liste, et l'étoile (« Collaborer ») ferme toujours la marche. On fait défiler, à la molette, au doigt ou avec les flèches : la tête du géant glisse sur l'eau jusqu'au projet suivant, et sa goutte s'ouvre en fenêtre. « Projets » commence toujours par le premier de la liste ; tant qu'il n'y est pas arrivé, un geste le fait aller plus vite, mais ne le saute pas. Un clic ouvre la carte. Il n'y a pas de limite au nombre de projets : tout est dans `src/traversee.js`. Reculer encore devant le premier projet ramène au géant ; avancer depuis lui ramène aux projets.

### Ajouter une étape au parcours

Dans `src/contenu.js`, copier un bloc de `PARCOURS` et le remplir. Les étapes se suivent de la plus récente à la plus ancienne.

Quand une étape a son projet, son `accroche` s'écrit en gros au-dessus du bouton « Voir … », comme un titre de vidéo : elle doit donner envie de cliquer. La version texte et le chat gardent la phrase simple, dans `d`.

À gauche, la sculpture change à chaque étape. Si l'étape correspond à un projet, écrire son nom dans `projet` : elle prend sa sculpture et ses couleurs, et un bouton ouvre sa carte. Sinon, choisir une sculpture dans la liste écrite au-dessus de `PARCOURS`. Pour en modeler une nouvelle, l'ajouter dans `forme()`, dans `src/shaders.js`.

Lancer ensuite `python3 construire.py`. La version texte et l’IA du chat se mettent à jour toutes seules.

### Le premier Tetris, caché

Dans le tunnel, une petite goutte sombre se cache à gauche, à moitié dans l'eau ; un éclat de couleur la trahit de temps en temps. On la touche (ou on écrit « tetris », « on joue ? », « un secret » dans le chat) : le géant attrape le bord droit de l'écran et tourne la vue, plonge, nage jusqu'à la goutte, qui devient un portail. On remonte alors jusqu'au tout premier projet d'Ahmet : des carrés de couleur s'empilent, forment un écran géant, et il est jouable. Autour, un vieux tunnel de briques, où le code de son jeu est gravé.

- Ses phrases, la date et le code qu'on lit sur les murs sont dans `PREMIER`, dans `src/contenu.js`. La date y est écrite deux fois : `quand` et `arrivee` ; si l'année change, corriger aussi `an`.
- Tant qu'on n'est pas entré dans le portail, « Annuler » en haut à gauche (ou Échap) ramène au tunnel : `annulerPasse()`, dans `src/passe.js`.
- Au clavier : les flèches, Entrée pour commencer, Échap pour la pause. Au doigt : quatre boutons.
- Le jeu suit l'original à la lettre, petits défauts compris. Le record à battre est celui de sa mère (`RECORD`, dans `src/tetris.js`) ; celui d'un visiteur reste dans son navigateur.
- Le tunnel de briques est un programme à part (`FVOUTE`, dans `src/passe.js`), préparé après l'ouverture de la page. S'il n'est pas prêt, on garde le tunnel de pierre.
- Une fois trouvé, il ne se cache plus : au retour, la goutte sort de l'eau et rejoint « Projets », avant-dernière, avec sa fenêtre, sa carte et sa sculpture. Un bouton « Jouer » y ouvre le portail tout de suite, et on revient au même endroit en quittant. Tout est dans `src/trouvaille.js` ; ses textes sont dans `TROUVE`, dans `src/contenu.js`. Son film (`films/tetris.mp4`) vient d'une vraie partie.
- C'est le navigateur du visiteur qui s'en souvient (`localStorage`, clé `trouve`). Pour le cacher à nouveau, dans la console : `localStorage.removeItem('trouve')`, puis recharger. Une fenêtre privée fait pareil.
- La musique est écrite note par note dans `VALSE`, dans `src/passe.js`. Aucun fichier son en plus.

### Ne pas toucher au programme du géant sans essayer sur un iPhone

Le programme qui dessine le géant (`FETR`, dans `src/shaders.js`) est à la limite de ce qu'un iPhone ou un Mac sait préparer. Une seule variable ajoutée l'a fait disparaître : on ne voyait plus que son reflet, et Chrome coupait la 3D. Les cartes graphiques simulées ne le montrent pas. Pour changer sa forme, passer par `etats()` dans `src/corps.js`.

### Garder un chargement rapide sous Windows

Windows traduit chaque programme graphique pour DirectX, et recopie une forme à chaque endroit du code qui la mesure. Avec plusieurs endroits, un vieux portable mettait trois minutes à charger. Sous Windows, le géant et les sculptures ont donc leur propre boucle, où tout se mesure au même endroit : `MARCHE_DX` dans `src/shaders.js`, `SCU_MARCHE_DX` dans `src/sculptures.js`.

- Une nouvelle sculpture s'ajoute comme d'habitude, dans `forme()` ou `sculpture()` : les deux versions la partagent.
- Un changement dans `MARCHE`, `MESURES` ou `SCU_MARCHE` est à reporter dans la version Windows. Ne jamais y appeler `tout()` une deuxième fois.

### Changer ce que le chat sait d'Ahmet

Dans `src/contenu.js`, `SUR_LUI` contient son âge (à changer à chaque anniversaire), son lieu, ses langues, son permis, sa situation et ses liens. `OUTILS` contient tout ce qu'il maîtrise, par famille. Son statut, son salaire et son numéro n'y sont pas : le chat renvoie vers un rendez-vous ou un mail.

### Changer les questions sur le projet d'un visiteur

Quand on touche « Collaboration », ou « Collaborer » au bout des projets, le géant demande ce qui nous amène. Écrire « projet », « problème », « travailler ensemble » ou un mot proche fait pareil : les mots reconnus sont dans `src/cerveau.js`, autour de `aPeineDit`. Si on lui a déjà raconté quelque chose dans le chat, il demande seulement s'il peut continuer.

- Un projet à lancer, un outil à améliorer : il se met en quatre. Un petit par étape : la situation, le problème, l'impact, le résultat.
- Un renfort dans l'équipe : deux questions, puis le calendrier s'ouvre. Les réponses sont déjà dans le message du rendez-vous.

Tout est dans `ATELIER`, dans `src/contenu.js` :

- Une question se comprend du premier coup, et n'en pose qu'une. On demande au visiteur ce qu'il sait par cœur : de quel projet il s'agit, jamais comment le construire.
- `ouvre` : la première question et ses trois boutons. `renfort` : les questions de celui qui cherche quelqu'un.
- `etapes` : le nom, l'outil, la couleur, la question, son exemple et ses boutons. `outil` : la même étape, quand il vient améliorer quelque chose qui existe déjà. Avec l'IA, ces questions servent à commencer ; les suivantes, elle les pose avec les mots du visiteur, en suivant `serveur/atelier.mjs`.
- `rapides` : les deux questions de la fin, le délai et le budget, avec leurs boutons. C'est là qu'on change les fourchettes.
- Le mail : d'abord le résumé, étape par étape, où l'IA a remis au propre ce que le visiteur a écrit. Puis ses réponses exactes, avec la question à laquelle il répondait. Il est écrit dans `api/projet.mjs`.
- Pour essayer sans IA : ouvrir la page sur son ordinateur.

### Comment le géant réagit

Il obéit au dernier ordre : une nouvelle demande arrête la précédente, et il repart de la forme qu'il a. Il ne reprend sa pose que si on le lui demande (« Fermer » sur une carte, la flèche du haut, ou un toucher à côté). Une réaction qui dure commence donc par `occuper()`, et tout ce qu'elle programme avec `anim` ou `apres` s'arrête avec `couper()` : voir `src/scene.js`.

Il bouge sans à-coup. Tout ce qui s'ouvre met environ une seconde et demie : les durées se règlent sur `GOUTTE`, et `ALLURE.pose` presse ou ralentit tout d'un coup, dans le même fichier. Un clic à côté pendant qu'il bouge ne change rien. Les deux longues scènes, la plongée et le voyage vers le premier Tetris, ont un bouton « Passer » : on file vers la lumière au bout du tunnel, elle éblouit, et on ressort devant lui. Voir `src/passer.js`.

« Retour » ramène à l'écran d'avant, un par un, jusqu'à la chambre, comme la flèche du navigateur : une carte, une réponse du chat, les projets. Tout est dans `src/retour.js`. Le nom en haut, lui, ramène au repos, puis à la chambre.

Ses expressions sont dans `HUMEURS`, toujours dans `src/scene.js`.

Ses gestes (danser, éternuer, plonger...) sont dans `GESTES`, dans `src/dialogue.js`. `faire(geste)` en lance un ; `cesser()` l'arrête au milieu et le remet droit, d'où qu'il soit. Un geste qui change autre chose que lui, la lumière par exemple, dit dans `GESTE.fin` comment la remettre. Pour un mouvement, on donne ses poses et leur instant, et il ralentit à chacune :

```js
poses('hoche', [0, 0], [0.7, 0.26], [2.7, 0.26], [3.5, 0]); // il baisse la tête, attend deux secondes, et la relève
```

`penche` incline sa tête, `hoche` la baisse, `tourne` la tourne, `oy` le fait monter ou descendre, `fermerYeux(a, b)` lui ferme les yeux de a à b.

Rien chez lui ne part ni ne s'arrête d'un coup : dans `vivre()` (`src/corps.js`), chaque chose garde sa vitesse. `doux` et `amortir` la mènent au but sans le dépasser, `flotte` la laisse dépasser un peu : c'est pour les éclats de sa couronne. Ses yeux arrivent avant sa tête, et ils ne restent jamais tout à fait immobiles : `vivreYeux()`, dans `src/scene.js`.

## Où se trouve quoi

| Fichier | Rôle |
| --- | --- |
| `src/contenu.js` | tous les textes |
| `src/cerveau.js` | comprend les questions, fautes de frappe comprises |
| `src/dialogue.js` | les réponses et les gestes du géant |
| `src/suites.js` | les questions proposées sous la barre, après chaque réponse, et l'humeur du géant |
| `src/scene.js` | la mise en scène : chambre, plongée, tunnel |
| `src/molette.js` | la molette et le pavé tactile : il regroupe leurs mouvements en gestes, et reconnaît l'élan qui continue une fois les doigts levés. Un geste, une étape |
| `src/traversee.js` | les projets l'un derrière l'autre dans le tunnel, et le défilement |
| `src/passe.js` | la cachette : la main, la goutte bizarre, le portail, le tunnel vers le passé, l'écran géant, la petite valse |
| `src/trouvaille.js` | ce que devient le Tetris une fois trouvé : sa place dans « Projets », sa sculpture, le raccourci pour rejouer |
| `src/tetris.js` | son premier Tetris, traduit du C fonction par fonction, et son dessin |
| `src/feuilleter.js` | d'une carte de projet à l'autre : les pastilles « Précédent » et « Suivant », et le défilement au bout de la carte |
| `src/lecture.js` | ce que le visiteur a sous les yeux quand il pose une question, et le bouton pour y revenir |
| `src/remplir.js` | écrire son mail, son message ou « réserve » dans la barre remplit le formulaire ; rien n'en part vers l'IA |
| `src/sculptures.js` | la sculpture de chaque projet : ses formes, où elle se tient, et ce qu'elle fait quand on la touche |
| `src/retour.js` | « Retour » : la pile des écrans, et l'historique du navigateur |
| `src/corps.js`, `src/mots.js` | le corps du géant, les mots en lettres géantes |
| `src/shaders.js`, `src/verre.js` | les images : tunnel, eau, encre, barre en verre |
| `src/code.js` | le code à l'écran, sur les murs et qui tombe |
| `src/chargement.js` | le chargement : la tête qui roule sur l'écran |
| `src/gl.js` | le moteur : textures, tailles, assemblage des images |
| `src/finesse.js` | mesure la vitesse de la machine et règle la netteté |
| `src/son.js` | les bruitages, fabriqués en direct, et la boucle d'ambiance (`src/sons/`) |
| `api/chat.mjs` | l’IA du chat, côté serveur : la clé, les limites, la relecture |
| `serveur/consignes.mjs` | ce que l’IA sait et a le droit de dire |
| `serveur/ecran.mjs` | ce que l’IA apprend de l’écran du visiteur, vérifié |
| `sons/` | le script qui compose l'ambiance |
| `src/apercus.js` | ce qu'on voit dans la fenêtre d'un projet |
| `src/ui.js`, `src/page.html` | les boutons, les panneaux, les styles. Une règle pour les boutons : du verre sur ce qu'on touche, de l'uni sous ce qu'on lit et ce qu'on écrit, un seul bouton en verre par carte ou par réponse, et jamais deux barres de verre l'une contre l'autre. Le bouton d'une réponse a la couleur de la peinture ; devant les projets, il est blanc, comme « Ouvrir ». Sur un téléphone, les pages, le son et la version texte sont dans le menu, en haut : `ouvrirMenu()` |
| `blender/` | la chambre en 3D |
| `favicon.svg`, `favicon.ico`, `apple-touch-icon.png` | l'icône de l'onglet et de l'écran d'accueil |
| `partage.jpg` | l'image de l'aperçu quand on partage le lien ; ses balises `og:` sont en haut de `src/page.html`, avec l'adresse du site |
| `vercel.json` | l'ancienne adresse, portfolioauzun.vercel.app, renvoie vers www.ahmetuzun.dev (sauf `/api`, pour les pages encore ouvertes) |
| `robots.txt`, `sitemap.xml` | pour les moteurs de recherche. L'adresse du site est écrite dans ces trois fichiers et en haut de `src/page.html` : si elle change, les changer tous |

## L’IA du chat

Qui répond à un message ?

1. **Évident** (« danse », « ses projets », « 12 × 7 », un bouton du site) : les règles de `src/cerveau.js`, tout de suite, avec une réponse écrite d’avance.
2. **Tout le reste** : la page demande à `/api/chat`, une fonction Vercel sans framework. Claude Haiku lit la phrase et choisit une réponse toute faite, répond lui-même, ou dit qu’il ne sait pas. Il décide lui-même s’il doit réfléchir avant (`reflechir`, dans `api/chat.mjs`). Dans l’atelier aussi, pour trouver une question qui montre qu’il a écouté.
3. **IA absente, lente ou en panne** : les règles reprennent la main.

Devant une carte, son parcours, le calendrier ou la fenêtre d'un projet, la question part avec ce que le visiteur peut lire à cet instant : « c'était quand ? », « et avant ? » se comprennent. Après la réponse, un bouton ramène à la même ligne de la carte. Dire « ses outils » ou « Ahmet » suffit pour parler de lui en général. Ce que le visiteur écrit dans un formulaire ne part jamais. Tout est dans `src/lecture.js` et `serveur/ecran.mjs`.

La liste des réponses parmi lesquelles il choisit est dans `serveur/consignes.mjs`. Ce qui compte comme évident est dans `evident()`, dans `src/dialogue.js`. Un mot-clé ne suffit pas : si un mot de la phrase reste inexpliqué (« quelle langue il préfère »), elle va à l'IA. Voir `resteAComprendre()`, dans `src/cerveau.js`.

Après chaque réponse, la barre propose la suite. Pour une réponse écrite d'avance, les questions sont dans `SUITES`, dans `src/suites.js`, et l'humeur du géant dans `HUMEUR_DE`. Quand Claude répond lui-même, il choisit les deux. Une réponse n'a qu'un bouton, sa première action (`act`) : la deuxième passe dans ces questions, et rien n'y est dit deux fois.

Pour l’activer sur Vercel :

1. **Settings > Environment Variables** : ajouter `ANTHROPIC_API_KEY`, puis redéployer. La clé ne va jamais dans le code.
2. **Firewall** : ajouter une règle *Rate Limit* sur le chemin `/api/chat`, par adresse IP, 10 requêtes par 60 secondes. Les compteurs de `api/chat.mjs` ne sont qu’un premier frein : ils repartent à zéro avec chaque instance.
3. **Console Claude** : fixer un plafond de dépense mensuel.

Pour comprendre « et pour Nesil ? », la page envoie aussi les quatre derniers échanges. Ils ne sont enregistrés nulle part par le site : ils s'effacent quand on quitte la page.

Les garde-fous sont tous sur le serveur : même site seulement, 240 caractères, limites par visiteur, faits tirés de `src/contenu.js`, et réponse relue avant l’envoi (ni lien, ni adresse, ni numéro de téléphone, ni prix absent du site).

## Contact et les rendez-vous

La carte « Contact » montre le mail d'Ahmet, avec un bouton pour le copier, puis un Meet à réserver. Le visiteur choisit un jour parmi les jours libres, puis une heure, laisse son mail, et c'est réservé : l'événement se pose dans Google Agenda avec son mot et un lien Meet, il reçoit l'invitation, et Ahmet un mail.

Il peut aussi le dire dans le chat : « le 12 janvier à 16 h 30 », « mardi », « la semaine prochaine ». Le géant choisit alors le moment lui-même, ou propose le plus proche. C'est `quand()`, dans `src/cerveau.js`, qui comprend les dates, et `viser()`, dans `src/rdv.js`, qui choisit.

Les jours libres sont sur une ligne qu'on fait glisser, et les heures du jour choisi dessous : `calendrier()`, dans `src/rdv.js`. Une fois l'heure choisie, le mail et le message prennent leur place ; « Changer d'heure » ou « Retour » ramène aux jours.

Quand la carte manque de place, tout se rapproche : voir `serre`, dans `mesure()` (`src/ui.js`).

Ouvrir des créneaux : créer un événement « Dispo » dans Google Agenda, une fois ou chaque semaine. Il est découpé en demi-heures. Tout autre événement posé par-dessus ferme les créneaux qu'il touche.

Trois morceaux : `src/rdv.js` (le panneau), `api/rdv.mjs` (le serveur), `agenda/Code.gs` (le script, dans le compte Google).

Pour le brancher :

1. Sur script.google.com, créer un projet et remplacer tout le code par celui de `agenda/Code.gs`.
2. À gauche, **Services > +**, ajouter **Google Calendar API** : c'est ce qui crée les liens Meet.
3. **Déployer > Nouveau déploiement > Application Web**, exécutée en tant que soi, accessible à tout le monde. Copier l'adresse, qui finit par `/exec`.
4. L'ouvrir dans un navigateur : elle liste les créneaux libres.
5. Sur Vercel, ajouter `AGENDA_SCRIPT` avec cette adresse, puis redéployer. Elle ne va jamais dans le code.

Si `agenda/Code.gs` change : recoller le code, puis **Déployer > Gérer les déploiements**, le crayon, **Nouvelle version**. L'adresse reste la même. « Nouveau déploiement » en crée une autre, à remettre dans `AGENDA_SCRIPT`.

Le même script envoie à Ahmet, par mail, les projets racontés au géant. Le texte du mail est écrit par le site (`api/projet.mjs`) : changer une question ne demande pas de toucher au script.

Sans `AGENDA_SCRIPT`, ou si l'agenda ne répond pas, le panneau montre la page Google Agenda (`AGENDA_CADRE`, dans `src/contenu.js`).

## Refaire la chambre

La chambre est modélisée par un script et rendue avec Blender. Une fois `pip install bpy numpy opencv-python` fait :

```sh
cd blender
python3 chambre.py vue=a l=2200 s=32   # ordinateur
python3 chambre.py vue=p l=1000 s=48   # téléphone
python3 chambre.py vue=b l=1400 s=48   # devant l'écran, pour la plongée
python3 images.py                      # range les rendus dans src/images
cd .. && python3 construire.py
```

Compter plusieurs minutes par vue sans carte graphique.

## Polices

[Syne](https://gitlab.com/bonjour-monde/fonderie/syne-typeface), sous licence SIL Open Font License (`src/polices/LICENCE-Syne.txt`).

[Titan One](https://fonts.google.com/specimen/Titan+One) pour les lettres géantes, sous la même licence (`src/polices/LICENCE-Titan-One.txt`).
