/* Stub ámbito page — for sections still in development */
const AmbitoStub = ({ path, go }) => {
  const { doc, err } = useMarkdown(path);
  if (err) return <main className="insight page"><p style={{padding: 40}}>Error: {err}</p></main>;
  if (!doc) return <main className="insight page"><p style={{padding: 40}}>Cargando…</p></main>;

  const fm = doc.fm;
  const preview = firstOf(doc, "preview");
  const sources = firstOf(doc, "sources");

  return (
    <main className="ambito-stub page">
      <header className="insight-head">
        <div className="label">
          <span className="eyebrow">{fm.eyebrow}</span>
          <h1>{fm.title}</h1>
        </div>
      </header>

      <section className="stub-state">
        <div className="stub-state-card">
          <div className="stub-state-headline">
            <span className="stub-state-dot"></span>
            <span>{fm["state-headline"]}</span>
          </div>
          <p className="stub-state-detail">{fm["state-detail"]}</p>
        </div>
      </section>

      <section className="stub-cols">
        {preview && (
          <div className="stub-block">
            <h3 className="stub-h3">{preview.props.title}</h3>
            <ul className="stub-list">
              {preview.items.map((it, i) => <li key={i}>{it}</li>)}
            </ul>
          </div>
        )}
        {sources && (
          <div className="stub-block">
            <h3 className="stub-h3">{sources.props.title}</h3>
            <ul className="stub-list stub-list-source">
              {sources.items.map((it, i) => <li key={i}>{it}</li>)}
            </ul>
          </div>
        )}
      </section>

      <footer className="pagefoot">
        <button onClick={() => go(fm["prev-route"] || "index")}>{fm["prev-label"] || "← Índice"}</button>
        <span className="center">— / —</span>
        <span></span>
      </footer>
    </main>
  );
};

const AmbitoLaboral = ({ go }) => <AmbitoStub path="content/ambito-laboral.md" go={go} />;
const AmbitoSocial  = ({ go }) => <AmbitoStub path="content/ambito-social.md"  go={go} />;

window.AmbitoStub    = AmbitoStub;
window.AmbitoLaboral = AmbitoLaboral;
window.AmbitoSocial  = AmbitoSocial;
