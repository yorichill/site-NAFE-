# NAFE ESPORT — site officiel

Site statique (React 18) servi depuis `public/`. Hébergé sur Vercel : Next.js ne sert
qu'à héberger les fichiers statiques et à rediriger `/admin` vers l'app.

## Démarrer

```bash
npm install
npm run dev        # compile le JSX puis lance le serveur local
```

Ouvre http://localhost:3000

## Comment ça marche

- Le code de l'app est dans `public/src/*.jsx` (un fichier par page, plus `main.jsx`).
- `npm run build` (et `npm run dev`) précompile ces fichiers en JavaScript dans
  `public/build/` avec `scripts/build-static.mjs`. Ce dossier est généré : ne pas le modifier.
- `public/index.html` charge React en version production, puis les fichiers de `public/build/`
  dans l'ordre.
- Pour ajouter une page : crée `public/src/ma-page.jsx`, puis ajoute
  `<script src="build/ma-page.js"></script>` dans `public/index.html` avant `build/main.js`.
- Polices : Bricolage Grotesque (titres et texte) et JetBrains Mono (mono).

## Héberger ailleurs que sur Vercel

Lance `npm run build:static`, puis copie le contenu de `public/` sur n'importe quel
hébergement statique (FTP, etc.). Le routage utilise `#`, aucune configuration serveur
n'est nécessaire.

## Limites connues

- Le contenu modifié dans l'admin est stocké dans le navigateur (localStorage) : il n'est
  pas visible par les visiteurs.
- La connexion Google/Discord passe par Supabase (clé publique dans `public/src/main.jsx`).
