/* Root app — hash routing across ámbitos + Tweaks panel */

const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
  "dotColor": "#b8ff5a"
}/*EDITMODE-END*/;

const App = () => {
  const initial = (location.hash || "#index").replace("#", "");
  const [route, setRoute] = React.useState(initial);
  const [tweaks, setTweak] = useTweaks(TWEAK_DEFAULTS);

  const go = React.useCallback((r) => {
    setRoute(r);
    location.hash = r;
    window.scrollTo({ top: 0, behavior: "instant" });
  }, []);

  React.useEffect(() => {
    const onHash = () => setRoute((location.hash || "#index").replace("#", ""));
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  React.useEffect(() => {
    document.documentElement.style.setProperty("--dot-color", tweaks.dotColor);
  }, [tweaks.dotColor]);

  const pages = {
    "index":            { Comp: window.IndexPage,     ambito: null,        label: "Índice"   },
    "ambito-laboral":   { Comp: window.AmbitoLaboral, ambito: "laboral",   label: "Laboral"  },
    "ambito-social":    { Comp: window.AmbitoSocial,  ambito: "social",    label: "Social"   },
    "ambito-domestico": { Comp: window.Home,          ambito: "domestico", label: "Doméstico"},
    "home":             { Comp: window.Home,          ambito: "domestico", label: "Doméstico"}, // legacy alias
    "insight-1":        { Comp: window.Insight1,      ambito: "domestico", label: "Insight 01" },
    "insight-2":        { Comp: window.Insight2,      ambito: "domestico", label: "Insight 02" },
    "insight-3":        { Comp: window.Insight3,      ambito: "domestico", label: "Insight 03" },
  };
  const current = pages[route] ? route : "index";
  const page = pages[current];
  const Page = page.Comp;
  const ambito = page.ambito;

  const ambitos = [
    { id: "laboral",   route: "ambito-laboral",   label: "Laboral" },
    { id: "social",    route: "ambito-social",    label: "Social" },
    { id: "domestico", route: "ambito-domestico", label: "Doméstico" },
  ];

  return (
    <React.Fragment>
      <nav className="topbar">
        <button className="brand brand-link" onClick={() => go("index")} aria-label="Volver al índice">
          <span className="dot"></span>
          <span>Cómo vivimos</span>
          {ambito && (
            <React.Fragment>
              <span className="sep">/</span>
              <span className="ambito-name">Ámbito {ambito}</span>
            </React.Fragment>
          )}
        </button>
        <div className="session"></div>
        <div className="crumbs">
          {ambitos.map((a) => (
            <button
              key={a.id}
              className={ambito === a.id ? "active" : ""}
              onClick={() => go(a.route)}
            >
              {a.label}
            </button>
          ))}
        </div>
      </nav>
      <Page key={current} go={go} />

      <TweaksPanel title="Tweaks">
        <TweakSection title="Indicador">
          <TweakColor
            label="Color del círculo"
            value={tweaks.dotColor}
            onChange={(v) => setTweak("dotColor", v)}
            options={["#b8ff5a", "#ff4a2b", "#0a0a0a", "#3b82f6", "#facc15", "#ec4899"]}
          />
        </TweakSection>
      </TweaksPanel>
    </React.Fragment>
  );
};

ReactDOM.createRoot(document.getElementById("root")).render(<App />);
