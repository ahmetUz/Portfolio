# Ahmet Uzun

Mon portfolio. On arrive dans ma chambre, le soir, devant mon ordinateur allumé. On entre dans l'écran : les accolades deviennent des arches, les caractères deviennent de l'eau, et un géant blanc répond aux questions et montre mes projets.

## Voir la page

Ouvrir `index.html`. Tout est dans ce seul fichier : pas de serveur, pas de dépendance, aucun appel extérieur.

## Changer les textes

Tout ce qui se lit est dans `src/contenu.js` : nom, phrase d'accueil, projets, parcours, méthode, horaires, adresse mail. Ensuite :

```sh
python3 construire.py
```

La commande assemble `src/` dans `index.html`. Python 3.8 ou plus suffit, il n'y a rien à installer.

### À remplacer avant de partager

- [ ] `MAIL` : l'adresse actuelle, `vous@exemple.fr`, est fausse
- [ ] `PROJETS` : les quatre projets sont des exemples inventés
- [ ] `PARCOURS` : les trois phrases sont des consignes, pas mon parcours

## Où se trouve quoi

| Fichier | Rôle |
| --- | --- |
| `src/contenu.js` | tous les textes |
| `src/cerveau.js` | comprend les questions, fautes de frappe comprises |
| `src/dialogue.js` | les réponses et les gestes du géant |
| `src/scene.js` | la mise en scène : chambre, plongée, tunnel, projets |
| `src/corps.js`, `src/mots.js` | le corps du géant, les mots en lettres géantes |
| `src/shaders.js`, `src/verre.js` | les images : tunnel, eau, encre, barre en verre |
| `src/code.js` | le code à l'écran, sur les murs et qui tombe |
| `src/chargement.js` | le chargement : la tête qui roule sur l'écran |
| `src/gl.js` | le moteur : textures, tailles, assemblage des images |
| `src/finesse.js` | mesure la vitesse de la machine et règle la netteté |
| `src/son.js` | les bruitages, fabriqués en direct, et la boucle d'ambiance (`src/sons/`) |
| `sons/` | le script qui compose l'ambiance |
| `src/ui.js`, `src/page.html` | les boutons, les panneaux, les styles |
| `blender/` | la chambre en 3D |

Le chat fonctionne sans IA et sans réseau : les questions sont reconnues par des règles, et les réponses sont écrites d'avance.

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
