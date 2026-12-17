# Portfolio v2 — Fanojotiana R.

Nouvelle version du portfolio, dans la direction artistique d'[ASTRA](https://astra-nine-pink.vercel.app) : React, React Three Fiber, GSAP, Tailwind CSS.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build
```

## Pages

| Route | Contenu |
|---|---|
| `/` | Planète 3D, rôle, présentation, accès rapide aux sections |
| `/projets` | Projets coup de cœur (grand format), professionnels et personnels (liste avec aperçu), fiche détaillée |
| `/stack` | Technologies en orbite 3D + liste par catégorie |
| `/parcours` | Profil, expériences et formations sur une trajectoire |
| `/contact` | Services, coordonnées, formulaire EmailJS |

## Contenu

Tout le texte vient de `src/data/portfolio.js`, copié du portfolio v1 (même structure) : modifier ce fichier suffit pour mettre le site à jour. Les images sont dans `public/images/`.

## Accessibilité & performance

Réglage « Animations » (suit `prefers-reduced-motion`), « Qualité allégée » automatique sur les appareils modestes, navigation clavier complète, repli statique sans WebGL.
