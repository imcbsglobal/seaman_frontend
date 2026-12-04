import { useRef, useState } from "react";
import {
  AlertCircle,
  Loader2,
  Mail,
  User,
  Lock,
  Eye,
  EyeOff,
  Ship,
  Plane,
  FileCheck2,
  ShieldCheck,
} from "lucide-react";
import { useAuth } from "./AuthContext";

/*
  Palette (from the Seaman logo: red, black and white, kept muted for a corporate feel):
    Burgundy #8B1A2D -> #5F1220 -> #2A0E14   Brand red #C8102E (buttons, accents only)
    Charcoal #2A0E14 / #374151   White and light greys from Tailwind slate
  The artwork is drawn in code (SVG + CSS): no images to download, no extra packages.
*/

const fieldClass =
  "block w-full rounded-lg border border-slate-300 bg-white py-3 pl-11 pr-11 text-[15px] text-slate-900 placeholder:text-slate-400 outline-none transition hover:border-slate-400 focus:border-[#C8102E] focus:ring-4 focus:ring-[#C8102E]/15";
const labelClass = "block text-sm font-medium text-slate-700";
const iconClass =
  "pointer-events-none absolute left-3.5 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-slate-400 peer-focus:text-[#C8102E]";

/* ---------- helpers for the artwork ---------- */

// Container colours: brand red, steel blue, and neutrals
const boxColors = ["#A61E33", "#F3F4F6", "#374151", "#D1D5DB", "#7F1D2D", "#9CA3AF", "#FFFFFF"];
const rows = [
  { y: 195, start: 0, count: 8 },
  { y: 175, start: 0, count: 7 },
  { y: 155, start: 1, count: 5 },
];

// A container drawn with a front, top and side face so it reads as 3D
function Box({ x, y, color }) {
  const w = 36;
  const h = 20;
  const d = 8;
  const rise = d * 0.6;
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} fill={color} />
      {[8, 17, 26].map((dx) => (
        <rect key={dx} x={x + dx} y={y} width="1.4" height={h} fill="#000" fillOpacity="0.14" />
      ))}
      <polygon
        points={`${x},${y} ${x + d},${y - rise} ${x + w + d},${y - rise} ${x + w},${y}`}
        fill={color}
      />
      <polygon
        points={`${x},${y} ${x + d},${y - rise} ${x + w + d},${y - rise} ${x + w},${y}`}
        fill="#fff"
        fillOpacity="0.28"
      />
      <polygon
        points={`${x + w},${y} ${x + w + d},${y - rise} ${x + w + d},${y + h - rise} ${x + w},${y + h}`}
        fill={color}
      />
      <polygon
        points={`${x + w},${y} ${x + w + d},${y - rise} ${x + w + d},${y + h - rise} ${x + w},${y + h}`}
        fill="#000"
        fillOpacity="0.32"
      />
    </g>
  );
}

// A repeating wave path that can slide sideways forever without a seam
function wavePath(y, amp, width = 1400, period = 100) {
  let d = `M-200 ${y} Q ${-200 + period / 4} ${y - amp} ${-200 + period / 2} ${y}`;
  for (let x = -200 + period; x <= width; x += period / 2) d += ` T ${x} ${y}`;
  return `${d} V 200 H -200 Z`;
}

const stars = [
  [70, 60, 1.6, 0],
  [180, 120, 1.2, 1.2],
  [310, 40, 1.4, 0.6],
  [520, 70, 1.6, 1.8],
  [600, 150, 1.2, 0.3],
  [880, 90, 1.5, 2.1],
  [760, 40, 1.2, 0.9],
  [420, 160, 1.1, 1.5],
];

// Moves a layer a little as the mouse moves, deeper layers move more
function Layer({ dx = 0, dy = 0, className = "", children }) {
  return (
    <div
      className={`parallax-layer pointer-events-none absolute inset-0 ${className}`}
      style={{ "--dx": dx, "--dy": dy }}
    >
      {children}
    </div>
  );
}

function Globe() {
  const meridians = [0, 1.6, 3.2, 4.8];
  return (
    <svg
      viewBox="0 0 600 420"
      preserveAspectRatio="xMidYMax meet"
      className="absolute bottom-[16%] left-0 h-[46%] w-full"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="globeFill" cx="35%" cy="30%" r="80%">
          <stop offset="0%" stopColor="#8A3A48" stopOpacity="0.9" />
          <stop offset="60%" stopColor="#4A1220" stopOpacity="0.95" />
          <stop offset="100%" stopColor="#1A1114" stopOpacity="1" />
        </radialGradient>
        <radialGradient id="globeGlow" cx="50%" cy="50%" r="50%">
          <stop offset="70%" stopColor="#F87171" stopOpacity="0" />
          <stop offset="100%" stopColor="#FCA5A5" stopOpacity="0.22" />
        </radialGradient>
        <clipPath id="globeClip">
          <circle cx="430" cy="190" r="100" />
        </clipPath>
      </defs>

      <circle cx="430" cy="190" r="130" fill="url(#globeGlow)" className="globe-pulse" />
      <circle cx="430" cy="190" r="100" fill="url(#globeFill)" />

      <g clipPath="url(#globeClip)" fill="none" stroke="#FECACA" strokeOpacity="0.38" strokeWidth="1">
        {/* latitude lines */}
        {[-60, -30, 0, 30, 60].map((dy) => {
          const rx = Math.sqrt(100 * 100 - dy * dy);
          return <ellipse key={dy} cx="430" cy={190 + dy} rx={rx} ry={rx * 0.16} />;
        })}
        {/* meridians that sweep across to fake a spinning globe */}
        {meridians.map((begin) => (
          <ellipse key={begin} cx="430" cy="190" rx="100" ry="100">
            <animate
              attributeName="rx"
              values="100;0;100"
              dur="6.4s"
              begin={`-${begin}s`}
              repeatCount="indefinite"
            />
          </ellipse>
        ))}
        <circle cx="430" cy="190" r="100" strokeOpacity="0.6" />
      </g>

      {/* Flight route and plane */}
      <path
        id="flightPath"
        d="M20 290 Q 230 70 560 150"
        fill="none"
        stroke="#fff"
        strokeOpacity="0.5"
        strokeWidth="1.6"
        strokeDasharray="3 8"
        strokeLinecap="round"
        className="route-dash"
      />
      <g fill="#fff">
        <g transform="scale(0.7)">
          <path d="M-40 -5 H50 Q70 -5 78 0 Q70 5 50 5 H-40 Z" />
          <path d="M5 0 L-20 -38 H-8 L28 -2 Z" />
          <path d="M5 0 L-20 38 H-8 L28 2 Z" fillOpacity="0.8" />
          <path d="M-40 -5 L-52 -22 H-42 L-24 -5 Z" />
          <path d="M-40 5 L-52 22 H-42 L-24 5 Z" fillOpacity="0.8" />
        </g>
        <animateMotion dur="11s" repeatCount="indefinite" rotate="auto" keyPoints="0;1" keyTimes="0;1" calcMode="linear">
          <mpath href="#flightPath" />
        </animateMotion>
      </g>

      {/* port markers on the globe */}
      {[
        [395, 165],
        [462, 205],
        [418, 232],
      ].map(([x, y], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r="3" fill="#fff" />
          <circle cx={x} cy={y} r="3" fill="none" stroke="#fff" strokeWidth="1.2" className="port-ping" style={{ animationDelay: `${i * 0.8}s`, transformOrigin: `${x}px ${y}px` }} />
        </g>
      ))}
    </svg>
  );
}

function ShipScene() {
  return (
    <svg
      viewBox="0 0 600 300"
      preserveAspectRatio="xMidYMax meet"
      className="absolute bottom-[9%] left-0 h-[38%] w-full"
      aria-hidden="true"
    >
      <g className="wake" fill="#fff">
        <ellipse cx="62" cy="258" rx="60" ry="3" fillOpacity="0.3" />
        <ellipse cx="14" cy="262" rx="42" ry="2.2" fillOpacity="0.2" />
        <ellipse cx="548" cy="258" rx="22" ry="3" fillOpacity="0.32" />
      </g>
      <g className="ship-bob">
        {/* Containers: lower rows first so upper rows overlap correctly */}
        {rows.map((row, r) =>
          Array.from({ length: row.count }, (_, i) => {
            const col = row.start + i;
            return (
              <Box
                key={`${r}-${col}`}
                x={170 + col * 44}
                y={row.y}
                color={boxColors[(r * 3 + col * 2) % boxColors.length]}
              />
            );
          })
        )}

        {/* Bridge, drawn as a block with a side face */}
        <rect x="90" y="165" width="60" height="50" fill="#F8FAFC" />
        <polygon points="150,165 162,158 162,208 150,215" fill="#CBD5E1" />
        <polygon points="90,165 102,158 162,158 150,165" fill="#fff" />
        <rect x="104" y="138" width="32" height="27" fill="#fff" />
        <polygon points="136,138 146,132 146,159 136,165" fill="#CBD5E1" />
        <polygon points="104,138 114,132 146,132 136,138" fill="#F1F5F9" />
        <rect x="110" y="146" width="20" height="7" fill="#9E0B25" />
        {[98, 112, 126].map((x) => (
          <rect key={x} x={x} y="180" width="9" height="8" fill="#9E0B25" />
        ))}
        {[98, 112, 126].map((x) => (
          <rect key={x} x={x} y="196" width="9" height="8" fill="#9E0B25" />
        ))}
        {/* Funnel with the brand red */}
        <rect x="134" y="108" width="14" height="30" fill="#C8102E" />
        <rect x="134" y="118" width="14" height="5" fill="#fff" />
        <rect x="134" y="108" width="14" height="4" fill="#1A1114" />
        {/* Mast */}
        <rect x="119" y="118" width="2" height="20" fill="#E2E8F0" />

        {/* Hull */}
        <path d="M58 215 H560 L526 262 H104 Z" fill="#2A1519" />
        <path d="M66 226 H554 L548 234 H72 Z" fill="#C8102E" />
        <path d="M58 215 H560 L557 219 H61 Z" fill="#E2E8F0" />
        <path d="M104 262 H526 L520 270 H110 Z" fill="#1A1114" />
      </g>
    </svg>
  );
}

function Waves() {
  return (
    <div className="pointer-events-none absolute bottom-0 left-0 h-[16%] w-full overflow-hidden" aria-hidden="true">
      <svg viewBox="0 0 1000 160" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
        <g className="wave-slow">
          <path d={wavePath(58, 14)} fill="#7A1626" fillOpacity="0.95" />
        </g>
        <g className="wave-mid">
          <path d={wavePath(84, 12)} fill="#5A111F" />
        </g>
        <g className="wave-fast">
          <path d={wavePath(114, 10)} fill="#2A0E14" />
        </g>
      </svg>
    </div>
  );
}

function Backdrop() {
  return (
    <>
      {/* grid fades toward the bottom */}
      <div
        className="absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage:
            "linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)",
          backgroundSize: "44px 44px",
          maskImage: "linear-gradient(to bottom, #000 0%, transparent 70%)",
          WebkitMaskImage: "linear-gradient(to bottom, #000 0%, transparent 70%)",
        }}
      />
      <div className="absolute -left-24 top-1/3 h-72 w-72 rounded-full bg-white/10 blur-3xl" />
      <div className="absolute -right-16 top-10 h-64 w-64 rounded-full bg-black/30 blur-3xl" />
      <svg viewBox="0 0 1000 400" preserveAspectRatio="xMidYMin slice" className="absolute inset-x-0 top-0 h-2/3 w-full" aria-hidden="true">
        {stars.map(([cx, cy, r, delay], i) => (
          <circle key={i} cx={cx} cy={cy} r={r} fill="#fff" className="star" style={{ animationDelay: `${delay}s` }} />
        ))}
      </svg>
    </>
  );
}

function Clouds() {
  return (
    <svg viewBox="0 0 600 420" preserveAspectRatio="xMidYMax slice" className="absolute inset-0 h-full w-full" aria-hidden="true">
      <g className="cloud-a" fill="#fff" fillOpacity="0.08">
        <ellipse cx="120" cy="300" rx="60" ry="9" />
        <ellipse cx="160" cy="314" rx="38" ry="7" />
      </g>
      <g className="cloud-b" fill="#fff" fillOpacity="0.07">
        <ellipse cx="420" cy="260" rx="70" ry="9" />
        <ellipse cx="380" cy="274" rx="40" ry="6" />
      </g>
    </svg>
  );
}

function BrandPanel() {
  const panel = useRef(null);

  function handleMove(e) {
    const el = panel.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width - 0.5) * 2;
    const y = ((e.clientY - r.top) / r.height - 0.5) * 2;
    el.style.setProperty("--mx", x.toFixed(3));
    el.style.setProperty("--my", y.toFixed(3));
  }
  function handleLeave() {
    const el = panel.current;
    if (!el) return;
    el.style.setProperty("--mx", "0");
    el.style.setProperty("--my", "0");
  }

  return (
    <aside
      ref={panel}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      className="brand-panel relative hidden overflow-hidden bg-gradient-to-br from-[#8B1A2D] via-[#5F1220] to-[#2A0E14] text-white lg:block"
    >
      <Layer dx={-4} dy={-3}>
        <Backdrop />
      </Layer>

      {/* Text sits above the artwork */}
      <div className="relative z-20 p-12">
        <div className="flex items-center gap-3">
          <span className="rounded-md bg-white p-1.5 shadow-lg shadow-black/30">
            <img src="/seaman.jpeg" alt="" className="h-9 w-auto" />
          </span>
          <span className="text-lg font-semibold tracking-tight">Seaman Shipping LLC</span>
        </div>

        <h1 className="mt-14 max-w-md text-5xl font-bold leading-[1.08] tracking-tight">
          Global freight management, in one place.
        </h1>
        <p className="mt-4 max-w-sm text-base leading-relaxed text-slate-300">
          Quotations, bookings and customs for sea and air freight.
        </p>

        <ul className="mt-8 flex flex-wrap gap-2.5">
          {[
            [Ship, "Sea freight"],
            [Plane, "Air freight"],
            [FileCheck2, "Customs"],
          ].map(([Icon, label]) => (
            <li
              key={label}
              className="flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-sm text-slate-100 backdrop-blur"
            >
              <Icon className="h-4 w-4 text-white" />
              {label}
            </li>
          ))}
        </ul>
      </div>

      {/* 3D scene: tilts toward the pointer, layers move at different depths */}
      <div className="scene-3d absolute inset-0">
        <Layer dx={-8} dy={-5}>
          <Clouds />
        </Layer>
        <Layer dx={-14} dy={-8}>
          <Globe />
        </Layer>
        <Layer dx={10} dy={5}>
          <div className="ship-sail absolute inset-0">
            <ShipScene />
          </div>
        </Layer>
        <Layer dx={20} dy={8}>
          <Waves />
        </Layer>
      </div>

      <p className="absolute bottom-5 left-12 z-20 text-xs text-slate-300">
        © {new Date().getFullYear()} Seaman Shipping LLC. All rights reserved.
      </p>
    </aside>
  );
}

/* ---------- page ---------- */

export default function LoginPage() {
  const { login } = useAuth();
  const [form, setForm] = useState({ clientId: "", username: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [shakeKey, setShakeKey] = useState(0);

  const update = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login({
        ...form,
        clientId: form.clientId.trim(),
        username: form.username.trim(),
      });
    } catch (err) {
      setError(err.message || "Sign in failed. Check your details and try again.");
      setShakeKey((k) => k + 1);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <BrandPanel />

      {/* Mobile brand header */}
      <div className="bg-gradient-to-br from-[#8B1A2D] via-[#5F1220] to-[#2A0E14] px-6 py-6 text-white lg:hidden">
        <div className="flex items-center gap-3">
          <span className="rounded-md bg-white p-1.5">
            <img src="/seaman.jpeg" alt="" className="h-8 w-auto" />
          </span>
          <div>
            <p className="text-base font-semibold leading-tight">Seaman Shipping LLC</p>
            <p className="text-xs text-slate-300">Global freight management</p>
          </div>
        </div>
      </div>

      {/* Form side */}
      <main className="relative flex items-center justify-center overflow-hidden px-6 py-12 lg:min-h-screen">
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[#C8102E]/[0.08] blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-16 h-72 w-72 rounded-full bg-slate-900/[0.06] blur-3xl" />

        <div className="form-reveal relative w-full max-w-[420px] rounded-2xl border border-slate-200 bg-white p-8 shadow-[0_20px_50px_-20px_rgba(10,27,52,0.25)] sm:p-9">
          <div className="absolute inset-x-0 top-0 h-1 rounded-t-2xl bg-gradient-to-r from-[#2A1519] via-[#9E0B25] to-[#C8102E]" />

          <h2 className="text-3xl font-bold tracking-tight text-slate-900">Welcome back</h2>
          <p className="mt-2 text-sm text-slate-600">
            Sign in with the email, username and password for your Seaman account.
          </p>

          {error && (
            <div
              key={shakeKey}
              role="alert"
              className="shake mt-6 flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-3"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#C8102E]" />
              <p className="text-sm text-red-800">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-7 space-y-5">
            <div>
              <label htmlFor="clientId" className={labelClass}>
                Email ID
              </label>
              <div className="relative mt-1.5">
                <input
                  id="clientId"
                  name="clientId"
                  type="email"
                  value={form.clientId}
                  onChange={update}
                  required
                  autoFocus
                  autoComplete="email"
                  placeholder="name@company.com"
                  className={`peer ${fieldClass}`}
                />
                <Mail className={iconClass} />
              </div>
            </div>

            <div>
              <label htmlFor="username" className={labelClass}>
                Username
              </label>
              <div className="relative mt-1.5">
                <input
                  id="username"
                  name="username"
                  type="text"
                  value={form.username}
                  onChange={update}
                  required
                  autoComplete="username"
                  className={`peer ${fieldClass}`}
                />
                <User className={iconClass} />
              </div>
            </div>

            <div>
              <label htmlFor="password" className={labelClass}>
                Password
              </label>
              <div className="relative mt-1.5">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  value={form.password}
                  onChange={update}
                  required
                  autoComplete="current-password"
                  className={`peer ${fieldClass}`}
                />
                <Lock className={iconClass} />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 transition hover:text-slate-700 focus-visible:outline-2 focus-visible:outline-[#C8102E]"
                >
                  {showPassword ? <EyeOff className="h-[18px] w-[18px]" /> : <Eye className="h-[18px] w-[18px]" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="sign-in-btn group relative flex w-full items-center justify-center gap-2 overflow-hidden rounded-lg bg-[#C8102E] px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-[#C8102E]/25 transition hover:-translate-y-0.5 hover:bg-[#A50D26] hover:shadow-xl hover:shadow-[#C8102E]/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C8102E] active:translate-y-0 disabled:translate-y-0 disabled:cursor-not-allowed disabled:bg-slate-400 disabled:shadow-none"
            >
              <span className="sheen" aria-hidden="true" />
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              {loading ? "Signing in…" : "Sign in"}
            </button>
          </form>

          <p className="mt-7 flex items-center justify-center gap-1.5 text-xs text-slate-500">
            <ShieldCheck className="h-3.5 w-3.5 text-slate-400" />
            Your connection is encrypted
          </p>
          <p className="mt-3 text-center text-xs text-slate-400 lg:hidden">
            © {new Date().getFullYear()} Seaman Shipping LLC
          </p>
        </div>
      </main>

      <style>{`
        .brand-panel { --mx: 0; --my: 0; perspective: 1200px; }

        .parallax-layer {
          transform: translate3d(calc(var(--mx) * var(--dx) * 1px), calc(var(--my) * var(--dy) * 1px), 0);
          transition: transform 0.35s ease-out;
          will-change: transform;
        }

        .scene-3d {
          transform-style: preserve-3d;
          transform: rotateY(calc(var(--mx) * 4deg)) rotateX(calc(var(--my) * -3deg));
          transition: transform 0.4s ease-out;
          transform-origin: 50% 80%;
        }

        .ship-sail { animation: ship-sail 38s linear infinite; animation-delay: -17s; }
        @keyframes ship-sail {
          0%   { transform: translateX(-85%); opacity: 0; }
          10%  { opacity: 1; }
          90%  { opacity: 1; }
          100% { transform: translateX(85%); opacity: 0; }
        }
        .wake { animation: wake 2.2s ease-in-out infinite alternate; }
        @keyframes wake { from { opacity: 0.45; } to { opacity: 1; } }

        .ship-bob { animation: ship-bob 5s ease-in-out infinite alternate; transform-box: fill-box; transform-origin: center; }
        @keyframes ship-bob {
          from { transform: translateY(0) rotate(-0.6deg); }
          to   { transform: translateY(-5px) rotate(0.6deg); }
        }

        .wave-slow { animation: wave-move 14s linear infinite; }
        .wave-mid  { animation: wave-move 9s linear infinite reverse; }
        .wave-fast { animation: wave-move 6s linear infinite; }
        @keyframes wave-move {
          from { transform: translateX(0); }
          to   { transform: translateX(-200px); }
        }

        .cloud-a { animation: drift 38s linear infinite alternate; }
        .cloud-b { animation: drift 52s linear infinite alternate-reverse; }
        @keyframes drift {
          from { transform: translateX(-30px); }
          to   { transform: translateX(60px); }
        }

        .star { animation: twinkle 3.4s ease-in-out infinite; opacity: 0.2; }
        @keyframes twinkle {
          0%, 100% { opacity: 0.15; }
          50% { opacity: 0.9; }
        }

        .globe-pulse { animation: globe-pulse 5s ease-in-out infinite alternate; transform-box: fill-box; transform-origin: center; }
        @keyframes globe-pulse {
          from { opacity: 0.6; transform: scale(0.97); }
          to   { opacity: 1; transform: scale(1.03); }
        }

        .route-dash { animation: route-dash 2.4s linear infinite; }
        @keyframes route-dash { to { stroke-dashoffset: -22; } }

        .port-ping { animation: port-ping 2.4s ease-out infinite; transform-box: view-box; }
        @keyframes port-ping {
          from { transform: scale(1); opacity: 0.9; }
          to   { transform: scale(4); opacity: 0; }
        }

        .float-card { animation: float-card 6s ease-in-out infinite alternate; }
        @keyframes float-card {
          from { transform: translateY(0); }
          to   { transform: translateY(-10px); }
        }
        .progress-bar { width: 20%; animation: progress 9s ease-in-out infinite alternate; }
        @keyframes progress { to { width: 88%; } }

        /* one entrance for the sign-in card */
        .form-reveal { animation: form-reveal 0.7s cubic-bezier(0.2, 0.8, 0.2, 1) both; }
        @keyframes form-reveal {
          from { opacity: 0; transform: translateY(18px) scale(0.985); }
          to   { opacity: 1; transform: none; }
        }

        .shake { animation: shake 0.45s ease-in-out; }
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          20% { transform: translateX(-6px); }
          40% { transform: translateX(6px); }
          60% { transform: translateX(-4px); }
          80% { transform: translateX(4px); }
        }

        .sign-in-btn .sheen {
          position: absolute; inset: 0; width: 40%;
          background: linear-gradient(110deg, transparent, rgba(255,255,255,0.35), transparent);
          transform: translateX(-130%) skewX(-15deg);
        }
        .sign-in-btn:hover:not(:disabled) .sheen { animation: sheen 0.9s ease; }
        @keyframes sheen { to { transform: translateX(330%) skewX(-15deg); } }

        @media (prefers-reduced-motion: reduce) {
          .parallax-layer, .scene-3d { transform: none !important; }
          .ship-sail, .wake, .ship-bob, .wave-slow, .wave-mid, .wave-fast, .cloud-a, .cloud-b, .star,
          .globe-pulse, .route-dash, .port-ping, .float-card, .progress-bar,
          .form-reveal, .shake, .sign-in-btn:hover .sheen { animation: none !important; }
          .progress-bar { width: 55%; }
        }
      `}</style>
    </div>
  );
}