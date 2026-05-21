/* Tiny markdown parser tuned for this artefact's structure.
   Format:

   ---
   title: "..."
   eyebrow: "..."
   ---

   ## thesis
   Texto plano. _resaltado accent_. **negrita**. [anclaje](#stat-id).

   ## thesis-sub
   Una línea o varias.

   ## stat
   value: 63.5
   decimals: 1
   label: Pérdida de capacidades mentales
   sub: Preocupación señalada...
   source: Encuesta Más allá de la adopción
   anchor: stat-mental

   ## argument
   - [q-a q-b] Texto del argumento con **negrita** y [anclaje](#stat-mental).
   - [stat-id] Otro item.

   ## quote q-docente
   tag: Participante
   attr: Usuaria · 30s · docente · pareja e hijos pequeños
   > Cita en una o varias líneas.

   ## quote q-han ref
   tag: Referente
   attr: Byung-Chul Han · Oviedo, oct. 2025
   > Cita externa (ref = referente).

   ## entry
   num: "01"
   route: insight-1
   title: Hacer visible y gobernable...
   blurb: El hogar se gestiona desde un ecosistema...
*/

const parseDoc = (md) => {
  const lines = md.replace(/\r\n/g, "\n").split("\n");
  const doc = { fm: {}, sections: [] };
  let i = 0;

  // Frontmatter
  if (lines[0].trim() === "---") {
    i = 1;
    while (i < lines.length && lines[i].trim() !== "---") {
      const m = lines[i].match(/^([\w-]+):\s*(.*)$/);
      if (m) doc.fm[m[1].trim()] = m[2].trim().replace(/^"|"$/g, "");
      i++;
    }
    i++;
  }

  // Sections
  let cur = null;
  for (; i < lines.length; i++) {
    const line = lines[i];
    const h = line.match(/^##\s+(\S+)(?:\s+(.*))?$/);
    if (h) {
      if (cur) doc.sections.push(cur);
      const flags = h[2] ? h[2].split(/\s+/).filter(Boolean) : [];
      cur = {
        type: h[1],
        id: flags.find((f) => !["ref", "expert"].includes(f)) || null,
        ref: flags.includes("ref") || flags.includes("expert"),
        props: {},
        text: [],
        items: [],
        quote: [],
      };
      continue;
    }
    if (!cur) continue;

    const kv = line.match(/^([a-zA-Z][\w-]*?):\s+(.*)$/);
    if (kv) { cur.props[kv[1]] = kv[2].trim(); continue; }

    if (/^\s*-\s+/.test(line)) {
      cur.items.push(line.replace(/^\s*-\s+/, ""));
      continue;
    }
    if (/^>\s?/.test(line)) {
      cur.quote.push(line.replace(/^>\s?/, ""));
      continue;
    }
    if (line.startsWith("  ") && cur.items.length) {
      cur.items[cur.items.length - 1] += " " + line.trim();
      continue;
    }
    if (line.trim()) cur.text.push(line);
  }
  if (cur) doc.sections.push(cur);
  return doc;
};

/* Inline renderer — returns array of React nodes.
   Order matters: parse markdown links first, then bold, then em. */
const renderInline = (text, ctx) => {
  if (!text) return null;

  // Tokenise: [text](#id) | **bold** | _em_ | plain
  const tokens = [];
  const re = /(\[([^\]]+)\]\(#([\w-]+)\))|(\*\*([^*]+)\*\*)|(_([^_]+)_)/g;
  let last = 0;
  let m;
  while ((m = re.exec(text)) !== null) {
    if (m.index > last) tokens.push({ kind: "t", v: text.slice(last, m.index) });
    if (m[1]) tokens.push({ kind: "a", text: m[2], id: m[3] });
    else if (m[4]) tokens.push({ kind: "b", v: m[5] });
    else if (m[6]) tokens.push({ kind: "i", v: m[7] });
    last = m.index + m[0].length;
  }
  if (last < text.length) tokens.push({ kind: "t", v: text.slice(last) });

  return tokens.map((t, k) => {
    if (t.kind === "t") return t.v;
    if (t.kind === "b") return <strong key={k}>{t.v}</strong>;
    if (t.kind === "i") return <em key={k}>{t.v}</em>;
    if (t.kind === "a") return ctx
      ? <Anchor key={k} id={t.id} ctx={ctx}>{t.text}</Anchor>
      : <span key={k} className="anchor">{t.text}</span>;
    return null;
  });
};

/* Pull list of sections by type */
const sectionsOf = (doc, type) => doc.sections.filter((s) => s.type === type);
const firstOf    = (doc, type) => doc.sections.find((s) => s.type === type);

/* Hook: load + parse a markdown file from /content/ */
const useMarkdown = (path) => {
  const [doc, setDoc] = React.useState(null);
  const [err, setErr] = React.useState(null);
  React.useEffect(() => {
    let cancel = false;
    fetch(path)
      .then((r) => { if (!r.ok) throw new Error(r.status + " " + path); return r.text(); })
      .then((t) => { if (!cancel) setDoc(parseDoc(t)); })
      .catch((e) => { if (!cancel) setErr(e.message); });
    return () => { cancel = true; };
  }, [path]);
  return { doc, err };
};

/* Parses argument item:  "[a b c] texto..."  → { anchors, text } */
const parseArgItem = (raw) => {
  const m = raw.match(/^\[([^\]]+)\]\s*(.*)$/s);
  if (!m) return { anchors: "", text: raw };
  return { anchors: m[1].trim(), text: m[2].trim() };
};

window.parseDoc      = parseDoc;
window.renderInline  = renderInline;
window.sectionsOf    = sectionsOf;
window.firstOf       = firstOf;
window.useMarkdown   = useMarkdown;
window.parseArgItem  = parseArgItem;
