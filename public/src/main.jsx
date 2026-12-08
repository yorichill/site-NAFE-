// NAFE — point d'entrée : routage, rendu de l'app et boutique.
// (Anciennement un script inline dans index.html.)

const { useState, useEffect } = React;

// Initialize Supabase Client
window.supabase = supabase.createClient(
  "https://xzdzogpfudjulizjsusy.supabase.co",
  "sb_publishable_VgpKZ3ocZGzcPAbfEx_2Ag_1dCf-Wcs"
);

// Sync Supabase Auth with local store for visual prototype
window.supabase.auth.onAuthStateChange((event, session) => {
  if (session?.user && window.store) {
    const meta = session.user.user_metadata || {};
    const email = session.user.email || `${session.user.id.slice(0, 8)}@nafe.gg`;
    const username = meta.custom_claims?.global_name
      || meta.full_name
      || meta.preferred_username
      || meta.user_name
      || meta.name
      || (session.user.email ? session.user.email.split("@")[0] : `user_${session.user.id.slice(0, 5)}`);

    // Check if user exists in local store
    let localUser = window.store.users.list().find(u => 
      (u.id && u.id === session.user.id) || 
      (u.email && u.email.toLowerCase() === email.toLowerCase())
    );
    if (!localUser) {
      // Auto-register in local store to give them a profile
      const role = window.store.hasAdmin() ? "user" : "admin";
      localUser = window.store.users.add({
        id: session.user.id,
        email,
        username,
        passwordHash: session.user.app_metadata?.provider || "oauth",
        role,
        xp: 0
      });
    }
    window.store.session.set({ userId: localUser.id });
  } else if (event === 'SIGNED_OUT' && window.store) {
    window.store.logout();
  }
});

const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
  "accent": "#0288D1",
  "cardVariant": "tilt"
}/*EDITMODE-END*/;

const ACCENTS = [
  { name: "Water blue", value: "#0288D1", rgb: "2, 136, 209" },
  { name: "Denim blue", value: "#73BEDE", rgb: "115, 190, 222" },
  { name: "Green Peas", value: "#8BC34A", rgb: "139, 195, 74" },
  { name: "Wattle",     value: "#CDDC39", rgb: "205, 220, 57" },
  { name: "Dune",       value: "#333333", rgb: "51, 51, 51" },
  { name: "White",      value: "#FFFFFF", rgb: "255, 255, 255" },
];

// Migration données : renomme les anciens slugs (lol→rl) dans le localStorage
window.store.migrate();

function parseRoute() {
  const h = location.hash.replace(/^#/, "") || "/";
  return h;
}

function App() {
  const [route, setRoute] = useState(parseRoute());
  const [accent, setAccent] = useState(TWEAK_DEFAULTS.accent);
  const [cardVariant, setCardVariant] = useState(TWEAK_DEFAULTS.cardVariant);
  const [authOpen, setAuthOpen] = useState(null); // null | "login" | "register"

  useEffect(() => {
    const onHash = () => setRoute(parseRoute());
    window.addEventListener("hashchange", onHash);
    const saved = localStorage.getItem("nafe:route");
    if (saved && !location.hash) {
      location.hash = saved;
    }
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  useEffect(() => {
    window.openAuth  = (mode) => setAuthOpen(mode === "register" ? "register" : "login");
    window.closeAuth = () => setAuthOpen(null);
    return () => { delete window.openAuth; delete window.closeAuth; };
  }, []);

  useEffect(() => {
    localStorage.setItem("nafe:route", route);
    const main = document.querySelector(".nafe-main");
    if (main) main.scrollTo({ top: 0, behavior: "smooth" });
  }, [route]);

  useEffect(() => {
    const entry = ACCENTS.find(a => a.value === accent) || ACCENTS[0];
    document.documentElement.style.setProperty("--accent", entry.value);
    document.documentElement.style.setProperty("--accent-rgb", entry.rgb);
  }, [accent]);

  const nav = (href) => {
    location.hash = href.replace(/^#/, "");
  };

  let Page;
  if (route === "/") Page = <window.HubPage accent={accent} cardVariant={cardVariant} onNav={nav} />;
  else if (route.startsWith("/teams/")) {
    const g = route.split("/")[2];
    Page = <window.TeamPage accent={accent} cardVariant={cardVariant} initialGame={g} key={g} />;
  }
  else if (route === "/community") Page = <window.CommunityPage accent={accent} />;
  else if (route === "/contact")   Page = <window.ContactPage   accent={accent} />;
  else if (route === "/live") Page = <window.LivePage accent={accent} />;
  else if (route === "/news") Page = <window.NewsPage accent={accent} />;
  else if (route === "/calendar") Page = <window.CalendarPage accent={accent} />;
  else if (route === "/sponsors") Page = <window.SponsorsPage accent={accent} />;
  else if (route === "/association") Page = <window.AssociationPage accent={accent} />;
  else if (route.startsWith("/admin")) Page = <window.AdminPage accent={accent} />;
  else if (route === "/locker") Page = <window.LockerPage accent={accent} />;
  else if (route === "/shop") Page = <ShopSoon accent={accent} />;
  else Page = <window.HubPage accent={accent} cardVariant={cardVariant} onNav={nav} />;

  return (
    <div className="nafe-app" data-screen-label={route}>
      <window.CustomCursor />
      <div className="nafe-ambient" />
      <div className="nafe-ambient nafe-ambient--2" />
      <window.ScoreTicker />
      <window.Sidebar route={route} onNav={nav} />
      <window.StickyHeader
        route={route}
        onNav={nav}
        accent={accent}
        onLogin={() => setAuthOpen("login")}
        onRegister={() => setAuthOpen("register")}
      />
      <main className="nafe-main">
        {Page}
      </main>
      {authOpen && (
        <window.AuthModal
          accent={accent}
          mode={authOpen}
          onClose={() => setAuthOpen(null)}
        />
      )}
      <div className="nafe-scanlines" />
      <div className="nafe-grain" />
    </div>
  );
}

// Version statique : le paiement en ligne est désactivé pour l'instant.
// Il pourra revenir plus tard via Stripe Payment Links ou HelloAsso.
function ShopSoon({ accent }) {
  return (
    <div className="nafe-page">
      <section className="nafe-team__hero">
        <span className="nafe-eyebrow" style={{ color: accent }}>Shop Officiel</span>
        <h1 className="nafe-display nafe-team__title">BOUTIQUE<span style={{ color: accent }}>.</span></h1>
        <p className="nafe-team__lede">Drops exclusifs et merch premium. Portez les couleurs de la structure.</p>
      </section>

      <section className="nafe-section mt-8">
        <div className="nafe-empty nafe-empty--panel">
          <span className="nafe-mono" style={{ color: accent }}>BIENTÔT DISPONIBLE</span>
          <p className="nafe-empty__text">La boutique arrive prochainement. Suivez nos réseaux pour être prévenus du lancement.</p>
        </div>
      </section>
    </div>
  );
}

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(<App />);
