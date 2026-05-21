/* Insight 3 — markdown-driven, with delegation line as extra left-col content */
const Insight3 = ({ go }) => (
  <InsightPage
    path="content/insight-3.md"
    go={go}
    extras={{
      leftCol: () => (
        <div style={{marginTop: 36}}>
          <p className="eyebrow" style={{marginBottom: 14}}>Línea de delegación</p>
          <DelegationLine />
        </div>
      ),
    }}
  />
);

const DelegationLine = () => {
  const stops = [
    { label: "Pagos",            value: "delegar" },
    { label: "Facturas",         value: "delegar" },
    { label: "Suministros",      value: "delegar" },
    { label: "Productos frescos", value: "criterio" },
    { label: "Cuidados",         value: "preservar" },
  ];
  return (
    <div className="delegation-line">
      <div className="line-track">
        {stops.map((s, i) => (
          <div key={i} className="stop" style={{left: `${(i / (stops.length - 1)) * 100}%`}}/>
        ))}
      </div>
      <div className="stops" style={{gridTemplateColumns: `repeat(${stops.length}, 1fr)`}}>
        {stops.map((s, i) => (
          <div
            key={i}
            className="stop-label"
            style={{
              textAlign: i === 0 ? "left" : i === stops.length - 1 ? "right" : "center",
              transform: i === 0 ? "translateX(-6px)" : i === stops.length - 1 ? "translateX(6px)" : "none",
            }}
          >
            <div className="role">{s.value}</div>
            <div className="name">{s.label}</div>
          </div>
        ))}
      </div>
      <div className="axis">
        <span>+ tecnología</span>
        <span>+ humano</span>
      </div>
    </div>
  );
};

window.Insight3 = Insight3;
