"""Range les rendus de la chambre en images légères, dans src/images.

Chaque lumière (fenêtre, lampe, écran) est gardée à part : la page les mélange selon l'heure du visiteur.
Une lumière L est écrite s = (L / (1 + L)) ^ (1 / 2,2), pour garder du détail dans le sombre.
"""
import os

import cv2
import numpy as np

ICI = os.path.dirname(os.path.abspath(__file__))
RENDUS, SORTIE = os.path.join(ICI, 'rendus'), os.path.join(ICI, '..', 'src', 'images')
QUALITE = {'a': 80, 'b': 74, 'p': 80}

for vue, q in QUALITE.items():
    for lumiere in ('fenetre', 'lampe', 'ecran'):
        source = os.path.join(RENDUS, f'{vue}_{lumiere}.npy')
        if not os.path.exists(source):
            continue
        clair = np.clip(np.load(source), 0, None)
        image = np.round((clair / (1 + clair)) ** (1 / 2.2) * 255).clip(0, 255).astype(np.uint8)[:, :, ::-1]
        if lumiere == 'ecran':  # une lueur très douce : la moitié des points suffit
            image = cv2.resize(image, None, fx=0.6, fy=0.6, interpolation=cv2.INTER_AREA)
        octets = cv2.imencode('.webp', image, [cv2.IMWRITE_WEBP_QUALITY, q])[1].tobytes()
        with open(os.path.join(SORTIE, f'{vue}_{lumiere}.webp'), 'wb') as f:
            f.write(octets)
        print(vue, lumiere, image.shape[1], 'x', image.shape[0], len(octets) // 1024, 'Ko')
