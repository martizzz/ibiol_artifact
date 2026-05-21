/* Home — domestic ámbito landing — content from /content/home.md */
const Home = ({ go }) => {
  const { doc, err } = useMarkdown("content/home.md");
  if (err) return <main className="home page"><p style={{padding: 40}}>Error: {err}</p></main>;
  if (!doc) return <main className="home page"><p style={{padding: 40}}>Loading…</p></main>;

  const fm = doc.fm;
  const entries = sectionsOf(doc, "entry");

  return (
    <main className="home page">
      <section className="home-hero">
        <h1 className="h-display">How<br/>do we live?</h1>
        <div className="meta">
          <span className="eyebrow">Domestic sphere</span>
          <span className="eyebrow" style={{color:"var(--muted-2)"}}>{fm.volume}</span>
        </div>
      </section>

      <section className="home-sub">
        <h2>{fm.subtitle}</h2>
        <span className="index-label">{fm["index-label"]}</span>
      </section>

      <section className="home-list">
        {entries.map((e) => (
          <article
            key={e.props.route}
            className="entry"
            onClick={() => go(e.props.route)}
            role="link"
            tabIndex={0}
            onKeyDown={(ev) => (ev.key === "Enter" || ev.key === " ") && go(e.props.route)}
          >
            <div className="num">
              <span>{e.props.num} / Insight</span>
              <span className="arr"></span>
            </div>
            <h3 className="title">{e.props.title}</h3>
            <p className="blurb">{e.props.blurb}</p>
          </article>
        ))}
      </section>

      {fm.footer && (
        <section style={{marginTop: 64, display: "grid", gridTemplateColumns: "1fr auto", gap: 32, alignItems: "end"}}>
          <p className="eyebrow" style={{maxWidth: "62ch", lineHeight: 1.8}}>{fm.footer}</p>
        </section>
      )}
    </main>
  );
};

window.Home = Home;
