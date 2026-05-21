/* Shared bits used across insights */

/* Count up from 0 to value when mounted */
const CountUp = ({ value, decimals = 0, duration = 1400, className, style, suffix = "" }) => {
  const [n, setN] = React.useState(0);
  React.useEffect(() => {
    let raf;
    const start = performance.now();
    const tick = (now) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3); // cubic ease-out
      setN(value * eased);
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, duration]);
  const fmt = decimals > 0
    ? n.toFixed(decimals).replace(".", ",")
    : Math.round(n).toString();
  return <span className={className} style={style}>{fmt}{suffix}</span>;
};

/* Big stat block */
const BigStat = ({ value, decimals = 0, label, sub }) => (
  <div className="bigstat">
    <div className="num">
      <CountUp value={value} decimals={decimals} />
      <sup>%</sup>
    </div>
    <div className="lbl">
      <strong>{label}</strong>
      {sub}
    </div>
  </div>
);

/* Ring stat */
const RingStat = ({ pct, label, decimals = 0 }) => {
  const r = 40;
  const c = 2 * Math.PI * r;
  const [animated, setAnimated] = React.useState(c);
  React.useEffect(() => {
    const t = setTimeout(() => setAnimated(c - (pct / 100) * c), 200);
    return () => clearTimeout(t);
  }, [pct, c]);
  return (
    <div className="ring-stat">
      <div className="ring-wrap">
        <svg width="100" height="100" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r={r} stroke="var(--bg-deep)" strokeWidth="3" fill="none"/>
          <circle
            cx="50" cy="50" r={r}
            stroke="var(--accent)" strokeWidth="3" fill="none"
            strokeDasharray={c}
            strokeDashoffset={animated}
            style={{transition: "stroke-dashoffset 1400ms cubic-bezier(.2,.7,.2,1)"}}
          />
        </svg>
        <div className="ring-val">
          <CountUp value={pct} decimals={decimals} />
          <span>%</span>
        </div>
      </div>
      <div className="ring-label">{label}</div>
    </div>
  );
};

/* Bar chart with mount-in animation */
const BarChart = ({ data, source, focusId = null }) => {
  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => {
    const t = setTimeout(() => setMounted(true), 150);
    return () => clearTimeout(t);
  }, []);
  const max = 100;
  return (
    <div className="barchart">
      {data.map((d, i) => (
        <div
          className={"bar-row" + (focusId === d.id ? " is-focus" : "")}
          key={d.label}
          data-anchor-target={d.id}
        >
          <div className="bar-label">
            <span>{d.label}</span>
            <span className="pct">
              {mounted
                ? <CountUp value={d.pct} decimals={d.pct % 1 ? 1 : 0} suffix="%" />
                : "0%"}
            </span>
          </div>
          <div className="bar-track">
            <div className="bar-fill" style={{
              width: mounted ? `${(d.pct / max) * 100}%` : "0%",
              transitionDelay: `${200 + i * 90}ms`,
            }}/>
          </div>
        </div>
      ))}
      <div className="bar-axis">
        <span>0%</span><span>25%</span><span>50%</span><span>75%</span><span>100%</span>
      </div>
      {source && <div className="source">{source}</div>}
    </div>
  );
};

/* Filter bar */
const FilterBar = ({ filters, value, onChange }) => (
  <div className="filter-bar">
    <span className="filter-label">Filtrar evidencia</span>
    <div className="chips">
      {filters.map((f) => {
        const on = value.includes(f.id);
        return (
          <button
            key={f.id}
            className={"chip" + (on ? " on" : "")}
            onClick={() => {
              if (on) onChange(value.filter((v) => v !== f.id));
              else onChange([...value, f.id]);
            }}
          >
            <span>{f.label}</span>
          </button>
        );
      })}
    </div>
  </div>
);

/* Hover anchor — wrap inline text that points at a piece of evidence */
const Anchor = ({ id, ctx, children }) => (
  <span
    className={"anchor" + (ctx.active === id ? " is-active" : "")}
    onMouseEnter={() => ctx.setActive(id)}
    onMouseLeave={() => ctx.setActive(null)}
  >
    {children}
  </span>
);

/* Wrap content with focus context. Children with .focusable and data-anchor get dimmed if not the active id. */
const FocusScope = ({ active, children }) => {
  const ref = React.useRef(null);
  React.useEffect(() => {
    const root = ref.current;
    if (!root) return;
    root.dataset.focusActive = active ? "true" : "false";
    root.querySelectorAll(".focusable").forEach((el) => {
      const ids = (el.getAttribute("data-anchor") || "").split(/\s+/);
      el.classList.toggle("is-focused", !!active && ids.includes(active));
    });
    // arguments list items
    root.querySelectorAll(".col ul.argument li").forEach((el) => {
      const ids = (el.getAttribute("data-anchor") || "").split(/\s+/);
      el.classList.toggle("is-focused", !!active && ids.includes(active));
    });
  }, [active, children]);
  return <div ref={ref}>{children}</div>;
};

window.CountUp = CountUp;
window.BigStat = BigStat;
window.RingStat = RingStat;
window.BarChart = BarChart;
window.FilterBar = FilterBar;
window.Anchor = Anchor;
window.FocusScope = FocusScope;
