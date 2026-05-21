/* Root app — hash routing across spheres + Tweaks panel */

const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
  "dotColor": "#b8ff5a"
} /*EDITMODE-END*/;

/* Welcome overlay — shown once per session */
const WelcomeOverlay = ({ onEnter }) => {
  const [fading, setFading] = React.useState(false);
  const dismiss = () => {
    setFading(true);
    setTimeout(onEnter, 500);
  };
  return (
    <div className={"welcome-overlay" + (fading ? " is-fading" : "")} role="dialog" aria-label="Welcome">
      <div className="welcome-inner">
        <img src="assets/NTTDATA_LogoWhite.png" alt="NTT DATA" className="welcome-logo" />
        <div className="welcome-center">
          Global Innovation Center<br />
          Digital Experience Research Center<br />
          Barcelona
        </div>
        <div className="welcome-disclaimer">
          <strong>Disclaimer</strong>
          Data shown in this artifact is currently being processed, beware of possible errors.
        </div>
        <button className="welcome-enter" onClick={dismiss} autoFocus>
          Enter
        </button>
      </div>
    </div>);

};

const App = () => {
  const [welcomed, setWelcomed] = React.useState(() => {
    return sessionStorage.getItem("__welcomed") === "1";
  });
  const handleEnter = () => {
    sessionStorage.setItem("__welcomed", "1");
    setWelcomed(true);
  };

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
    "index": { Comp: window.IndexPage, sphere: null, label: "Index" },
    "sphere-work": { Comp: window.SphereWork, sphere: "work", label: "Work" },
    "sphere-social": { Comp: window.SphereSocial, sphere: "social", label: "Social" },
    "sphere-domestic": { Comp: window.Home, sphere: "domestic", label: "Domestic" },
    // legacy aliases
    "ambito-laboral": { Comp: window.SphereWork, sphere: "work", label: "Work" },
    "ambito-social": { Comp: window.SphereSocial, sphere: "social", label: "Social" },
    "ambito-domestico": { Comp: window.Home, sphere: "domestic", label: "Domestic" },
    "home": { Comp: window.Home, sphere: "domestic", label: "Domestic" },
    "insight-1": { Comp: window.Insight1, sphere: "domestic", label: "Insight 01" },
    "insight-2": { Comp: window.Insight2, sphere: "domestic", label: "Insight 02" },
    "insight-3": { Comp: window.Insight3, sphere: "domestic", label: "Insight 03" }
  };
  const current = pages[route] ? route : "index";
  const page = pages[current];
  const Page = page.Comp;
  const sphere = page.sphere;

  const spheres = [
  { id: "work", route: "sphere-work", label: "Work" },
  { id: "social", route: "sphere-social", label: "Social" },
  { id: "domestic", route: "sphere-domestic", label: "Domestic" }];


  return (
    <React.Fragment>
      {!welcomed && <WelcomeOverlay onEnter={handleEnter} />}
      <nav className="topbar">
        <button className="brand brand-link" onClick={() => go("index")} aria-label="Back to index">
          <span className="dot" style={{ backgroundColor: "rgb(0, 120, 255)" }}></span>
          <span>How we live</span>
          {sphere &&
          <React.Fragment>
              <span className="sep">/</span>
              <span className="ambito-name">{sphere === "work" ? "Work sphere" : sphere === "social" ? "Social sphere" : "Domestic sphere"}</span>
            </React.Fragment>
          }
        </button>
        <div className="session"></div>
        <div className="crumbs">
          {spheres.map((a) =>
          <button
            key={a.id}
            className={sphere === a.id ? "active" : ""}
            onClick={() => go(a.route)}>
            
              {a.label}
            </button>
          )}
        </div>
      </nav>
      <Page key={current} go={go} />

      <TweaksPanel title="Tweaks">
        <TweakSection title="Indicator">
          <TweakColor
            label="Dot color"
            value={tweaks.dotColor}
            onChange={(v) => setTweak("dotColor", v)}
            options={["#b8ff5a", "#ff4a2b", "#0a0a0a", "#3b82f6", "#facc15", "#ec4899"]} />
          
        </TweakSection>
      </TweaksPanel>
    </React.Fragment>);

};

ReactDOM.createRoot(document.getElementById("root")).render(<App />);