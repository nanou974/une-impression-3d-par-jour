# Une impression 3D par jour

Chaque jour, une petite impression 3D utile (1 à 3 h), imprimée pour de vrai et présentée comme une fiche recette.

Site statique publié avec GitHub Pages, sans étape de build : `index.html`, `style.css`, `app.js` et les données dans `jours.json`.

## Ajouter un jour

Ajouter une entrée dans `jours.json` > `jours` :

```json
{
  "date": "2026-12-14",
  "titre": "Clip de sac à fermeture rapide",
  "utilite": "Pourquoi c'est utile, en une phrase.",
  "lien": "https://makerworld.com/...",
  "source": "MakerWorld",
  "createur": "Nom du créateur",
  "licence": "CC BY",
  "matiere": "PETG",
  "temps_estime": "1 h 30",
  "temps_final": null,
  "difficulte": 2,
  "reglages": ["Couche 0,2 mm", "Remplissage 20 %", "Sans supports"],
  "photos": []
}
```

- Tant que `photos` est vide, la fiche affiche « En cours d'impression » et un message humoristique sur l'état de l'imprimante.
- Quand les photos arrivent : les mettre dans `photos/AAAA-MM-JJ-1.jpg` (redimensionnées à 1600 px max), remplir `photos` et `temps_final`, ajuster `difficulte`.
- Une entrée dont la date est dans le futur n'est pas affichée avant son jour.
- Ne jamais copier les fichiers ni les images du créateur : seulement le lien vers sa page et nos propres photos.
