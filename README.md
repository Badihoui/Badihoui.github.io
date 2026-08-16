# Portfolio — Badihoui Kamagate

Site personnel et CV de Badihoui Kamagate, AI Engineer / Data Scientist (Abidjan, Côte d'Ivoire).

## Structure

Le site est servi depuis la **racine** du dépôt : c'est ce qu'impose un site
utilisateur GitHub Pages (`<compte>.github.io`), qui ne peut publier que la racine
d'une branche ou son dossier `docs/` — jamais un dossier arbitraire.

```
index.html                  # Page unique, sans dépendance externe
cv-badihoui-kamagate.pdf    # Copie servie du CV compilé
.nojekyll                   # Empêche Jekyll de filtrer les fichiers
assets/
├── style.css
├── app.js                  # Courbe de charge (canvas) + bascule de thème
└── fonts/                  # Gillius ADF, Go Text, Go Mono — auto-hébergées

cv/                         # Source LaTeX du CV (gabarit Awesome-CV)
├── kamagate.tex            # Fichier maître
└── cv/*.tex                # Sections incluses
```

Le dossier `docs/` contient des notes personnelles de travail et reste **hors du
dépôt** (voir `.gitignore`).

## Principes de construction

- **Zéro dépendance externe au chargement.** Aucun CDN, aucune police Google,
  aucun script tiers. Le site fonctionne hors ligne et ne fuite rien vers un tiers.
- **Polices auto-hébergées en WOFF2** (220 Ko au total, mises en cache par le
  navigateur après la première visite).
- **Pas d'étape de build.** Le HTML est servi tel quel ; il n'y a ni npm, ni
  bundler, ni générateur de site statique à maintenir.
- **Thème clair/sombre** : suit le réglage système par défaut, avec une bascule
  manuelle mémorisée en `localStorage`.
- **Accessibilité** : contraste conforme, focus visible, `prefers-reduced-motion`
  respecté (la courbe s'affiche alors d'emblée, sans animation).

## Développement local

Aucune installation nécessaire :

```bash
python3 -m http.server 8000
# puis http://localhost:8000
```

## Publication (GitHub Pages)

*Settings → Pages → Source: Deploy from a branch → `main` / `(root)`.*

Le nom du dépôt doit être exactement **`Badihoui.github.io`** : c'est lui, et non
un réglage, qui détermine l'adresse publiée. Sous tout autre nom, le site sortirait
à `badihoui.github.io/<nom-du-depot>/` et les URL absolues du site seraient fausses.

Si l'adresse change un jour, corriger les trois valeurs `canonical`, `og:url` et
`url` du JSON-LD en tête de `index.html` — elles doivent rester cohérentes.

## Compilation du CV

```bash
cd cv && xelatex kamagate.tex
cp kamagate.pdf ../cv-badihoui-kamagate.pdf
```

Le PDF servi par le site est une copie : penser à la rafraîchir après
chaque modification des sources LaTeX.

## Licences des polices

- **Gillius ADF** — GUST, licence LPPL
- **Go Text / Go Mono** — Bigelow & Holmes, licence BSD à 3 clauses
