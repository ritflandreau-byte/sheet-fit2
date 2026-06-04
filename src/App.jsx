import { useState, useMemo, useEffect, useRef } from "react";

function calculate(sheetW, sheetH, objW, objH, gap, margin) {
  if (!sheetW || !sheetH || !objW || !objH) return null;
  const g = gap || 0;
  const m = margin || 0;

  const usableW = sheetW - m * 2;
  const usableH = sheetH - m * 2;

  if (usableW <= 0 || usableH <= 0) return null;

  const colsN = Math.floor((usableW + g) / (objW + g));
  const rowsN = Math.floor((usableH + g) / (objH + g));
  const countN = Math.max(0, colsN) * Math.max(0, rowsN);

  const colsR = Math.floor((usableW + g) / (objH + g));
  const rowsR = Math.floor((usableH + g) / (objW + g));
  const countR = Math.max(0, colsR) * Math.max(0, rowsR);

  const best = countR > countN ? "rotated" : "normal";

  return {
    normal: { cols: Math.max(0, colsN), rows: Math.max(0, rowsN), count: countN },
    rotated: { cols: Math.max(0, colsR), rows: Math.max(0, rowsR), count: countR },
    best,
    bestCount: Math.max(countN, countR),
  };
}

function Logo() {
  const ref = useRef(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const dpr = window.devicePixelRatio || 1;
    const size = 72;
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    canvas.style.width = size + "px";
    canvas.style.height = size + "px";
    ctx.scale(dpr, dpr);

    const gold = "#d4a853";
    const goldFaint = "rgba(212,168,83,0.25)";
    const goldMid = "rgba(212,168,83,0.55)";
    const bg = "#080604";

    // Sheet outline
    ctx.strokeStyle = goldMid;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(9, 6, 44, 54, 3);
    ctx.stroke();

    // Margin dashes
    ctx.strokeStyle = "rgba(212,168,83,0.2)";
    ctx.lineWidth = 0.8;
    ctx.setLineDash([2, 2]);
    ctx.beginPath();
    ctx.roundRect(14, 11, 34, 44, 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Objects grid (2x3)
    const objW = 13, objH = 11, gapX = 4, gapY = 4;
    const startX = 16, startY = 13;
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 2; c++) {
        const x = startX + c * (objW + gapX);
        const y = startY + r * (objH + gapY);
        const alpha = 1 - r * 0.2;
        ctx.fillStyle = `rgba(212,168,83,${0.85 * alpha})`;
        ctx.beginPath();
        ctx.roundRect(x, y, objW, objH, 1.5);
        ctx.fill();
      }
    }

    // Badge circle
    ctx.fillStyle = gold;
    ctx.beginPath();
    ctx.arc(46, 12, 9, 0, Math.PI * 2);
    ctx.fill();

    // Badge number
    ctx.fillStyle = bg;
    ctx.font = "bold 9px monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("6", 46, 12.5);

  }, []);
  return <canvas ref={ref} style={{ display: "block", margin: "0 auto 10px" }} />;
}

function Preview({ sheetW, sheetH, objW, objH, gap, margin, orientation }) {
  if (!sheetW || !sheetH || !objW || !objH) return null;
  const g = gap || 0;
  const m = margin || 0;
  const eW = orientation === "rotated" ? objH : objW;
  const eH = orientation === "rotated" ? objW : objH;

  const maxW = 300, maxH = 190;
  const scale = Math.min(maxW / sheetW, maxH / sheetH);
  const sw = sheetW * scale, sh = sheetH * scale;
  const ow = eW * scale, oh = eH * scale;
  const gs = g * scale, ms = m * scale;

  const usableW = sheetW - m * 2;
  const usableH = sheetH - m * 2;
  const cols = Math.max(0, Math.floor((usableW + g) / (eW + g)));
  const rows = Math.max(0, Math.floor((usableH + g) / (eH + g)));

  const rects = [];
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++)
      rects.push({ x: ms + c * (ow + gs), y: ms + r * (oh + gs) });

  return (
    <div style={{ display: "flex", justifyContent: "center", marginTop: 14 }}>
      <svg width={sw} height={sh} style={{ border: "1.5px solid #d4a853", borderRadius: 4, background: "#100d06" }}>
        {m > 0 && (
          <rect x={ms} y={ms} width={sw - ms * 2} height={sh - ms * 2}
            fill="none" stroke="rgba(212,168,83,0.2)" strokeWidth={0.8} strokeDasharray="3,3" rx={1} />
        )}
        {rects.map((r, i) => (
          <rect key={i} x={r.x} y={r.y} width={ow} height={oh}
            fill="rgba(212,168,83,0.18)" stroke="#d4a853" strokeWidth={0.8} rx={1} />
        ))}
      </svg>
    </div>
  );
}

function Field({ label, value, onChange, unit }) {
  const [focused, setFocused] = useState(false);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
      <label style={{ fontSize: 10, letterSpacing: "0.12em", color: "#a07830", textTransform: "uppercase", fontFamily: "'DM Mono',monospace" }}>
        {label}
      </label>
      <div style={{ display: "flex", alignItems: "center" }}>
        <input
          type="number" min="0" step="any" value={value}
          onChange={e => onChange(e.target.value === "" ? "" : parseFloat(e.target.value))}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          style={{
            background: "#0a0806", border: `1px solid ${focused ? "#d4a853" : "#2e1f08"}`,
            borderRight: "none", color: "#f5e6c8", padding: "8px 10px",
            fontSize: 14, fontFamily: "'DM Mono',monospace", width: "100%",
            outline: "none", borderRadius: "4px 0 0 4px", transition: "border-color 0.15s",
          }}
        />
        <span style={{
          background: "#161008", border: `1px solid ${focused ? "#d4a853" : "#2e1f08"}`,
          color: "#7a5820", padding: "8px 7px", fontSize: 11,
          fontFamily: "'DM Mono',monospace", borderRadius: "0 4px 4px 0",
          whiteSpace: "nowrap", transition: "border-color 0.15s",
        }}>{unit}</span>
      </div>
    </div>
  );
}

function Section({ title, children }) {
  return (
    <div style={{ background: "#0a0806", border: "1px solid #221608", borderRadius: 8, padding: 18, marginBottom: 14 }}>
      <div style={{ fontSize: 9, letterSpacing: "0.22em", color: "#d4a853", textTransform: "uppercase", marginBottom: 14, opacity: 0.85 }}>
        ▸ {title}
      </div>
      {children}
    </div>
  );
}

export default function App() {
  const [sheetW, setSheetW] = useState("");
  const [sheetH, setSheetH] = useState("");
  const [objW, setObjW]     = useState("");
  const [objH, setObjH]     = useState("");
  const [gap, setGap]       = useState("");
  const [margin, setMargin] = useState("");
  const [unit, setUnit]     = useState("in");

  const result = useMemo(
    () => calculate(Number(sheetW), Number(sheetH), Number(objW), Number(objH), Number(gap), Number(margin)),
    [sheetW, sheetH, objW, objH, gap, margin]
  );

  const units = ["in", "mm", "cm", "px"];

  return (
    <div style={{
      minHeight: "100vh", background: "#080604",
      display: "flex", alignItems: "flex-start", justifyContent: "center",
      padding: "36px 16px", fontFamily: "'DM Mono',monospace",
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Mono:wght@300;400;500&family=Playfair+Display:wght@700&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        input[type=number]::-webkit-inner-spin-button,
        input[type=number]::-webkit-outer-spin-button { opacity: 0.25; }
        @keyframes fadeUp { from { opacity:0; transform:translateY(8px) } to { opacity:1; transform:none } }
      `}</style>

      <div style={{ width: "100%", maxWidth: 460 }}>

        {/* Header */}
        <div style={{ textAlign: "center", marginBottom: 28 }}>
          <Logo />
          <h1 style={{ fontFamily: "'Playfair Display',serif", color: "#f0dcb0", fontSize: 24, fontWeight: 700, letterSpacing: "0.04em" }}>
            Sheet Fit
          </h1>
          <div style={{ fontSize: 9, letterSpacing: "0.28em", color: "#7a5820", textTransform: "uppercase", marginTop: 3 }}>
            Layout Calculator
          </div>
          <div style={{ width: 36, height: 1, background: "linear-gradient(90deg,transparent,#d4a853,transparent)", margin: "10px auto 0" }} />
        </div>

        {/* Unit selector */}
        <div style={{ display: "flex", gap: 6, marginBottom: 18, justifyContent: "center" }}>
          {units.map(u => (
            <button key={u} onClick={() => setUnit(u)} style={{
              background: unit === u ? "#d4a853" : "transparent",
              color: unit === u ? "#080604" : "#7a5820",
              border: `1px solid ${unit === u ? "#d4a853" : "#2e1f08"}`,
              padding: "4px 13px", fontSize: 11, letterSpacing: "0.1em",
              fontFamily: "'DM Mono',monospace", cursor: "pointer",
              borderRadius: 3, transition: "all 0.15s",
            }}>{u}</button>
          ))}
        </div>

        <Section title="Sheet / Material">
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <Field label="Width"  value={sheetW} onChange={setSheetW} unit={unit} />
            <Field label="Height" value={sheetH} onChange={setSheetH} unit={unit} />
          </div>
        </Section>

        <Section title="Object / Part">
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <Field label="Width"  value={objW} onChange={setObjW} unit={unit} />
            <Field label="Height" value={objH} onChange={setObjH} unit={unit} />
          </div>
        </Section>

        <Section title="Spacing (optional)">
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <Field label="Gap between objects" value={gap}    onChange={setGap}    unit={unit} />
            <Field label="Margin from edge"    value={margin} onChange={setMargin} unit={unit} />
          </div>
        </Section>

        {/* Results */}
        {result && (
          <div style={{ animation: "fadeUp 0.3s ease" }}>

            <div style={{
              background: "linear-gradient(145deg,#130f05,#0c0a04)",
              border: "1px solid #d4a853", borderRadius: 8,
              padding: "22px 20px", textAlign: "center", marginBottom: 12,
            }}>
              <div style={{ fontSize: 9, letterSpacing: "0.25em", color: "#a07830", textTransform: "uppercase", marginBottom: 6 }}>
                Best fit · {result.best === "rotated" ? "rotated 90°" : "standard"}
              </div>
              <div style={{ fontSize: 60, fontWeight: 700, color: "#d4a853", lineHeight: 1, fontFamily: "'Playfair Display',serif" }}>
                {result.bestCount}
              </div>
              <div style={{ fontSize: 11, color: "#a07830", marginTop: 3 }}>objects per sheet</div>
              <div style={{ fontSize: 10, color: "#5a3e10", marginTop: 6 }}>
                {result.best === "rotated"
                  ? `${result.rotated.cols} cols × ${result.rotated.rows} rows`
                  : `${result.normal.cols} cols × ${result.normal.rows} rows`}
              </div>

              <Preview
                sheetW={Number(sheetW)} sheetH={Number(sheetH)}
                objW={Number(objW)} objH={Number(objH)}
                gap={Number(gap)} margin={Number(margin)}
                orientation={result.best}
              />
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 16 }}>
              {[
                { label: "Standard",   key: "normal",   data: result.normal },
                { label: "Rotated 90°", key: "rotated", data: result.rotated },
              ].map(({ label, key, data }) => (
                <div key={key} style={{
                  background: "#0a0806",
                  border: `1px solid ${result.best === key ? "#d4a85344" : "#1a1005"}`,
                  borderRadius: 6, padding: 14, textAlign: "center",
                }}>
                  <div style={{ fontSize: 9, letterSpacing: "0.15em", color: "#5a3e10", textTransform: "uppercase", marginBottom: 6 }}>
                    {label}
                  </div>
                  <div style={{ fontSize: 28, fontWeight: 700, color: result.best === key ? "#d4a853" : "#4a3010", fontFamily: "'Playfair Display',serif" }}>
                    {data.count}
                  </div>
                  <div style={{ fontSize: 10, color: "#3a2808", marginTop: 2 }}>
                    {data.cols}c × {data.rows}r
                  </div>
                </div>
              ))}
            </div>

            {result.bestCount === 0 && (
              <div style={{ textAlign: "center", color: "#a04030", fontSize: 11, letterSpacing: "0.05em" }}>
                ⚠ Object is too large to fit within the usable area
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
