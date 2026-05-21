/* Generic insight page renderer — reads markdown, renders columns + extras */
const InsightPage = ({ path, go, extras }) => {
  const { doc, err } = useMarkdown(path);

  const FILTERS = [
    { id: "participantes", label: "Participantes" },
    { id: "referentes",    label: "Referentes" },
  ];

  // Add "datos" filter only if doc has any data section
  const hasData = doc && (
    sectionsOf(doc, "stat").length > 0 ||
    sectionsOf(doc, "chart").length > 0 ||
    sectionsOf(doc, "ring").length > 0 ||
    sectionsOf(doc, "related").length > 0
  );
  if (hasData) FILTERS.push({ id: "datos", label: "Datos" });

  const initialFilter = ["participantes", "referentes", "datos"];
  const [active, setFilter] = React.useState(initialFilter);
  const [focus, setFocus]   = React.useState(null);
  const ctx = { active: focus, setActive: setFocus };

  if (err) return <main className="insight page"><p style={{padding: 40}}>Error: {err}</p></main>;
  if (!doc) return <main className="insight page"><p style={{padding: 40}}>Cargando…</p></main>;

  const fm = doc.fm;
  const thesis     = firstOf(doc, "thesis");
  const thesisSub  = firstOf(doc, "thesis-sub");
  const stats      = sectionsOf(doc, "stat");
  const chart      = firstOf(doc, "chart");
  const argumentS    = firstOf(doc, "argument");
  const quotes       = sectionsOf(doc, "quote");
  const relatedS     = sectionsOf(doc, "related");
  const extraQuotes  = sectionsOf(doc, "extra-quote");
  const mapCols      = sectionsOf(doc, "map-column");

  const showParts = active.includes("participantes");
  const showRefs  = active.includes("referentes");
  const showData  = active.includes("datos");

  return (
    <main className="insight page">
      <header className="insight-head">
        <div className="label">
          <span className="eyebrow">{fm.eyebrow}</span>
          <h1>{fm.title}</h1>
        </div>
      </header>

      <FilterBar filters={FILTERS} value={active} onChange={setFilter} />

      <FocusScope active={focus}>
        <section className="cols-3">
          {/* Tesis */}
          <div className="col">
            <h3>Tesis central</h3>
            {thesis && (
              <p className="thesis">{renderInline(thesis.text.join(" "), ctx)}</p>
            )}
            {thesisSub && (
              <p className="thesis-sub">{renderInline(thesisSub.text.join(" "), ctx)}</p>
            )}

            {showData && stats.map((s, i) => (
              <div key={i} className="focusable" data-anchor={s.props.anchor} style={{marginTop: 32}}>
                <BigStat
                  value={Number(s.props.value)}
                  decimals={Number(s.props.decimals) || 0}
                  label={s.props.label}
                  sub={s.props.sub}
                />
                {s.props.source && (
                  <p className="eyebrow" style={{marginTop: 14}}>Fuente · {s.props.source}</p>
                )}
              </div>
            ))}

            {extras && extras.leftCol && extras.leftCol(showData)}
          </div>

          {/* Desarrollo */}
          <div className="col">
            <h3>Desarrollo del argumento</h3>
            {argumentS && (
              <ul className="argument">
                {argumentS.items.map((raw, i) => {
                  const { anchors, text } = parseArgItem(raw);
                  return (
                    <li key={i} data-anchor={anchors}>
                      {renderInline(text, ctx)}
                    </li>
                  );
                })}
              </ul>
            )}

            {showData && chart && (
              <div className="focusable" data-anchor={chart.items.map(r => r.split("|")[0].trim()).join(" ")} style={{marginTop: 40, paddingTop: 24, borderTop: "1px solid var(--rule-soft)"}}>
                <div style={{display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 6}}>
                  <span className="eyebrow">{chart.props.title}</span>
                  <span className="eyebrow" style={{color: "var(--muted-2)"}}>n = encuesta</span>
                </div>
                {chart.props.question && (
                  <p style={{fontFamily: "var(--serif)", fontSize: 17, fontStyle: "italic", color: "var(--ink-soft)", margin: "6px 0 18px", lineHeight: 1.35}}>
                    {chart.props.question}
                  </p>
                )}
                <BarChart
                  data={chart.items.map((row) => {
                    const [id, label, pct] = row.split("|").map((s) => s.trim());
                    return { id, label, pct: Number(pct) };
                  })}
                  focusId={focus}
                  source={chart.props.source}
                />
              </div>
            )}
          </div>

          {/* Evidencia */}
          <div className="col">
            <h3>Evidencia cualitativa</h3>
            <div className="quote-stack">
              {quotes.map((q, i) => {
                const isRef = q.ref;
                if (isRef && !showRefs) return null;
                if (!isRef && !showParts) return null;
                return (
                  <div
                    key={i}
                    className={"quote focusable" + (isRef ? " expert" : "")}
                    data-anchor={q.id}
                  >
                    <p>{q.quote.join(" ")}</p>
                    <div className="attr">
                      <span className="tag">{q.props.tag}</span>
                      <span>{q.props.attr}</span>
                    </div>
                  </div>
                );
              })}

              {!showParts && !showRefs && (
                <p className="eyebrow" style={{padding: "32px 0", color: "var(--muted-2)"}}>
                  Sin evidencia seleccionada. Activa un filtro para ver citas.
                </p>
              )}
            </div>
          </div>
        </section>
      </FocusScope>

      {/* ===== Más datos y voces ===== */}
      {(relatedS.length > 0 || extraQuotes.length > 0) && (
        <RelatedDataSection
          sections={showData ? relatedS : []}
          extraQuotes={extraQuotes.filter((q) => (q.ref ? showRefs : showParts))}
        />
      )}

      {mapCols.length > 0 && (
        <React.Fragment>
          <section className="section-divider">
            <div className="label">
              <span className="eyebrow">{fm["divider-eyebrow"]}</span>
              <h2>{fm["divider-title"]}</h2>
              {fm["divider-sub"] && <p className="sub">{fm["divider-sub"]}</p>}
            </div>
          </section>

          <section className="accept-map">
            <div className="accept-progression">
              <span>Menor resistencia</span>
              <span className="arrow-line"></span>
              <span style={{color: "var(--accent)"}}>Mayor resistencia</span>
            </div>

            <div className="accept-grid">
              <div className="row-label" style={{display: "flex", alignItems: "flex-end"}}>Rol</div>
              {mapCols.map((c, i) => (
                <div key={`h-${i}`} className={`head-cell h${i+1}`}>
                  <span className="step">{c.props.step} / 04</span>
                  <span className="verb">{c.props.verb}</span>
                </div>
              ))}

              <div className="row-label">Tipo de experiencia</div>
              {mapCols.map((c, i) => <div key={`e-${i}`} className="cell-experience">{c.props.experience}</div>)}

              <div className="row-label">Rol de la tecnología</div>
              {mapCols.map((c, i) => <div key={`r-${i}`} className="cell-role">{c.props.role}</div>)}

              <div className="row-label">Expectativas</div>
              {mapCols.map((c, i) => <div key={`x-${i}`} className="cell-text">{c.props.expectations}</div>)}

              <div className="row-label">Ejemplos</div>
              {mapCols.map((c, i) => <div key={`ex-${i}`} className="cell-examples">{c.props.examples}</div>)}
            </div>
          </section>
        </React.Fragment>
      )}

      <footer className="pagefoot">
        <button onClick={() => go(fm["prev-route"])}>{fm["prev-label"]}</button>
        <span className="center">{fm.counter}</span>
        <button onClick={() => go(fm["next-route"])}>{fm["next-label"]}</button>
      </footer>
    </main>
  );
};

window.InsightPage = InsightPage;

/* Related-data band — collapsible, shows additional bar charts + extra quotes */
const RelatedDataSection = ({ sections, extraQuotes }) => {
  const [open, setOpen] = React.useState(false);
  const totalDataBlocks = sections.length;
  const totalQuotes = extraQuotes.length;
  const totalBlocks = totalDataBlocks + totalQuotes;
  if (totalBlocks === 0) return null;

  return (
    <section className={"related-band" + (open ? " is-open" : "")}>
      <button className="related-toggle" onClick={() => setOpen(!open)} aria-expanded={open}>
        <span className="related-toggle-label">
          <span className="related-tag">Más del proyecto</span>
          <span className="related-toggle-text">
            {open ? "Ocultar datos y voces" : "Ver más datos y voces"}
          </span>
        </span>
        <span className="related-toggle-meta">
          {totalDataBlocks > 0 && <span>{totalDataBlocks} dato{totalDataBlocks === 1 ? "" : "s"}</span>}
          {totalQuotes > 0     && <span>{totalQuotes} cita{totalQuotes === 1 ? "" : "s"}</span>}
          <span className={"related-chev" + (open ? " is-open" : "")}>↓</span>
        </span>
      </button>

      {open && (
        <div className="related-body">
          {sections.map((s, i) => {
            const focusIds = (s.props.focus || "").split(/\s+/).filter(Boolean);
            const rows = s.items.map((row) => {
              const [id, label, pct] = row.split("|").map((x) => x.trim());
              return { id, label, pct: Number(pct), focused: focusIds.includes(id) };
            });
            return (
              <div className="related-block" key={`d-${i}`}>
                <div className="related-block-head">
                  <span className="eyebrow">{s.props.title}</span>
                </div>
                {s.props.question && (
                  <p className="related-question">{s.props.question}</p>
                )}
                <div className="related-chart">
                  <RelatedBars rows={rows} />
                </div>
                {s.props.source && (
                  <p className="related-source">{s.props.source}</p>
                )}
              </div>
            );
          })}

          {extraQuotes.length > 0 && (
            <div className="related-block related-block-quotes">
              <div className="related-block-head">
                <span className="eyebrow">Voces complementarias del corpus</span>
              </div>
              <div className="extra-quote-grid">
                {extraQuotes.map((q, i) => (
                  <div key={`q-${i}`} className={"extra-quote" + (q.ref ? " expert" : "")}>
                    <p>{q.quote.join(" ")}</p>
                    <div className="attr">
                      <span className="tag">{q.props.tag}</span>
                      <span>{q.props.attr}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
};

/* Wider bar chart variant used in the related-data band.
   Labels on the left, bar + value on the right. Rows flagged with `focus`
   land in the accent color; the rest sit in the ink tone. */
const RelatedBars = ({ rows }) => {
  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => {
    const t = setTimeout(() => setMounted(true), 200);
    return () => clearTimeout(t);
  }, []);
  const max = 100;
  return (
    <div className="related-bars">
      {rows.map((r, i) => (
        <div key={r.id} className={"related-bar-row" + (r.focused ? " is-focus" : "")}>
          <div className="related-bar-label">{r.label}</div>
          <div className="related-bar-trackwrap">
            <div className="related-bar-track">
              <div
                className="related-bar-fill"
                style={{
                  width: mounted ? `${(r.pct / max) * 100}%` : "0%",
                  transitionDelay: `${120 + i * 90}ms`,
                }}
              />
            </div>
            <span className="related-bar-pct">
              {mounted
                ? <CountUp value={r.pct} decimals={r.pct % 1 ? 1 : 0} suffix="%" />
                : "0%"}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
};
