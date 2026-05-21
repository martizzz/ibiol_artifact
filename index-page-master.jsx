/* Master landing — 3 ámbitos */
const IndexPage = ({ go }) => {
  const { doc, err } = useMarkdown("content/index.md");
  if (err) return <main className="home page"><p style={{ padding: 40 }}>Error: {err}</p></main>;
  if (!doc) return <main className="home page"><p style={{ padding: 40 }}>Loading…</p></main>;

  const fm = doc.fm;
  const ambitos = sectionsOf(doc, "sphere");

  return (
    <main className="home index-page page">
      <section className="home-hero">
        <h1 className="h-display">{fm.title}</h1>
        <div className="meta">
          <span className="eyebrow">{fm.eyebrow}</span>
        </div>
      </section>

      <section className="home-sub">
        <h2 style={{ color: "rgb(0, 0, 0)" }}>{fm.subtitle}</h2>
        <span className="index-label">{fm["index-label"]}</span>
      </section>

      <section className="home-list">
        {ambitos.map((a) => {
          const published = a.props.state === "published";
          return (
            <article
              key={a.props.route}
              className={"entry ambito-entry" + (published ? "" : " is-stub")}
              onClick={() => go(a.props.route)}
              role="link"
              tabIndex={0}
              onKeyDown={(ev) => (ev.key === "Enter" || ev.key === " ") && go(a.props.route)}>
              
              <div className="num">
                <span>{a.props.num} / Sphere</span>
                <span className={"state-pill " + (published ? "ok" : "wip")}>{a.props["state-label"]}</span>
              </div>
              <h3 className="title">{a.props.title}</h3>
              <p className="ambito-subtitle">{a.props.subtitle}</p>
              <p className="blurb">{a.props.blurb}</p>
              <div className="ambito-foot">
                <span className="eyebrow">{a.props.meta}</span>
                <span className="ambito-cta">
                  {published ? "Enter" : "See progress"}
                  <span className="arr"></span>
                </span>
              </div>
            </article>);

        })}
      </section>

      {fm.footer &&
      <section style={{ marginTop: 64, display: "grid", gridTemplateColumns: "1fr auto", gap: 32, alignItems: "end" }}>
          <p className="eyebrow" style={{ maxWidth: "62ch", lineHeight: 1.8 }}>{fm.footer}</p>
        </section>
      }
    </main>);

};

window.IndexPage = IndexPage;