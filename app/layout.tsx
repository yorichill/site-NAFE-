// Le site est une app statique servie depuis public/ (voir public/index.html).
// Next.js ne sert qu'à l'héberger sur Vercel : ce layout minimal est requis
// pour que `next build` fonctionne, il n'est utilisé par aucune page du site.
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  );
}
