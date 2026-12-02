import { useState, useEffect, useRef, useCallback } from "react";
 
/* ─── Global CSS injection ──────────────────────────────────────────────────── */
const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Space+Mono:wght@400;700&family=DM+Sans:wght@300;400;500&display=swap');
  *,*::before,*::after{box-sizing:border-box;margin:0;padding:0;}
  :root{
    --bg:#020408; --s1:rgba(255,255,255,0.03); --s2:rgba(255,255,255,0.06);
    --br:rgba(255,255,255,0.07); --br2:rgba(255,255,255,0.13);
    --cyan:#00f5d4; --red:#ff2d55; --amber:#ffbe0b; --purple:#bf5af2; --blue:#0a84ff;
    --tx:#f0f0f0; --muted:rgba(240,240,240,0.42);
    --fd:'Bebas Neue',sans-serif; --fm:'Space Mono',monospace; --fb:'DM Sans',sans-serif;
  }
  body{background:var(--bg);color:var(--tx);font-family:var(--fb);overflow-x:hidden;}
  ::-webkit-scrollbar{width:4px;height:4px;}
  ::-webkit-scrollbar-track{background:transparent;}
  ::-webkit-scrollbar-thumb{background:rgba(0,245,212,0.3);border-radius:2px;}
 
  .grid-bg{
    position:fixed;inset:0;z-index:0;pointer-events:none;
    background-image:linear-gradient(rgba(0,245,212,0.035) 1px,transparent 1px),
      linear-gradient(90deg,rgba(0,245,212,0.035) 1px,transparent 1px);
    background-size:60px 60px;
    animation:gridMove 24s linear infinite;
  }
  @keyframes gridMove{0%{background-position:0 0;}100%{background-position:60px 60px;}}
 
  .pcanvas{position:fixed;inset:0;z-index:0;pointer-events:none;}
  .orb{position:fixed;border-radius:50%;filter:blur(130px);pointer-events:none;z-index:0;animation:orbF 14s ease-in-out infinite;}
  .o1{width:480px;height:480px;background:rgba(0,245,212,0.07);top:-160px;left:-160px;}
  .o2{width:420px;height:420px;background:rgba(255,45,85,0.055);bottom:-120px;right:-120px;animation-delay:-7s;}
  .o3{width:320px;height:320px;background:rgba(191,90,242,0.05);top:35%;left:45%;animation-delay:-3.5s;}
  @keyframes orbF{0%,100%{transform:translate(0,0)scale(1);}33%{transform:translate(28px,-18px)scale(1.04);}66%{transform:translate(-18px,28px)scale(0.96);}}
 
  .scanlines{position:fixed;inset:0;z-index:1;pointer-events:none;
    background:repeating-linear-gradient(0deg,transparent,transparent 2px,rgba(0,0,0,0.028) 2px,rgba(0,0,0,0.028) 4px);}
  .content{position:relative;z-index:2;}
 
  .glitch{position:relative;animation:gMain 9s infinite;}
  .glitch::before,.glitch::after{content:attr(data-text);position:absolute;top:0;left:0;width:100%;font:inherit;}
  .glitch::before{color:var(--cyan);animation:g1 9s infinite;clip-path:polygon(0 0,100% 0,100% 33%,0 33%);}
  .glitch::after{color:var(--red);animation:g2 9s infinite;clip-path:polygon(0 67%,100% 67%,100% 100%,0 100%);}
  @keyframes gMain{0%,95%,100%{transform:none;}96%{transform:skewX(-1deg);}97%{transform:skewX(1deg);}}
  @keyframes g1{0%,94%,100%{transform:none;opacity:0;}95%{transform:translate(-3px,1px);opacity:0.9;}96%{transform:translate(3px,-1px);opacity:0.9;}97%{opacity:0;}}
  @keyframes g2{0%,94%,100%{transform:none;opacity:0;}95%{transform:translate(3px,1px);opacity:0.9;}96%{transform:translate(-3px,-1px);opacity:0.9;}97%{opacity:0;}}
 
  .cblink{animation:blink 1s step-end infinite;}
  @keyframes blink{0%,100%{opacity:1;}50%{opacity:0;}}
 
  .reveal{animation:revUp 0.55s cubic-bezier(0.16,1,0.3,1) both;}
  @keyframes revUp{from{opacity:0;transform:translateY(22px);}to{opacity:1;transform:translateY(0);}}
 
  .hglow{transition:border-color 0.3s,box-shadow 0.3s,transform 0.3s;}
  .hglow:hover{border-color:rgba(0,245,212,0.28)!important;box-shadow:0 0 28px rgba(0,245,212,0.07),inset 0 0 28px rgba(0,245,212,0.02);transform:translateY(-2px);}
 
  .neon-btn{
    position:relative;overflow:hidden;background:transparent;
    border:1px solid var(--cyan);color:var(--cyan);
    font-family:var(--fm);font-size:12px;letter-spacing:2px;text-transform:uppercase;
    padding:12px 26px;cursor:pointer;transition:all 0.3s;
    clip-path:polygon(8px 0%,100% 0%,calc(100% - 8px) 100%,0% 100%);white-space:nowrap;
  }
  .neon-btn::before{content:'';position:absolute;inset:0;background:var(--cyan);opacity:0;transition:opacity 0.3s;}
  .neon-btn:hover{color:#000;box-shadow:0 0 22px rgba(0,245,212,0.45);}
  .neon-btn:hover::before{opacity:1;}
  .neon-btn span{position:relative;z-index:1;}
  .neon-btn:disabled{opacity:0.38;cursor:not-allowed;}
 
  .sinput{
    flex:1;background:rgba(255,255,255,0.03);border:1px solid var(--br2);
    color:var(--tx);font-family:var(--fm);font-size:13px;
    padding:12px 18px;outline:none;letter-spacing:1px;
    clip-path:polygon(6px 0%,100% 0%,calc(100% - 6px) 100%,0% 100%);
    transition:border-color 0.3s,box-shadow 0.3s;
  }
  .sinput::placeholder{color:rgba(240,240,240,0.22);}
  .sinput:focus{border-color:var(--cyan);box-shadow:0 0 18px rgba(0,245,212,0.1);}
 
  .ctag{
    padding:5px 13px;border:1px solid var(--br2);background:transparent;
    color:var(--muted);font-family:var(--fm);font-size:10px;cursor:pointer;letter-spacing:1px;
    transition:all 0.2s;clip-path:polygon(5px 0%,100% 0%,calc(100% - 5px) 100%,0% 100%);
  }
  .ctag:hover{border-color:var(--cyan);color:var(--cyan);background:rgba(0,245,212,0.06);}
 
  .scard{background:var(--s1);border:1px solid var(--br);padding:14px 16px;position:relative;overflow:hidden;transition:border-color 0.3s,box-shadow 0.3s,transform 0.3s;}
  .scard::before{content:'';position:absolute;top:0;left:0;right:0;height:1px;background:linear-gradient(90deg,transparent,var(--cyan),transparent);opacity:0;transition:opacity 0.3s;}
  .scard:hover::before{opacity:1;}
  .scard:hover{border-color:rgba(0,245,212,0.25);transform:translateY(-2px);}
 
  .hcard{
    min-width:60px;text-align:center;padding:12px 8px;border:1px solid var(--br);
    background:var(--s1);flex-shrink:0;transition:all 0.22s;
    clip-path:polygon(4px 0%,100% 0%,calc(100% - 4px) 100%,0% 100%);
  }
  .hcard:hover{border-color:rgba(0,245,212,0.38);background:rgba(0,245,212,0.05);transform:translateY(-4px);}
 
  .badge{display:inline-block;padding:3px 11px;font-family:var(--fm);font-size:10px;letter-spacing:2px;text-transform:uppercase;clip-path:polygon(5px 0%,100% 0%,calc(100% - 5px) 100%,0% 100%);}
 
  .drow{display:flex;align-items:center;justify-content:space-between;padding:11px 0;border-bottom:1px solid var(--br);transition:background 0.2s,padding 0.2s;flex-wrap:wrap;gap:6px;}
  .drow:hover{background:rgba(255,255,255,0.018);padding-left:8px;padding-right:8px;}
 
  .pulse{animation:pulse 1.5s ease-in-out infinite;}
  @keyframes pulse{0%,100%{opacity:1;}50%{opacity:0.35;}}
 
  .ctr{position:absolute;top:0;right:0;width:18px;height:18px;border-top:1px solid var(--cyan);border-right:1px solid var(--cyan);}
  .cbl{position:absolute;bottom:0;left:0;width:18px;height:18px;border-bottom:1px solid var(--cyan);border-left:1px solid var(--cyan);}
 
  .slabel{font-family:var(--fm);font-size:10px;letter-spacing:3px;color:var(--cyan);text-transform:uppercase;margin-bottom:12px;display:flex;align-items:center;gap:8px;}
  .slabel::after{content:'';flex:1;height:1px;background:linear-gradient(90deg,rgba(0,245,212,0.38),transparent);}
 
  .cwrap{position:relative;border:1px solid var(--br);background:var(--s1);padding:16px;overflow:hidden;}
  .cwrap::before{content:'';position:absolute;inset:0;background:radial-gradient(ellipse at 50% 100%,rgba(0,245,212,0.04) 0%,transparent 70%);pointer-events:none;}
 
  .temp-big{
    font-family:var(--fd);line-height:0.88;
    background:linear-gradient(135deg,#fff 0%,var(--cyan) 100%);
    -webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text;
    filter:drop-shadow(0 0 28px rgba(0,245,212,0.28));
  }
  @keyframes countIn{from{opacity:0;transform:translateY(12px);}to{opacity:1;transform:translateY(0);}}
  .cin{animation:countIn 0.5s ease both;}
`;
 
function injectCSS() {
  if (document.getElementById("wapp-css")) return;
  const s = document.createElement("style");
  s.id = "wapp-css"; s.textContent = CSS;
  document.head.appendChild(s);
}
 
/* ─── Particle Field ─────────────────────────────────────────────────────────── */
function Particles() {
  const ref = useRef(null);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext("2d");
    let W, H, pts, raf;
    const resize = () => { W = canvas.width = window.innerWidth; H = canvas.height = window.innerHeight; };
    const init = () => {
      resize();
      pts = Array.from({ length: 75 }, () => ({
        x: Math.random() * W, y: Math.random() * H,
        r: Math.random() * 1.4 + 0.3,
        vx: (Math.random() - 0.5) * 0.28,
        vy: (Math.random() - 0.5) * 0.28,
        a: Math.random() * 0.5 + 0.1,
        c: Math.random() > 0.72 ? "#00f5d4" : Math.random() > 0.5 ? "#ff2d55" : "#ffffff",
      }));
    };
    const draw = () => {
      ctx.clearRect(0, 0, W, H);
      pts.forEach(p => {
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0) p.x = W; if (p.x > W) p.x = 0;
        if (p.y < 0) p.y = H; if (p.y > H) p.y = 0;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.c; ctx.globalAlpha = p.a; ctx.fill();
      });
      for (let i = 0; i < pts.length; i++) {
        for (let j = i + 1; j < pts.length; j++) {
          const dx = pts[i].x - pts[j].x, dy = pts[i].y - pts[j].y;
          const d = Math.sqrt(dx * dx + dy * dy);
          if (d < 110) {
            ctx.beginPath(); ctx.moveTo(pts[i].x, pts[i].y); ctx.lineTo(pts[j].x, pts[j].y);
            ctx.strokeStyle = `rgba(0,245,212,${0.055 * (1 - d / 110)})`; ctx.lineWidth = 0.5;
            ctx.globalAlpha = 1; ctx.stroke();
          }
        }
      }
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(draw);
    };
    init(); draw();
    window.addEventListener("resize", init);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", init); };
  }, []);
  return <canvas ref={ref} className="pcanvas" />;
}
 
/* ─── Charts ─────────────────────────────────────────────────────────────────── */
function TempChart({ maxT, minT, labels }) {
  const ref = useRef(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || !maxT.length) return;
    const ctx = canvas.getContext("2d");
    const dpr = window.devicePixelRatio || 1;
    const W = canvas.offsetWidth, H = canvas.offsetHeight;
    canvas.width = W * dpr; canvas.height = H * dpr; ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, W, H);
    const pad = { t: 18, r: 14, b: 26, l: 38 };
    const cW = W - pad.l - pad.r, cH = H - pad.t - pad.b;
    const all = [...maxT, ...minT];
    const minV = Math.min(...all) - 3, maxV = Math.max(...all) + 3;
    const xs = i => pad.l + (i / (maxT.length - 1)) * cW;
    const ys = v => pad.t + cH - ((v - minV) / (maxV - minV)) * cH;
    for (let i = 0; i <= 4; i++) {
      const y = pad.t + (i / 4) * cH;
      ctx.strokeStyle = "rgba(255,255,255,0.05)"; ctx.lineWidth = 1; ctx.setLineDash([4, 4]);
      ctx.beginPath(); ctx.moveTo(pad.l, y); ctx.lineTo(W - pad.r, y); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = "rgba(240,240,240,0.32)"; ctx.font = "10px 'Space Mono'"; ctx.textAlign = "right";
      ctx.fillText((maxV - (i / 4) * (maxV - minV)).toFixed(0) + "°", pad.l - 5, y + 4);
    }
    ctx.fillStyle = "rgba(240,240,240,0.32)"; ctx.font = "10px 'Space Mono'"; ctx.textAlign = "center";
    labels.forEach((l, i) => ctx.fillText(l, xs(i), H - 3));
    const area = (data, color) => {
      ctx.beginPath();
      data.forEach((v, i) => i === 0 ? ctx.moveTo(xs(i), ys(v)) : ctx.lineTo(xs(i), ys(v)));
      ctx.lineTo(xs(data.length - 1), H - pad.b); ctx.lineTo(xs(0), H - pad.b); ctx.closePath();
      ctx.fillStyle = color; ctx.globalAlpha = 0.07; ctx.fill(); ctx.globalAlpha = 1;
    };
    area(maxT, "#ff2d55"); area(minT, "#00f5d4");
    const line = (data, color) => {
      ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.shadowColor = color; ctx.shadowBlur = 10;
      ctx.beginPath();
      data.forEach((v, i) => i === 0 ? ctx.moveTo(xs(i), ys(v)) : ctx.lineTo(xs(i), ys(v)));
      ctx.stroke(); ctx.shadowBlur = 0;
      data.forEach((v, i) => {
        ctx.beginPath(); ctx.arc(xs(i), ys(v), 3.5, 0, Math.PI * 2);
        ctx.fillStyle = color; ctx.shadowColor = color; ctx.shadowBlur = 12; ctx.fill(); ctx.shadowBlur = 0;
      });
    };
    line(maxT, "#ff2d55"); line(minT, "#00f5d4");
  }, [maxT, minT, labels]);
  return <canvas ref={ref} style={{ width: "100%", height: "100%" }} />;
}
 
function PrecipChart({ data, labels }) {
  const ref = useRef(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || !data.length) return;
    const ctx = canvas.getContext("2d");
    const dpr = window.devicePixelRatio || 1;
    const W = canvas.offsetWidth, H = canvas.offsetHeight;
    canvas.width = W * dpr; canvas.height = H * dpr; ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, W, H);
    const pad = { t: 14, r: 14, b: 26, l: 42 };
    const cW = W - pad.l - pad.r, cH = H - pad.t - pad.b;
    const maxV = Math.max(...data, 0.1);
    const bW = (cW / data.length) * 0.55;
    for (let i = 0; i <= 4; i++) {
      const y = pad.t + (i / 4) * cH;
      ctx.strokeStyle = "rgba(255,255,255,0.05)"; ctx.lineWidth = 1; ctx.setLineDash([4, 4]);
      ctx.beginPath(); ctx.moveTo(pad.l, y); ctx.lineTo(W - pad.r, y); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = "rgba(240,240,240,0.32)"; ctx.font = "10px 'Space Mono'"; ctx.textAlign = "right";
      ctx.fillText((maxV - (i / 4) * maxV).toFixed(1), pad.l - 4, y + 4);
    }
    data.forEach((v, i) => {
      const x = pad.l + (i + 0.5) * (cW / data.length);
      const bH = Math.max((v / maxV) * cH, 2);
      const y = pad.t + cH - bH;
      const grad = ctx.createLinearGradient(0, y, 0, y + bH);
      grad.addColorStop(0, "#0a84ff"); grad.addColorStop(1, "rgba(10,132,255,0.08)");
      ctx.fillStyle = grad; ctx.shadowColor = "#0a84ff"; ctx.shadowBlur = 10;
      ctx.beginPath(); ctx.roundRect(x - bW / 2, y, bW, bH, 2); ctx.fill(); ctx.shadowBlur = 0;
      ctx.fillStyle = "rgba(240,240,240,0.32)"; ctx.font = "10px 'Space Mono'"; ctx.textAlign = "center";
      ctx.fillText(labels[i], x, H - 3);
    });
  }, [data, labels]);
  return <canvas ref={ref} style={{ width: "100%", height: "100%" }} />;
}
 
/* ─── Helpers ─────────────────────────────────────────────────────────────────── */
const wCode = w => {
  if (w === 0) return { icon: "☀️", label: "Clear sky" };
  if (w <= 2) return { icon: "⛅", label: "Partly cloudy" };
  if (w === 3) return { icon: "☁️", label: "Overcast" };
  if (w <= 49) return { icon: "🌫️", label: "Foggy" };
  if (w <= 57) return { icon: "🌦️", label: "Drizzle" };
  if (w <= 67) return { icon: "🌧️", label: "Rain" };
  if (w <= 77) return { icon: "❄️", label: "Snow" };
  if (w <= 82) return { icon: "🌦️", label: "Showers" };
  if (w <= 86) return { icon: "🌨️", label: "Snow showers" };
  if (w <= 99) return { icon: "⛈️", label: "Thunderstorm" };
  return { icon: "🌡️", label: "Unknown" };
};
const wDir = d => ["N","NE","E","SE","S","SW","W","NW"][Math.round(d/45)%8];
const uvInfo = u => {
  if (u <= 2) return { label: "LOW", color: "#00f5d4" };
  if (u <= 5) return { label: "MOD", color: "#ffbe0b" };
  if (u <= 7) return { label: "HIGH", color: "#ff9f0a" };
  return { label: "XHIGH", color: "#ff2d55" };
};
const tCol = t => t > 38 ? "#ff2d55" : t > 30 ? "#ff9f0a" : t > 22 ? "#ffbe0b" : t > 14 ? "#00f5d4" : "#0a84ff";
const QUICK = ["Mumbai","London","Tokyo","New York","Sydney","Dubai","Paris","Singapore","Cairo","Berlin"];
const DAYS = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
 
function StatCard({ icon, label, value, color, delay = 0 }) {
  return (
    <div className="scard reveal" style={{ animationDelay: `${delay}ms`, position: "relative" }}>
      <div className="ctr" /><div className="cbl" />
      <div style={{ fontFamily: "var(--fm)", fontSize: 10, letterSpacing: 2, color: "var(--muted)", marginBottom: 8, textTransform: "uppercase" }}>
        {icon} {label}
      </div>
      <div style={{ fontFamily: "var(--fm)", fontSize: 15, fontWeight: 700, color: color || "var(--cyan)" }}>{value}</div>
    </div>
  );
}
 
/* ─── App ───────────────────────────────────────────────────────────────────── */
export default function App() {
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [weather, setWeather] = useState(null);
  const [city, setCity] = useState(null);
  const [boot, setBoot] = useState("");
  const [booted, setBooted] = useState(false);
 
  useEffect(() => { injectCSS(); }, []);
 
  useEffect(() => {
    const lines = ["INITIALIZING WEATHERCORE v4.2...", "LINKING GLOBAL SENSOR NODES...", "ATMOSPHERIC MODULES ONLINE.", "SYSTEM READY ▸"];
    let li = 0, ci = 0, cur = "";
    const t = setInterval(() => {
      if (li >= lines.length) { clearInterval(t); setBooted(true); return; }
      const line = lines[li];
      if (ci < line.length) { cur += line[ci]; ci++; setBoot(cur); }
      else { cur += "\n"; li++; ci = 0; setBoot(cur); }
    }, 26);
    return () => clearInterval(t);
  }, []);
 
  const search = useCallback(async (cn) => {
    const q = (cn || query).trim();
    if (!q) return;
    setLoading(true); setError(""); setWeather(null); setCity(null);
    try {
      const gr = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=5&language=en&format=json`);
      const gd = await gr.json();
      if (!gd.results?.length) throw new Error("CITY NOT FOUND. CHECK COORDINATES.");
      const c = gd.results[0];
      const wr = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${c.latitude}&longitude=${c.longitude}` +
        `&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,` +
        `wind_speed_10m,wind_direction_10m,wind_gusts_10m,surface_pressure,cloud_cover,uv_index,dew_point_2m` +
        `&hourly=temperature_2m,precipitation_probability,weather_code` +
        `&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,` +
        `precipitation_probability_max,wind_speed_10m_max,sunrise,sunset` +
        `&timezone=auto&forecast_days=7&wind_speed_unit=kmh`
      );
      const wd = await wr.json();
      setCity(c); setWeather(wd);
    } catch (e) { setError(e.message); }
    finally { setLoading(false); }
  }, [query]);
 
  const c = weather?.current;
  const daily = weather?.daily;
  const hourly = weather?.hourly;
  const wc = c ? wCode(c.weather_code) : null;
  const uv = c ? uvInfo(c.uv_index || 0) : null;
  const nowH = new Date().getHours();
  const dayLabels = daily?.time.map((t, i) => i === 0 ? "NOW" : DAYS[new Date(t).getDay()]) || [];
  const localTime = city ? new Date().toLocaleString("en-US", { timeZone: city.timezone, weekday: "short", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" }) : "";
  const tc = c ? tCol(c.temperature_2m) : "#00f5d4";
  const alerts = [];
  if (c?.wind_speed_10m > 60) alerts.push({ t: "⚡ HIGH WINDS", bg: "rgba(255,45,85,0.14)", tc: "#ff2d55" });
  if (c?.precipitation > 5) alerts.push({ t: "🌧 HEAVY RAIN", bg: "rgba(10,132,255,0.14)", tc: "#0a84ff" });
  if ((c?.uv_index || 0) > 7) alerts.push({ t: "☀ EXTREME UV", bg: "rgba(255,190,11,0.14)", tc: "#ffbe0b" });
 
  return (
    <div style={{ minHeight: "100vh" }}>
      <div className="grid-bg" />
      <Particles />
      <div className="orb o1" /><div className="orb o2" /><div className="orb o3" />
      <div className="scanlines" />
 
      <div className="content" style={{ padding: "28px 20px", maxWidth: 1000, margin: "0 auto" }}>
 
        {/* Boot */}
        {!booted && (
          <div style={{ marginBottom: 28, padding: "18px 22px", border: "1px solid rgba(0,245,212,0.18)", background: "rgba(0,245,212,0.025)" }}>
            <pre style={{ fontFamily: "var(--fm)", fontSize: 11, color: "#00f5d4", lineHeight: 1.9, whiteSpace: "pre-wrap" }}>
              {boot}<span className="cblink">█</span>
            </pre>
          </div>
        )}
 
        {/* Header */}
        <div style={{ marginBottom: 28, borderBottom: "1px solid var(--br)", paddingBottom: 22 }}>
          <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
            <div>
              <div style={{ fontFamily: "var(--fm)", fontSize: 10, letterSpacing: 4, color: "var(--cyan)", marginBottom: 6, opacity: 0.65 }}>
                // ATMOSPHERIC INTELLIGENCE SYSTEM
              </div>
              <h1 className="glitch" data-text="WEATHERCORE" style={{ fontFamily: "var(--fd)", fontSize: "clamp(50px,8vw,96px)", letterSpacing: 5, color: "#fff", lineHeight: 1 }}>
                WEATHERCORE
              </h1>
              <div style={{ fontFamily: "var(--fm)", fontSize: 10, color: "var(--muted)", marginTop: 6, letterSpacing: 2 }}>
                GLOBAL SENSOR NETWORK · LIVE DATA · OPEN-METEO API
              </div>
            </div>
            <div style={{ fontFamily: "var(--fm)", fontSize: 10, color: "var(--muted)", textAlign: "right", lineHeight: 2.2 }}>
              <div style={{ color: "var(--cyan)" }}>● LIVE FEED</div>
              <div>180+ COUNTRIES</div>
              <div>15-MIN UPDATES</div>
            </div>
          </div>
        </div>
 
        {/* Search */}
        <div style={{ marginBottom: 28 }}>
          <div style={{ display: "flex", gap: 10, marginBottom: 14 }}>
            <input className="sinput" value={query} onChange={e => setQuery(e.target.value)} onKeyDown={e => e.key === "Enter" && search()} placeholder="ENTER CITY NAME..." />
            <button className="neon-btn" onClick={() => search()} disabled={loading}>
              <span>{loading ? "SCANNING..." : "SEARCH"}</span>
            </button>
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
            <span style={{ fontFamily: "var(--fm)", fontSize: 10, letterSpacing: 2, color: "var(--muted)" }}>NODES ▸</span>
            {QUICK.map(city => (
              <button key={city} className="ctag" onClick={() => { setQuery(city); search(city); }}>{city}</button>
            ))}
          </div>
        </div>
 
        {/* Loading */}
        {loading && (
          <div style={{ textAlign: "center", padding: "64px 0" }}>
            <div className="pulse" style={{ fontFamily: "var(--fd)", fontSize: 72, color: "var(--cyan)", letterSpacing: 10 }}>SCANNING</div>
            <div style={{ fontFamily: "var(--fm)", fontSize: 10, color: "var(--muted)", marginTop: 14, letterSpacing: 4 }}>ESTABLISHING ATMOSPHERIC LINK...</div>
            <div style={{ display: "flex", justifyContent: "center", gap: 8, marginTop: 20 }}>
              {[0,1,2,3,4].map(i => <div key={i} style={{ width: 6, height: 6, background: "var(--cyan)", borderRadius: "50%", animation: `pulse 1.2s ${i*0.2}s infinite` }} />)}
            </div>
          </div>
        )}
 
        {/* Error */}
        {error && (
          <div style={{ border: "1px solid rgba(255,45,85,0.4)", background: "rgba(255,45,85,0.06)", padding: "14px 18px", fontFamily: "var(--fm)", fontSize: 12, color: "#ff2d55", letterSpacing: 1 }}>
            ⚠ ERROR — {error}
          </div>
        )}
 
        {/* Results */}
        {weather && city && c && (
          <>
            {/* City hero */}
            <div className="reveal" style={{ border: "1px solid var(--br2)", background: "var(--s1)", padding: "22px", marginBottom: 14, position: "relative", overflow: "hidden" }}>
              <div className="ctr" /><div className="cbl" />
              <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 2, background: `linear-gradient(90deg,transparent,${tc},transparent)` }} />
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 16 }}>
                <div>
                  <div style={{ fontFamily: "var(--fm)", fontSize: 10, letterSpacing: 3, color: "var(--cyan)", marginBottom: 8 }}>// TARGET ACQUIRED</div>
                  <div style={{ fontFamily: "var(--fd)", fontSize: "clamp(26px,5vw,52px)", letterSpacing: 2, color: "#fff", lineHeight: 1.1 }}>
                    {city.name.toUpperCase()}
                    {city.admin1 && <span style={{ color: "var(--muted)", fontSize: "0.58em" }}> / {city.admin1.toUpperCase()}</span>}
                  </div>
                  <div style={{ fontFamily: "var(--fm)", fontSize: 10, color: "var(--muted)", marginTop: 6, letterSpacing: 1 }}>
                    {city.country.toUpperCase()} · {city.latitude.toFixed(3)}°N {Math.abs(city.longitude).toFixed(3)}°{city.longitude >= 0 ? "E" : "W"}
                    {city.elevation ? ` · ELEV ${Math.round(city.elevation)}M` : ""}
                    {city.population ? ` · POP ${city.population.toLocaleString()}` : ""}
                  </div>
                  <div style={{ fontFamily: "var(--fm)", fontSize: 10, color: "rgba(0,245,212,0.55)", marginTop: 4, letterSpacing: 1 }}>
                    🕐 {localTime} · {city.timezone}
                  </div>
                  <div style={{ marginTop: 12, display: "flex", gap: 8, flexWrap: "wrap" }}>
                    {alerts.length > 0
                      ? alerts.map((a, i) => <span key={i} className="badge" style={{ background: a.bg, color: a.tc }}>{a.t}</span>)
                      : <span className="badge" style={{ background: "rgba(0,245,212,0.1)", color: "var(--cyan)" }}>✓ NOMINAL CONDITIONS</span>
                    }
                  </div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <div style={{ fontSize: 50, lineHeight: 1 }}>{wc.icon}</div>
                  <div className="temp-big cin" style={{ fontSize: "clamp(60px,10vw,108px)", color: tc }}>
                    {Math.round(c.temperature_2m)}°
                  </div>
                  <div style={{ fontFamily: "var(--fm)", fontSize: 11, color: "var(--muted)", letterSpacing: 1, marginTop: 4 }}>
                    FEELS {Math.round(c.apparent_temperature)}° · {wc.label.toUpperCase()}
                  </div>
                </div>
              </div>
            </div>
 
            {/* Stats */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4,minmax(0,1fr))", gap: 10, marginBottom: 10 }}>
              <StatCard icon="💧" label="HUMIDITY" value={`${c.relative_humidity_2m}%`} color="#0a84ff" delay={0} />
              <StatCard icon="🌬" label="WIND" value={`${Math.round(c.wind_speed_10m)} KM/H`} color="#bf5af2" delay={60} />
              <StatCard icon="🧭" label="DIRECTION" value={`${wDir(c.wind_direction_10m)} ${Math.round(c.wind_direction_10m)}°`} color="#bf5af2" delay={120} />
              <StatCard icon="💨" label="GUSTS" value={`${Math.round(c.wind_gusts_10m)} KM/H`} color="#ff9f0a" delay={180} />
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4,minmax(0,1fr))", gap: 10, marginBottom: 16 }}>
              <StatCard icon="🔵" label="PRESSURE" value={`${Math.round(c.surface_pressure)} HPA`} color="#00f5d4" delay={240} />
              <StatCard icon="☁" label="CLOUD CVR" value={`${c.cloud_cover}%`} color="#888" delay={300} />
              <StatCard icon="🌡" label="DEW POINT" value={`${Math.round(c.dew_point_2m)}°C`} color="#00f5d4" delay={360} />
              <StatCard icon="☀" label="UV INDEX" value={`${(c.uv_index||0).toFixed(1)} — ${uv.label}`} color={uv.color} delay={420} />
            </div>
 
            {/* Charts */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 14 }}>
              <div className="cwrap reveal" style={{ animationDelay: "100ms" }}>
                <div className="slabel">TEMP RANGE — 7 DAYS</div>
                <div style={{ display: "flex", gap: 14, marginBottom: 8, fontFamily: "var(--fm)", fontSize: 10 }}>
                  <span style={{ display: "flex", alignItems: "center", gap: 5 }}><span style={{ width: 18, height: 2, background: "#ff2d55", display: "inline-block" }} />MAX</span>
                  <span style={{ display: "flex", alignItems: "center", gap: 5 }}><span style={{ width: 18, height: 2, background: "#00f5d4", display: "inline-block" }} />MIN</span>
                </div>
                <div style={{ position: "relative", height: 160 }}>
                  <TempChart maxT={daily.temperature_2m_max.map(Math.round)} minT={daily.temperature_2m_min.map(Math.round)} labels={dayLabels} />
                </div>
              </div>
              <div className="cwrap reveal" style={{ animationDelay: "180ms" }}>
                <div className="slabel">PRECIPITATION — 7 DAYS</div>
                <div style={{ position: "relative", height: 180 }}>
                  <PrecipChart data={daily.precipitation_sum.map(v => +v.toFixed(1))} labels={dayLabels} />
                </div>
              </div>
            </div>
 
            {/* Hourly */}
            <div className="reveal" style={{ border: "1px solid var(--br)", background: "var(--s1)", padding: "16px 20px", marginBottom: 14, animationDelay: "140ms" }}>
              <div className="slabel">24-HOUR FEED</div>
              <div style={{ display: "flex", gap: 8, overflowX: "auto", paddingBottom: 4 }}>
                {Array.from({ length: 24 }, (_, i) => nowH + i)
                  .filter(i => i < (hourly?.time?.length || 0))
                  .map((i, idx) => {
                    const hwc = wCode(hourly.weather_code[i]);
                    const hr = new Date(hourly.time[i]).getHours();
                    const t = Math.round(hourly.temperature_2m[i]);
                    return (
                      <div key={idx} className="hcard">
                        <div style={{ fontFamily: "var(--fm)", fontSize: 10, color: "var(--muted)" }}>{String(hr).padStart(2,"0")}:00</div>
                        <div style={{ fontSize: 20, margin: "7px 0" }}>{hwc.icon}</div>
                        <div style={{ fontFamily: "var(--fm)", fontSize: 13, fontWeight: 700, color: tCol(t) }}>{t}°</div>
                        <div style={{ fontFamily: "var(--fm)", fontSize: 10, color: "#0a84ff", marginTop: 3 }}>{hourly.precipitation_probability[i]}%</div>
                      </div>
                    );
                  })}
              </div>
            </div>
 
            {/* 7-Day table */}
            <div className="reveal" style={{ border: "1px solid var(--br)", background: "var(--s1)", padding: "16px 20px", animationDelay: "200ms", position: "relative" }}>
              <div className="ctr" /><div className="cbl" />
              <div className="slabel">7-DAY BRIEFING</div>
              {daily.time.map((t, i) => {
                const dwc = wCode(daily.weather_code[i]);
                const dn = DAYS[new Date(t).getDay()];
                const ds = new Date(t).toLocaleDateString("en-US", { month: "short", day: "numeric" });
                const sr = daily.sunrise[i]?.split("T")[1] || "—";
                const ss = daily.sunset[i]?.split("T")[1] || "—";
                return (
                  <div key={i} className="drow">
                    <div style={{ width: 86, fontFamily: "var(--fm)", fontSize: 11, color: i === 0 ? "var(--cyan)" : "var(--muted)", fontWeight: i === 0 ? 700 : 400, letterSpacing: 1 }}>
                      {i === 0 ? "TODAY" : dn.toUpperCase()}
                      <span style={{ fontSize: 9, color: "rgba(240,240,240,0.22)", marginLeft: 5 }}>{ds}</span>
                    </div>
                    <div style={{ fontSize: 20 }}>{dwc.icon}</div>
                    <div style={{ width: 100, fontFamily: "var(--fm)", fontSize: 10, color: "var(--muted)", letterSpacing: 1 }}>{dwc.label.toUpperCase()}</div>
                    <div style={{ display: "flex", gap: 10, fontFamily: "var(--fm)", fontSize: 13 }}>
                      <span style={{ color: "#ff2d55", fontWeight: 700 }}>{Math.round(daily.temperature_2m_max[i])}°</span>
                      <span style={{ color: "#00f5d4" }}>{Math.round(daily.temperature_2m_min[i])}°</span>
                    </div>
                    <div style={{ fontFamily: "var(--fm)", fontSize: 10, color: "#0a84ff" }}>{daily.precipitation_sum[i].toFixed(1)}mm</div>
                    <div style={{ fontFamily: "var(--fm)", fontSize: 10, color: "#bf5af2" }}>💨 {Math.round(daily.wind_speed_10m_max[i])}kmh</div>
                    <div style={{ fontFamily: "var(--fm)", fontSize: 10, color: "rgba(240,240,240,0.22)" }}>🌅{sr} 🌇{ss}</div>
                  </div>
                );
              })}
            </div>
 
            <div style={{ marginTop: 22, textAlign: "center", fontFamily: "var(--fm)", fontSize: 9, color: "rgba(240,240,240,0.18)", letterSpacing: 2 }}>
              DATA: OPEN-METEO.COM · FREE &amp; OPEN · NO API KEY · UPDATES EVERY 15 MIN
            </div>
          </>
        )}
 
        {/* Empty state */}
        {!loading && !error && !weather && booted && (
          <div style={{ textAlign: "center", padding: "80px 20px" }}>
            <div style={{ fontFamily: "var(--fd)", fontSize: "clamp(36px,7vw,76px)", color: "rgba(0,245,212,0.12)", letterSpacing: 10, marginBottom: 18 }}>
              AWAITING INPUT
            </div>
            <div style={{ fontFamily: "var(--fm)", fontSize: 11, color: "var(--muted)", letterSpacing: 3, lineHeight: 2.2 }}>
              ENTER A CITY NAME TO ACCESS LIVE ATMOSPHERIC DATA<br />
              <span style={{ color: "var(--cyan)", opacity: 0.5 }}>▸ 180+ COUNTRIES · REAL-TIME FEED · ZERO COST</span>
            </div>
          </div>
        )}
 
      </div>
    </div>
  );
}
 