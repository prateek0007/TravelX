// Drawings used in the animated scenes and on the result cards. Everything faces
// right. Parts with class "wheel" spin when the CSS around them says so.

function Wheel({ x, y, r, spokes = 5 }) {
  return (
    <g className="wheel">
      <circle cx={x} cy={y} r={r} fill="#1b2230" />
      <circle cx={x} cy={y} r={r * 0.66} fill="#c9d2df" />
      <circle cx={x} cy={y} r={r * 0.56} fill="#3b4558" />
      {Array.from({ length: spokes }, (_, i) => {
        const angle = (i * 2 * Math.PI) / spokes;
        return (
          <line
            key={i}
            x1={x}
            y1={y}
            x2={x + Math.cos(angle) * r * 0.6}
            y2={y + Math.sin(angle) * r * 0.6}
            stroke="#dfe6ef"
            strokeWidth={Math.max(1.5, r * (spokes > 6 ? 0.05 : 0.15))}
          />
        );
      })}
      <circle cx={x} cy={y} r={r * 0.17} fill="#eef2f7" />
    </g>
  );
}

const CAR_SHAPES = {
  Hatchback: {
    color: "#e5484d",
    body: "M14 90 L16 66 Q20 42 46 36 Q80 31 130 31 L168 31 Q198 33 226 60 L280 68 Q304 73 306 90 Q306 98 297 98 L22 98 Q14 98 14 90Z",
    windows: [
      "M36 61 Q40 44 62 41 L114 39 L114 61Z",
      "M121 39 L166 39 Q187 41 209 61 L121 61Z"
    ]
  },
  Sedan: {
    color: "#2f7df0",
    body: "M12 90 Q10 72 27 68 L68 62 Q98 35 130 33 L178 33 Q205 35 230 61 L282 69 Q304 73 306 90 Q306 98 297 98 L21 98 Q12 98 12 90Z",
    windows: [
      "M84 61 Q106 42 132 40 L148 40 L148 61Z",
      "M155 40 L177 40 Q196 42 215 61 L155 61Z"
    ]
  },
  SUV: {
    color: "#1f9d78",
    body: "M12 88 L14 54 Q16 26 44 23 L176 23 Q198 24 224 52 L284 60 Q304 64 306 88 Q306 98 297 98 L21 98 Q12 98 12 88Z",
    windows: [
      "M29 53 Q31 34 48 32 L82 32 L82 53Z",
      "M89 32 L136 32 L136 53 L89 53Z",
      "M143 32 L173 32 Q189 33 207 53 L143 53Z"
    ],
    rails: true
  },
  MPV: {
    color: "#8892a6",
    body: "M12 88 L14 52 Q18 22 54 20 L184 20 Q212 23 244 54 L290 64 Q305 68 306 88 Q306 98 297 98 L21 98 Q12 98 12 88Z",
    windows: [
      "M28 52 Q32 31 56 29 L80 29 L80 52Z",
      "M87 29 L142 29 L142 52 L87 52Z",
      "M149 29 L181 29 Q202 31 225 52 L149 52Z"
    ]
  }
};

export function CarArt({ category = "Sedan" }) {
  const { color, body, windows, rails } = CAR_SHAPES[category] ?? CAR_SHAPES.Sedan;

  return (
    <svg className="art" viewBox="0 0 320 128" aria-hidden="true">
      <ellipse cx="160" cy="121" rx="148" ry="5" fill="#0b1526" opacity=".28" />
      <g className="art-body">
        {rails && (
          <path d="M50 23 V17 H166 V23" fill="none" stroke="#39445a" strokeWidth="4" />
        )}
        <path d={body} fill={color} />
        <path d="M15 82 H306 V90 Q306 98 297 98 L21 98 Q13 98 14 90Z" fill="#0b1526" opacity=".22" />
        {windows.map((d) => <path key={d} d={d} fill="#1d2c44" />)}
        {windows.map((d) => (
          <path key={d} d={d} fill="#9fc7ff" opacity=".28" />
        ))}
        <path d="M151 64 V94 M112 70 h13 M190 70 h13" stroke="#0b1526" strokeWidth="2.5" opacity=".45" fill="none" />
        <path d="M284 71 Q301 74 303 83 L286 81Z" fill="#fff3c4" />
        <rect x="13" y="70" width="10" height="11" rx="3" fill="#ff8a7a" />
      </g>
      <circle cx="76" cy="97" r="27" fill="#0f1726" />
      <circle cx="244" cy="97" r="27" fill="#0f1726" />
      <Wheel x={76} y={97} r={23} />
      <Wheel x={244} y={97} r={23} />
    </svg>
  );
}

const BIKE_COLORS = { Cruiser: "#8c2f39", Commuter: "#2f7df0" };

export function MotorbikeArt({ category = "Cruiser", rider = false }) {
  const color = BIKE_COLORS[category] ?? BIKE_COLORS.Cruiser;

  return (
    <svg className="art" viewBox={rider ? "0 -8 300 226" : "0 66 300 152"} aria-hidden="true">
      <ellipse cx="150" cy="210" rx="135" ry="5" fill="#0b1526" opacity=".28" />
      <Wheel x={62} y={168} r={40} spokes={12} />
      <Wheel x={238} y={168} r={40} spokes={12} />

      <g className="art-body">
        {/* frame, fork and engine */}
        <path d="M62 168 L112 122 L190 116 L168 172 L104 174Z" fill="none" stroke="#2a3446" strokeWidth="7" strokeLinejoin="round" />
        <path d="M238 168 L203 88" stroke="#cbd4e1" strokeWidth="8" strokeLinecap="round" />
        <rect x="118" y="134" width="52" height="42" rx="8" fill="#5b667a" />
        <path d="M124 142 h40 M124 150 h40 M124 158 h40" stroke="#aab5c6" strokeWidth="3" />
        <circle cx="142" cy="170" r="13" fill="#8f9bb0" />
        <path d="M164 150 Q184 158 170 180 L48 184" fill="none" stroke="#d7dee9" strokeWidth="9" strokeLinecap="round" />

        {/* mudguards, seat, tank and lamp */}
        <path d="M18 160 Q22 122 64 121 Q88 122 100 140" fill="none" stroke={color} strokeWidth="10" strokeLinecap="round" />
        <path d="M204 136 Q240 112 274 142" fill="none" stroke={color} strokeWidth="9" strokeLinecap="round" />
        <path d="M60 112 Q62 100 80 102 L134 104 L138 118 L74 120Z" fill="#2b1d1a" />
        <path d="M130 118 Q132 92 160 91 L190 94 Q202 100 198 116 Q170 126 130 118Z" fill={color} />
        <path d="M144 104 Q164 96 186 103" stroke="#fff" strokeWidth="3" opacity=".55" fill="none" />
        <path d="M204 90 L196 78 L180 80" fill="none" stroke="#2a3446" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="216" cy="100" r="12" fill="#2a3446" />
        <path d="M218 90 Q230 100 218 110Z" fill="#fff3c4" />
        <rect x="20" y="132" width="9" height="11" rx="3" fill="#ff6b5c" />

        {rider && (
          <>
            <path d="M112 98 L160 114 L150 162 L168 166" fill="none" stroke="#24324c" strokeWidth="20" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M148 168 L172 168" stroke="#11182a" strokeWidth="12" strokeLinecap="round" />
            <path d="M98 102 Q96 58 128 36 Q152 36 154 54 Q138 74 134 104Z" fill="#f08a3c" />
            <path d="M138 50 L164 76 L188 80" fill="none" stroke="#d9742a" strokeWidth="14" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="190" cy="80" r="7" fill="#11182a" />
            <circle cx="150" cy="18" r="20" fill="#f4f7fb" />
            <path d="M153 10 H169 Q171 20 167 27 H155 Q149 18 153 10Z" fill="#1d2c44" />
          </>
        )}
      </g>
    </svg>
  );
}

export function ScooterArt() {
  return (
    <svg className="art" viewBox="0 66 300 152" aria-hidden="true">
      <ellipse cx="150" cy="210" rx="125" ry="5" fill="#0b1526" opacity=".28" />
      <Wheel x={76} y={182} r={26} />
      <Wheel x={234} y={182} r={26} />
      <g className="art-body">
        <path d="M234 182 L206 84" stroke="#cbd4e1" strokeWidth="7" strokeLinecap="round" />
        <path d="M34 164 Q32 122 72 116 L140 114 Q146 146 162 164 L196 164 Q194 120 198 92 L214 92 Q222 130 232 150 Q216 158 210 184 L112 184 Q104 152 76 150 Q52 152 46 172Z" fill="#17a2a8" />
        <path d="M52 140 Q84 128 128 134" stroke="#fff" strokeWidth="4" opacity=".5" fill="none" />
        <path d="M204 154 Q238 134 264 168" fill="none" stroke="#17a2a8" strokeWidth="10" strokeLinecap="round" />
        <path d="M58 112 Q60 100 78 102 L136 104 Q146 106 142 116 L66 118Z" fill="#2b2f3a" />
        <path d="M206 88 L198 76 L180 78" fill="none" stroke="#2a3446" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M210 94 Q224 98 220 112 L212 112Z" fill="#fff3c4" />
        <rect x="32" y="134" width="9" height="12" rx="3" fill="#ff6b5c" />
      </g>
    </svg>
  );
}

export function PlaneArt() {
  return (
    <svg className="art" viewBox="0 0 420 152" aria-hidden="true">
      <path d="M176 66 L136 22 L156 22 L226 62Z" fill="#b9c8dd" />
      <path d="M30 70 L8 10 L42 10 L96 62Z" fill="#1769e0" />
      <path d="M24 76 Q12 66 34 62 L90 56 L326 50 Q384 52 404 76 Q398 98 336 101 L110 101 Q56 98 24 76Z" fill="#f7faff" />
      <path d="M40 84 Q200 94 402 80 Q394 98 336 101 L110 101 Q66 99 40 84Z" fill="#c8d6e9" />
      <path d="M32 79 Q190 90 404 76" stroke="#1769e0" strokeWidth="4" fill="none" />
      {Array.from({ length: 15 }, (_, i) => (
        <rect key={i} x={112 + i * 15} y="64" width="7" height="10" rx="3" fill="#35507a" />
      ))}
      <path d="M358 60 Q376 61 388 70 L362 70Z" fill="#35507a" />
      <path d="M52 76 L14 92 L34 94 L92 80Z" fill="#9fb2cc" />
      <path d="M186 84 L104 144 L134 146 L262 88Z" fill="#9fb2cc" />
      <path d="M186 84 L104 144 L112 145 L212 85Z" fill="#dde7f4" />
      <rect x="176" y="104" width="50" height="20" rx="10" fill="#1769e0" />
      <rect x="216" y="103" width="11" height="22" rx="5" fill="#0f2d5c" />
      <circle className="blink" cx="119" cy="144" r="4" fill="#ff5a4f" />
    </svg>
  );
}

const HOTEL_COLORS = { 3: "#c98253", 4: "#4f78b8", 5: "#8a6bb0" };

// More stars means a taller hotel.
export function HotelArt({ stars = 5, sign = false }) {
  const color = HOTEL_COLORS[stars] ?? HOTEL_COLORS[5];
  const floors = stars + 2;
  const top = 296 - floors * 30 - 14;

  const windows = [];
  for (let floor = 0; floor < floors; floor++) {
    for (let column = 0; column < 5; column++) {
      windows.push([112 + column * 29, top + 14 + floor * 30]);
    }
  }
  for (let floor = 0; floor < 4; floor++) {
    for (const x of [42, 66, 278, 302]) windows.push([x, 178 + floor * 28]);
  }

  return (
    <svg className="art" viewBox={sign ? "0 22 360 310" : `0 ${top - 12} 360 ${344 - top}`} aria-hidden="true">
      <rect x="30" y="164" width="300" height="166" fill={color} />
      <rect x="30" y="164" width="300" height="166" fill="#0b1526" opacity=".25" />
      <rect x="24" y="158" width="312" height="8" rx="2" fill="#f3e3c8" />
      <rect x="98" y={top} width="164" height={330 - top} fill={color} />
      <rect x="92" y={top - 6} width="176" height="9" rx="2" fill="#f3e3c8" />

      {sign && (
        <g className="hotel-sign">
          <path d="M130 72 V58 M230 72 V58" stroke="#3b4558" strokeWidth="4" />
          <rect x="112" y="28" width="136" height="32" rx="6" fill="#1b2230" />
          <text x="180" y="52" textAnchor="middle" fontSize="23" fontWeight="800" letterSpacing="5" fill="#ffd875">
            HOTEL
          </text>
        </g>
      )}

      {windows.map(([x, y], i) => (
        <g key={`${x}-${y}`}>
          <rect x={x} y={y} width="17" height="19" rx="2" fill="#22314c" />
          <rect
            className="lit"
            x={x}
            y={y}
            width="17"
            height="19"
            rx="2"
            fill="#ffd875"
            // Scattered, so the lights do not come on in rows.
            style={{ "--delay": `${((i * 37) % 23) * 0.16}s` }}
          />
        </g>
      ))}

      <rect x="146" y="294" width="68" height="36" fill="#ffe7ae" />
      <path d="M180 294 V330 M146 294 V330 M214 294 V330" stroke="#5a4632" strokeWidth="4" />
      <path d="M132 294 L140 280 H220 L228 294Z" fill="#b3363b" />
    </svg>
  );
}

export function PalmArt() {
  return (
    <svg className="art palm" viewBox="0 0 100 150" aria-hidden="true">
      <path d="M48 150 Q44 96 54 48" stroke="#5a4632" strokeWidth="8" fill="none" />
      <g className="palm-leaves" fill="none" stroke="#1d7a55" strokeWidth="8" strokeLinecap="round">
        <path d="M54 48 Q30 26 8 46" />
        <path d="M54 48 Q36 10 14 18" />
        <path d="M54 48 Q58 14 80 12" />
        <path d="M54 48 Q82 26 96 48" />
        <path d="M54 48 Q76 48 84 72" />
        <path d="M54 48 Q30 46 22 72" />
      </g>
    </svg>
  );
}

// The picture for a car or bike from the API.
export function VehicleArt({ vehicle }) {
  if (vehicle.type === "car") return <CarArt category={vehicle.category} />;
  if (vehicle.category === "Scooter") return <ScooterArt />;
  return <MotorbikeArt category={vehicle.category} />;
}
