#!/usr/bin/env python3
"""Assemble src/ en une seule page, index.html, sans rien à installer : python3 construire.py"""
import base64, json, re
from pathlib import Path

ICI = Path(__file__).resolve().parent
SRC = ICI / 'src'
# L'ordre compte : chaque fichier s'appuie sur ceux d'avant.
CODE = ['contenu', 'cerveau', 'images', 'ambiance', 'gl', 'shaders', 'corps', 'mots', 'verre', 'son', 'code', 'chargement', 'scene', 'finesse', 'ui', 'dialogue', 'fin']
LUMIERES = {'f': 'fenetre', 'l': 'lampe', 'e': 'ecran'}
b64 = lambda f: base64.b64encode(f.read_bytes()).decode()


def images():
    """La chambre : trois points de vue (a ordinateur, p téléphone, b devant l'écran), trois lumières chacun."""
    d = {v + k: 'data:image/webp;base64,' + b64(f) for v in 'abp' for k, n in LUMIERES.items()
         if (f := SRC / 'images' / f'{v}_{n}.webp').exists()}
    return 'const PLAQUES=' + json.dumps(d) + ';'


GENERES = {'images': images, 'ambiance': lambda: 'const AMBIANCE=' + json.dumps(b64(SRC / 'sons' / 'ambiance.mp3')) + ';'}
page = (SRC / 'page.html').read_text('utf-8')
for cle, graisse in (('5', 500), ('7', 700), ('8', 800)):
    page = page.replace(f'@@F{cle}@@', b64(SRC / 'polices' / f'syne-{graisse}.woff2'))
page = page.replace('@@FT@@', b64(SRC / 'polices' / 'titan-one.woff2'))
code = '\n'.join(GENERES[n]() if n in GENERES else (SRC / f'{n}.js').read_text('utf-8') for n in CODE)
page = page.replace('@@CODE@@', code)
(ICI / 'index.html').write_text(page, 'utf-8')

# Les mêmes textes pour l'IA du chat, qui tourne sur le serveur : voir api/chat.mjs
contenu = (SRC / 'contenu.js').read_text('utf-8')
noms = re.findall(r'^(?:const |  )([A-Z][A-Z_]*) =', contenu, re.M)
(ICI / 'serveur' / 'contenu.mjs').write_text(
    '/* Fabriqué par construire.py à partir de src/contenu.js : ne pas modifier ici. */\n'
    + contenu + f"\nexport {{ {', '.join(noms)} }};\n", 'utf-8')
print(f'index.html : {len(page) // 1024} Ko')
