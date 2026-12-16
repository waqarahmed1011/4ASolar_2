import { clamp, clock, mix } from "@/components/solar/sceneUtils";

/* ──────────────────────────────────────────────────────────────────────────────
   Cutaway drawing for the business energy model. The shell (roof array, service
   wall, parking lot, utility pole) is shared; the rooms change with the building.
   ────────────────────────────────────────────────────────────────────────────── */

export type Kind = "office" | "warehouse" | "community" | "restaurant";
export type BizPart = "panels" | "inverter" | "battery" | "switchgear" | "meter" | "grid" | "ev";

export const BIZ = { pv: "#ffb020", ac: "#ff5938", bat: "#22b07d", grid: "#5b7fa6" };
export const kwf = (v: number) => `${Math.abs(v) < 0.5 ? "0" : Math.round(Math.abs(v))} kW`;

const CARS = ["#d94b2b", "#3d6ea5", "#f1ece6", "#2f3437"];

function Flow({ d, kw, color, reverse }: { d: string; kw: number; color: string; reverse?: boolean }) {
  const on = Math.abs(kw) > 0.5;
  const dur = clamp(40 / Math.max(Math.abs(kw), 4), 0.4, 5);
  return (
    <g>
      <path d={d} className="be-wire" />
      <path
        d={d}
        className={`be-dots ${on ? "is-on" : ""}`}
        style={{ stroke: color, strokeWidth: 4 + clamp(Math.abs(kw) / 80) * 4, animationDuration: `${dur}s`, animationDirection: reverse ? "reverse" : "normal" }}
      />
    </g>
  );
}

function Tag({ x, y, n, label, part, active, onPick, anchor = "middle" }: {
  x: number; y: number; n: number; label: string; part: BizPart; active: boolean; onPick: (p: BizPart) => void; anchor?: "start" | "middle" | "end";
}) {
  const w = label.length * 7.4 + 40;
  const left = anchor === "middle" ? x - w / 2 : anchor === "end" ? x - w : x;
  return (
    <g
      className={`be-tag ${active ? "is-active" : ""}`}
      transform={`translate(${left} ${y - 15})`}
      role="button"
      tabIndex={0}
      aria-pressed={active}
      aria-label={`${label}: what it does`}
      onClick={() => onPick(part)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onPick(part);
        }
      }}
    >
      <rect width={w} height={30} rx={15} />
      <g className="be-tag-dot">
        <circle cx={16} cy={15} r={10} />
        <text x={16} y={19.5} textAnchor="middle" className="be-tag-nt">{n}</text>
      </g>
      <text x={32} y={20}>{label}</text>
    </g>
  );
}

/* ── Rooms ────────────────────────────────────────────────────────────────── */
function Pendant({ x, y, lit }: { x: number; y: number; lit: number }) {
  return (
    <g>
      <line x1={x} x2={x} y1={y - 22} y2={y} stroke="#8d8177" strokeWidth="2" />
      <path d={`M${x - 14} ${y + 10} Q${x} ${y - 10} ${x + 14} ${y + 10} Z`} fill="#4a4645" />
      <path d={`M${x - 12} ${y + 10} L${x + 12} ${y + 10} L${x + 34} ${y + 70} L${x - 34} ${y + 70} Z`} fill="#ffe6a3" opacity={lit * 0.38} />
      <circle cx={x} cy={y + 10} r="4" fill={lit > 0.2 ? "#ffe6a3" : "#d9cbbd"} />
    </g>
  );
}

function OfficeRooms({ lit }: { lit: number }) {
  return (
    <g>
      {/* glazing behind the desks */}
      {[326, 418, 510, 602, 694].map((x) => (
        <rect key={x} x={x} y="236" width="80" height="62" rx="2" fill="#b9d4ea" opacity="0.7" />
      ))}
      <rect x="312" y="336" width="488" height="7" fill="#cdc3b8" />
      {[360, 470, 580, 690].map((x) => <Pendant key={x} x={x} y={240} lit={lit} />)}
      {/* open-plan desks */}
      {[340, 450, 560, 670].map((x, i) => (
        <g key={x}>
          <rect x={x - 12} y="308" width="78" height="5" rx="1.5" fill="#a68b72" />
          <path d={`M${x - 6} 313 V336 M${x + 60} 313 V336`} stroke="#7d6e62" strokeWidth="3" />
          <rect x={x + 6} y="284" width="34" height="21" rx="2" fill="#2b3440" />
          <rect x={x + 8} y="286" width="30" height="17" rx="1" fill={lit > 0.1 ? "#9fd0ff" : "#46525f"} />
          <rect x={x + 21} y="305" width="4" height="4" fill="#2b3440" />
          <rect x={x + 46} y="318" width="16" height="4" rx="2" fill={i % 2 ? "#5b7fa6" : "#8a9bb0"} />
          <path d={`M${x + 54} 322 V334 M${x + 47} 335 H${x + 61}`} stroke="#4a4645" strokeWidth="2.5" />
        </g>
      ))}
      {/* ground floor: lobby, meeting room, server room */}
      <path d="M470 343 V470 M640 343 V470" stroke="#ddd3c8" strokeWidth="5" />
      <Pendant x={392} y={366} lit={lit} />
      <Pendant x={555} y={366} lit={lit} />
      <rect x="330" y="424" width="76" height="46" rx="4" fill="#8f7a66" />
      <rect x="326" y="418" width="84" height="7" rx="2" fill="#c9b8a6" />
      <rect x="424" y="386" width="36" height="84" rx="2" fill="#b9d4ea" opacity="0.85" stroke="#8d9aa5" strokeWidth="2" />
      <rect x="494" y="430" width="122" height="7" rx="3" fill="#a68b72" />
      <path d="M520 437 V470 M590 437 V470" stroke="#7d6e62" strokeWidth="4" />
      {[500, 536, 572].map((x) => <rect key={x} x={x} y="440" width="22" height="18" rx="5" fill="#5b7fa6" />)}
      <rect x="506" y="384" width="98" height="30" rx="2" fill="#2b3440" />
      <path d="M514 406 L536 396 L556 401 L594 389" stroke="#22b07d" strokeWidth="2.5" fill="none" opacity={0.4 + lit * 0.6} />
      {[654, 690].map((x) => (
        <g key={x}>
          <rect x={x} y="376" width="30" height="94" rx="2" fill="#2f3437" />
          {[0, 1, 2, 3, 4, 5].map((r) => (
            <g key={r}>
              <rect x={x + 4} y={382 + r * 14} width="22" height="9" rx="1" fill="#46525f" />
              <circle cx={x + 22} cy={386.5 + r * 14} r="1.8" fill="#7ff0b8" className="be-blink" style={{ animationDelay: `${(r * 0.37) % 1.4}s` }} />
            </g>
          ))}
        </g>
      ))}
    </g>
  );
}

function WarehouseRooms({ lit }: { lit: number }) {
  const boxes = ["#c79a6b", "#b98655", "#d7b48a", "#5b7fa6"];
  return (
    <g>
      {[348, 436, 524, 612, 700].map((x) => <Pendant key={x} x={x} y={246} lit={lit} />)}
      {/* pallet racking */}
      {[452, 568].map((x0) => (
        <g key={x0}>
          <path d={`M${x0} 290 V470 M${x0 + 96} 290 V470`} stroke="#3d6ea5" strokeWidth="5" />
          {[336, 382, 428].map((y, r) => (
            <g key={y}>
              <rect x={x0 - 2} y={y} width="100" height="5" fill="#ff8a5c" />
              {[0, 1, 2].map((c) => (
                <rect key={c} x={x0 + 7 + c * 29} y={y - 27 + ((r + c) % 2) * 5} width="25" height={27 - ((r + c) % 2) * 5} rx="1" fill={boxes[(r * 2 + c) % 4]} />
              ))}
            </g>
          ))}
          {[0, 1, 2].map((c) => <rect key={c} x={x0 + 7 + c * 29} y="444" width="25" height="26" rx="1" fill={boxes[(c + 1) % 4]} />)}
        </g>
      ))}
      {/* dock doors */}
      <rect x="328" y="366" width="92" height="104" fill="#dfe4e8" stroke="#9aa4ad" strokeWidth="3" />
      {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M328 ${384 + i * 18} H420`} stroke="#b8c1ca" strokeWidth="2" />)}
      <path d="M328 362 H420" stroke="#ff5938" strokeWidth="6" strokeDasharray="12 10" />
      {/* forklift */}
      <g className={lit > 0.1 ? "be-fork" : ""}>
        <path d="M684 392 V466" stroke="#4a4645" strokeWidth="5" />
        <path d="M684 462 H664" stroke="#4a4645" strokeWidth="4" />
        <rect x="662" y="438" width="22" height="22" rx="1" fill="#c79a6b" />
        <path d="M690 462 V436 H700 L706 406 H726 V462 Z" fill="#f2b632" />
        <path d="M704 406 H730" stroke="#4a4645" strokeWidth="4" />
        <circle cx="697" cy="463" r="8" fill="#1f1e1e" /><circle cx="722" cy="463" r="8" fill="#1f1e1e" />
      </g>
    </g>
  );
}

function CommunityRooms({ lit }: { lit: number }) {
  const glass = ["#ff8a5c", "#5b7fa6", "#f2b632", "#22b07d"];
  return (
    <g>
      {/* arched windows */}
      {[440, 500, 560, 620].map((x, i) => (
        <g key={x}>
          <path d={`M${x} 330 V268 Q${x + 19} 236 ${x + 38} 268 V330 Z`} fill={glass[i]} opacity="0.55" stroke="#8d8177" strokeWidth="2.5" />
          <path d={`M${x + 19} 250 V330 M${x} 296 H${x + 38}`} stroke="#8d8177" strokeWidth="2" />
        </g>
      ))}
      <Pendant x={470} y={352} lit={lit} />
      <Pendant x={550} y={352} lit={lit} />
      <Pendant x={630} y={352} lit={lit} />
      {/* stage and lectern */}
      <rect x="322" y="448" width="92" height="22" fill="#a68b72" />
      <path d="M352 448 L356 408 H380 L384 448 Z" fill="#7d6250" />
      <rect x="350" y="402" width="36" height="8" rx="2" fill="#a68b72" />
      <rect x="328" y="270" width="80" height="50" rx="3" fill="#2b3440" />
      <rect x="333" y="275" width="70" height="40" rx="2" fill={lit > 0.1 ? "#9fd0ff" : "#46525f"} />
      {/* rows of seats */}
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <g key={i} transform={`translate(${438 + i * 38} 0)`}>
          <path d="M4 426 L10 456 H30" stroke="#8f5c3c" strokeWidth="6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M12 456 V470 M28 456 V470" stroke="#5a4636" strokeWidth="3.5" />
        </g>
      ))}
      {/* community pantry shelf */}
      <rect x="676" y="368" width="44" height="102" rx="2" fill="#c9b8a6" />
      {[0, 1, 2].map((r) => (
        <g key={r}>
          <rect x="680" y={374 + r * 32} width="36" height="26" fill="#efe6dc" />
          {[0, 1, 2].map((c) => <rect key={c} x={683 + c * 11} y={385 + r * 32} width="8" height="15" rx="1.5" fill={glass[(r + c) % 4]} />)}
        </g>
      ))}
    </g>
  );
}

function RestaurantRooms({ lit }: { lit: number }) {
  return (
    <g>
      <path d="M556 214 V470" stroke="#ddd3c8" strokeWidth="5" />
      {/* dining room */}
      <rect x="330" y="246" width="206" height="78" rx="3" fill="#b9d4ea" opacity="0.7" stroke="#8d8177" strokeWidth="3" />
      <path d="M399 246 V324 M467 246 V324" stroke="#8d8177" strokeWidth="3" />
      {[366, 434, 502].map((x) => (
        <g key={x}>
          <Pendant x={x} y={356} lit={lit} />
          <rect x={x - 22} y="428" width="44" height="6" rx="3" fill="#8f5c3c" />
          <path d={`M${x} 434 V466 M${x - 10} 468 H${x + 10}`} stroke="#4a4645" strokeWidth="4" strokeLinecap="round" />
          <circle cx={x - 8} cy="425" r="4" fill="#fff" /><circle cx={x + 9} cy="425" r="3" fill="#ff8a5c" />
          <path d={`M${x - 31} 424 V450 H${x - 18} M${x + 31} 424 V450 H${x + 18}`} stroke="#5b7fa6" strokeWidth="5" fill="none" strokeLinecap="round" />
        </g>
      ))}
      {/* kitchen: hood, range, oven, walk-in */}
      <path d="M576 300 H664 L648 272 H592 Z" fill="#b8c1ca" stroke="#8d9aa5" strokeWidth="2" />
      <rect x="608" y="214" width="24" height="58" fill="#c9d1d8" stroke="#8d9aa5" strokeWidth="2" />
      <rect x="574" y="396" width="92" height="74" rx="3" fill="#8d99a4" />
      <rect x="582" y="416" width="76" height="42" rx="3" fill="#2b3440" />
      <rect x="586" y="420" width="68" height="34" rx="2" fill="#ff8a3c" opacity={0.25 + lit * 0.55} className="be-blink" />
      <rect x="570" y="390" width="100" height="7" rx="2" fill="#5f6b75" />
      <path d="M584 390 V376 H612 V390 Z" fill="#4a5560" /><path d="M612 381 H624" stroke="#4a5560" strokeWidth="4" />
      <path d="M632 390 V370 H656 V390 Z" fill="#b8664a" />
      {lit > 0.1 && [594, 604, 642, 650].map((x, i) => (
        <path key={x} d={`M${x} 366 q6 -10 0 -20 t0 -20`} className="be-steam" style={{ animationDelay: `${i * 0.5}s` }} />
      ))}
      <rect x="680" y="352" width="42" height="118" rx="4" fill="#e9eef2" stroke="#b8c1ca" strokeWidth="2" />
      <path d="M680 396 H722" stroke="#b8c1ca" strokeWidth="2" />
      <path d="M686 372 V388 M686 404 V424" stroke="#8d9aa5" strokeWidth="3.5" strokeLinecap="round" />
    </g>
  );
}

const ROOMS = { office: OfficeRooms, warehouse: WarehouseRooms, community: CommunityRooms, restaurant: RestaurantRooms };
const SIGN: Record<Kind, string> = { office: "OFFICE", warehouse: "WAREHOUSE", community: "COMMUNITY", restaurant: "RESTAURANT" };

export function BusinessScene({ kind, t, pv, load, ev, grid, dis, soc, chargers, battery, size, focus, onPick }: {
  kind: Kind; t: number; pv: number; load: number; ev: number; grid: number; dis: number; soc: number;
  chargers: number; battery: boolean; size: number; focus: BizPart | null; onPick: (p: BizPart) => void;
}) {
  const day = clamp(Math.sin((Math.PI * (t - 5)) / 16) * 1.6);
  const night = 1 - day;
  const dusk = clamp(1 - Math.abs(t - 6) / 1.6) + clamp(1 - Math.abs(t - 19.6) / 1.6);
  const skyTop = mix(mix("0b1430", "6fb6f2", day), "f08a5d", clamp(dusk * 0.55));
  const skyBot = mix(mix("1d2a52", "dcefff", day), "ffc48a", clamp(dusk * 0.7));
  const theta = clamp((t - 5.5) / 15) * Math.PI;
  const sunX = 600 - 560 * Math.cos(theta);
  const sunY = 520 - 450 * Math.sin(theta);
  const glow = clamp(pv / Math.max(size * 0.8, 1));
  const building = load - ev;
  const lit = clamp((building - 14) / 22) * (0.35 + 0.65 * night);
  const rows = size === 0 ? 0 : Math.max(1, Math.min(4, Math.ceil(size / 50)));
  const perRow = size === 0 ? 0 : Math.max(3, Math.min(10, Math.round(size / rows / 5)));
  const cars = Math.min(chargers, 4);
  const on = (p: BizPart) => `be-part ${focus && focus !== p ? "is-muted" : ""}`;
  const Rooms = ROOMS[kind];
  const socH = 70 * (soc / 100);
  const wall = mix("5c5650", "f6f1eb", 0.35 + day * 0.65);

  return (
    <svg
      viewBox="0 0 1200 560"
      preserveAspectRatio="xMidYMax meet"
      className="be-svg"
      role="group"
      aria-label={`Business at ${clock(t)}: solar ${kwf(pv)}, building and chargers using ${kwf(load)}, ${grid >= 0 ? `drawing ${kwf(grid)} from` : `sending ${kwf(grid)} to`} the grid.`}
    >
      <defs>
        <linearGradient id="be-sky" gradientUnits="userSpaceOnUse" x1="0" y1="-120" x2="0" y2="500">
          <stop offset="0" stopColor={skyTop} /><stop offset="1" stopColor={skyBot} />
        </linearGradient>
        <radialGradient id="be-sun">
          <stop offset="0" stopColor="#fff7d1" /><stop offset="0.45" stopColor="#ffd25a" /><stop offset="1" stopColor="#ffb020" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="be-panel" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#1c3a6b" /><stop offset="0.55" stopColor="#0f2547" /><stop offset="1" stopColor="#0a1a33" />
        </linearGradient>
        <linearGradient id="be-lot" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={mix("353a40", "a9b0b5", day)} /><stop offset="1" stopColor={mix("24282c", "8b9297", day)} />
        </linearGradient>
      </defs>

      {/* Sky, stars, sun, moon, clouds */}
      <rect x="-1200" y="-1400" width="3600" height="1900" fill="url(#be-sky)" />
      <g opacity={clamp(night * 1.4 - 0.3)}>
        {[[90, 60], [210, 110], [330, 40], [470, 85], [720, 30], [860, 100], [980, 60], [1120, 30], [640, 120], [1040, 120]].map(([x, y], i) => (
          <circle key={x} cx={x} cy={y} r={i % 3 === 0 ? 2 : 1.4} fill="#fff" className="be-star" style={{ animationDelay: `${i * 0.4}s` }} />
        ))}
        <g transform="translate(180 70)"><circle r="22" fill="#f4f1e6" /><circle r="22" cx="10" cy="-5" fill={skyTop} /></g>
      </g>
      {t > 5.5 && t < 20.5 && (
        <g>
          <circle cx={sunX} cy={sunY} r={100} fill="url(#be-sun)" opacity={0.5 + day * 0.5} />
          <circle cx={sunX} cy={sunY} r={30} fill="#ffd864" />
        </g>
      )}
      <g opacity={0.25 + day * 0.65} aria-hidden="true">
        {[{ x: 100, y: 110, k: 0.9, d: 0 }, { x: 700, y: 50, k: 0.7, d: -40 }].map((c) => (
          <g key={c.x} className="be-cloud" style={{ animationDelay: `${c.d}s` }}>
            <g transform={`translate(${c.x} ${c.y}) scale(${c.k})`} fill={mix("3a4766", "ffffff", day)}>
              <ellipse rx="58" ry="22" /><ellipse cx="-34" cy="6" rx="34" ry="16" /><ellipse cx="38" cy="4" rx="40" ry="18" /><ellipse cx="6" cy="-16" rx="32" ry="20" />
            </g>
          </g>
        ))}
      </g>

      {/* Chicago skyline in the distance */}
      <g fill={mix("27345a", "b5cfe6", day)} opacity="0.75" aria-hidden="true">
        <path d="M-600 470 V380 H-540 V350 H-490 V392 H-430 V340 H-380 V372 H-320 V330 H-270 V386 H-200 V352 H-140 V398 H-60 V360 H0 V470 Z" />
        <path d="M0 470 V372 H34 V330 H70 V352 H92 V262 H104 V232 H110 V180 H114 V232 H124 V180 H128 V232 H134 V262 H146 V346 H172 V312 H206 V366 H226 V286 L240 262 L254 286 V470 Z" />
        <path d="M930 470 V346 H962 V304 H1000 V360 H1022 V292 H1050 V336 H1076 V470 Z M1150 470 V330 H1184 V366 H1230 V316 H1280 V360 H1340 V338 H1400 V388 H1480 V350 H1540 V396 H1620 V362 H1700 V404 H1800 V470 Z" />
        {night > 0.4 && [[98, 290], [116, 318], [124, 276], [50, 352], [236, 320], [186, 336], [978, 330], [1036, 320], [1168, 352]].map(([x, y]) => (
          <rect key={`${x}`} x={x} y={y} width="4" height="5" fill="#ffe6a3" />
        ))}
      </g>

      {/* Ground, lot, sidewalk */}
      <rect x="-1200" y="470" width="3600" height="90" fill={mix("1f2c20", "7fae5c", day)} />
      <rect x="-1200" y="470" width="1500" height="90" fill="url(#be-lot)" />
      <rect x="300" y="470" width="636" height="12" fill={mix("4a4d50", "d8d3cc", day)} />
      <rect x="936" y="470" width="110" height="9" fill={mix("4a4d50", "c9c4bd", day)} />
      {[-40, 28, 96, 164, 232].map((x) => <path key={x} d={`M${x + 14} 474 L${x} 548`} stroke="#fff" strokeWidth="3" opacity="0.65" />)}

      {/* Community centre tower sits behind the hall */}
      {kind === "community" && (
        <g>
          <polygon points="318,130 356,52 394,130" fill="#3a3838" />
          <rect x="326" y="128" width="60" height="90" fill={mix("4f4943", "e8dfd4", 0.35 + day * 0.65)} />
          <path d="M342 196 V164 Q356 144 370 164 V196 Z" fill="#8d8177" />
          <path d="M349 184 Q349 166 356 166 Q363 166 363 184 H367 V188 H345 V184 Z" fill="#f2b632" />
        </g>
      )}

      {/* Building shell: cutaway rooms left, service wall right */}
      <rect x="300" y="214" width="636" height="256" fill={wall} />
      <rect x="300" y="214" width="12" height="256" fill={mix("4a453f", "cfc6bb", day)} />
      <rect x="800" y="214" width="136" height="256" fill={mix("57493f", "c9a78c", day)} />
      {Array.from({ length: 16 }).map((_, r) => (
        <path key={r} d={`M800 ${222 + r * 16} H936 M${808 + (r % 2) * 14} ${222 + r * 16} v16 M${846 + (r % 2) * 14} ${222 + r * 16} v16 M${886 + (r % 2) * 14} ${222 + r * 16} v16`} stroke="rgba(90,55,35,0.16)" strokeWidth="1.5" />
      ))}
      <Rooms lit={lit} />
      {/* night glow over the rooms */}
      <rect x="312" y="214" width="488" height="256" fill="#0b1430" opacity={night * 0.34 * (1 - lit)} />
      <rect x="312" y="214" width="488" height="256" fill="#ffd98a" opacity={night * lit * 0.16} />
      {kind === "restaurant" && (
        <path d="M300 214 H556 V226 L540 238 L524 226 L508 238 L492 226 L476 238 L460 226 L444 238 L428 226 L412 238 L396 226 L380 238 L364 226 L348 238 L332 226 L316 238 L300 226 Z" fill="#ff5938" />
      )}

      {/* Roof deck, parapet, HVAC */}
      <rect x="290" y="202" width="656" height="14" fill={mix("3a3630", "b8aea2", day)} />
      <rect x="290" y="202" width="656" height="3" fill="rgba(255,255,255,0.25)" />
      <g>
        <rect x="868" y="168" width="62" height="34" rx="3" fill="#c9d1d8" stroke="#8d9aa5" strokeWidth="2" />
        <circle cx="886" cy="185" r="11" fill="#eef1f4" stroke="#8d9aa5" />
        <path d="M886 176 V194 M877 185 H895" stroke="#7d8790" strokeWidth="3" className={building > 30 ? "be-fan" : ""} />
        <path d="M904 176 H924 M904 183 H924 M904 190 H924" stroke="#8d9aa5" strokeWidth="2" />
      </g>

      {/* Ballasted panel rows, back to front */}
      <g className={on("panels")}>
        {Array.from({ length: rows }).map((_, i) => {
          const r = rows - 1 - i;
          const x0 = kind === "community" ? 404 : 336;
          const step = kind === "community" ? 37 : 43;
          return Array.from({ length: perRow }).map((__, c) => (
            <g key={`${r}-${c}`} transform={`translate(${x0 + c * step + r * 7} ${178 - r * 20})`}>
              <path d={`M4 ${24} L8 14 M${step - 8} 24 L${step - 6} 14`} stroke="#6f7a84" strokeWidth="2" />
              <path d={`M0 20 L${step - 5} 20 L${step - 1} 0 L5 0 Z`} fill="url(#be-panel)" stroke="#c9d3df" strokeWidth="1.1" />
              <path d={`M2.5 10 H${step - 3} M${step * 0.33} 20 L${step * 0.33 + 3} 0 M${step * 0.63} 20 L${step * 0.63 + 3} 0`} stroke="#33507e" strokeWidth="0.9" />
              <path d={`M7 1.5 H${step - 4}`} stroke="#fff" strokeOpacity={0.15 + glow * 0.65} strokeWidth="1.8" />
            </g>
          ));
        })}
      </g>

      {/* Building name over the service wall */}
      <g aria-hidden="true">
        <rect x="806" y="426" width="92" height="26" rx="4" fill="#1f1e1e" opacity="0.82" />
        <text x="852" y="443.5" textAnchor="middle" className="be-sign">{SIGN[kind]}</text>
      </g>

      {/* Main switchgear */}
      <g className={on("switchgear")}>
        <rect x="738" y="372" width="50" height="98" rx="3" fill="#9aa4ad" stroke="#7d8790" strokeWidth="2" />
        <path d="M763 374 V468" stroke="#7d8790" strokeWidth="2" />
        {[0, 1, 2, 3, 4].map((i) => (
          <g key={i}>
            <rect x="744" y={382 + i * 16} width="13" height="9" rx="1.5" fill="#555f68" />
            <rect x="769" y={382 + i * 16} width="13" height="9" rx="1.5" fill={i === 0 ? BIZ.pv : i === 1 && battery ? BIZ.bat : "#555f68"} />
          </g>
        ))}
      </g>

      {/* Utility pole and transformer */}
      <g className={on("grid")}>
        <rect x="1104" y="96" width="10" height="374" fill="#6b5442" />
        <rect x="1060" y="112" width="98" height="7" rx="2" fill="#6b5442" />
        {[1068, 1092, 1124, 1150].map((x) => <rect key={x} x={x - 3} y="102" width="6" height="10" rx="2" fill="#dfe4e8" />)}
        <rect x="1117" y="146" width="30" height="46" rx="6" fill="#9aa7b4" />
        <path d="M1132 146 V119" stroke="#55606b" strokeWidth="3" />
        <path d="M1158 108 Q1400 150 1900 112 M1158 118 Q1400 166 1900 126" stroke="rgba(40,40,40,0.35)" strokeWidth="2" fill="none" />
      </g>

      {/* Chargers and cars */}
      <g className={on("ev")}>
        {Array.from({ length: cars }).map((_, i) => (
          <g key={i} transform={`translate(${14 + i * 70} 0)`}>
            <rect x="2" y="398" width="15" height="72" rx="4" fill="#f4f1ec" stroke="#8d9aa5" strokeWidth="1.5" />
            <rect x="5" y="404" width="9" height="13" rx="1.5" fill="#2b3440" />
            <circle cx="9.5" cy="424" r="2.8" fill={ev > 0.5 ? BIZ.bat : "#b7b0a9"} className={ev > 0.5 ? "be-blink" : ""} />
            <path d="M14 436 Q26 470 24 478" stroke="#3b3a3a" strokeWidth="2.6" fill="none" />
            <g transform="translate(8 470)">
              <path d="M0 32 Q1 18 12 15 L20 3 Q24 -1 36 -1 H42 Q50 0 55 13 Q62 16 62 32 Z" fill={CARS[i]} stroke="rgba(0,0,0,0.18)" />
              <path d="M18 14 L24 5 Q26 3 35 3 V14 Z M38 3 H41 Q46 4 50 14 H38 Z" fill="#a9c6e2" opacity="0.9" />
              <rect x="1" y="20" width="6" height="4" rx="1.5" fill="#ffe6a3" /><rect x="56" y="20" width="5" height="4" rx="1.5" fill="#d32323" />
              <circle cx="14" cy="32" r="7.5" fill="#1f1e1e" /><circle cx="14" cy="32" r="3" fill="#9aa4ad" />
              <circle cx="48" cy="32" r="7.5" fill="#1f1e1e" /><circle cx="48" cy="32" r="3" fill="#9aa4ad" />
            </g>
          </g>
        ))}
      </g>

      {/* Power flows */}
      {size > 0 && <Flow d="M700 209 L841 209 L841 288" kw={pv} color={BIZ.pv} />}
      {size > 0 && <Flow d="M815 330 L774 330 L774 372" kw={pv} color={BIZ.ac} />}
      {battery && <Flow d="M867 306 L992 306 L992 372" kw={dis} color={BIZ.bat} reverse={dis > 0} />}
      <Flow d="M738 400 L728 400 L728 224 L330 224" kw={building} color={BIZ.ac} />
      {chargers > 0 && <Flow d="M738 462 L728 462 L728 477 L290 477 L290 392 L24 392" kw={ev} color={BIZ.ac} />}
      <Flow d="M788 410 L911 410 L911 372 M911 322 L911 150 Q980 178 1066 112" kw={grid} color={grid >= 0 ? BIZ.grid : BIZ.ac} reverse={grid >= 0} />

      {/* Inverter */}
      <g className={on("inverter")}>
        <rect x="815" y="288" width="52" height="66" rx="7" fill="#eef1f4" stroke="#b8c1ca" strokeWidth="2" />
        <rect x="823" y="298" width="36" height="14" rx="3" fill="#1f2b38" />
        <text x="841" y="308.5" textAnchor="middle" className="be-lcd">{Math.round(pv)}kW</text>
        <circle cx="841" cy="324" r="4.5" fill={pv > 1 ? BIZ.bat : "#9aa4ad"} />
        <path d="M829 341 q6 -8 12 0 t12 0" stroke="#7d8790" strokeWidth="2" fill="none" />
      </g>

      {/* Meter */}
      <g className={on("meter")}>
        <rect x="890" y="322" width="42" height="50" rx="7" fill="#e7ebee" stroke="#a9b3bc" strokeWidth="2" />
        <circle cx="911" cy="343" r="14" fill="#fff" stroke="#a9b3bc" />
        <path d="M911 343 V332" stroke="#1f1e1e" strokeWidth="2.5" strokeLinecap="round" className={Math.abs(grid) > 0.5 ? "be-needle" : ""} style={{ animationDirection: grid < 0 ? "reverse" : "normal" }} />
      </g>

      {/* Battery cabinet */}
      <g className={on("battery")} opacity={battery ? 1 : 0.3}>
        <rect x="956" y="372" width="74" height="98" rx="7" fill="#f4f6f8" stroke="#b8c1ca" strokeWidth="2" />
        <path d="M993 380 V462" stroke="#d3dae1" strokeWidth="2" />
        <rect x="964" y="384" width="58" height="70" rx="4" fill="#fff" stroke="#d3dae1" />
        <rect x="964" y={454 - socH} width="58" height={socH} rx="4" fill={BIZ.bat} opacity="0.85" />
        <text x="993" y="424" textAnchor="middle" className="be-soc">{battery ? `${Math.round(soc)}%` : "off"}</text>
      </g>

      {/* Labels */}
      <Tag x={kind === "community" ? 600 : 560} y={rows ? 178 - rows * 20 : 178} n={1} label="Rooftop array" part="panels" active={focus === "panels"} onPick={onPick} />
      <Tag x={806} y={264} n={2} label="Inverters" part="inverter" active={focus === "inverter"} onPick={onPick} anchor="start" />
      <Tag x={732} y={358} n={3} label="Switchgear" part="switchgear" active={focus === "switchgear"} onPick={onPick} anchor="end" />
      <Tag x={966} y={350} n={4} label="Battery" part="battery" active={focus === "battery"} onPick={onPick} anchor="start" />
      <Tag x={942} y={270} n={5} label="Meter" part="meter" active={focus === "meter"} onPick={onPick} anchor="start" />
      <Tag x={1086} y={70} n={6} label="ComEd grid" part="grid" active={focus === "grid"} onPick={onPick} />
      <Tag x={146} y={366} n={7} label={chargers > 4 ? `EV chargers (${chargers})` : "EV chargers"} part="ev" active={focus === "ev"} onPick={onPick} />
    </svg>
  );
}
