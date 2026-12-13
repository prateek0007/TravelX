import "./Scene.css";
import { CarArt, HotelArt, MotorbikeArt, PalmArt, PlaneArt } from "./Art.jsx";

// A strip that scrolls left forever. `children` is one tile of the picture; it
// repeats, and the strip moves by exactly one tile so the loop has no jump.
function Strip({ id, tile, height, seconds, bottom = 0, children }) {
  return (
    <svg
      className="strip"
      height={height}
      style={{ "--tile": `${tile}px`, "--seconds": `${seconds}s`, bottom }}
    >
      <defs>
        <pattern id={id} width={tile} height={height} patternUnits="userSpaceOnUse">
          {children}
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}

function Cloud({ x, y, size, opacity }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`} fill="#fff" opacity={opacity}>
      <circle cx="30" cy="34" r="20" />
      <circle cx="58" cy="24" r="24" />
      <circle cx="88" cy="34" r="18" />
      <rect x="12" y="32" width="94" height="22" rx="11" />
    </g>
  );
}

function Road({ seconds }) {
  return (
    <>
      <div className="road"></div>
      <Strip id="road-lines" tile={120} height={6} seconds={seconds} bottom={88}>
        <rect width="64" height="6" rx="3" fill="#f4d58a" />
      </Strip>
    </>
  );
}

function FlightScene() {
  return (
    <>
      <div className="sun"></div>
      <Strip id="clouds-far" tile={760} height={400} seconds={60} bottom={60}>
        <Cloud x={60} y={60} size={0.8} opacity={0.35} />
        <Cloud x={420} y={150} size={0.7} opacity={0.3} />
        <Cloud x={620} y={30} size={0.6} opacity={0.35} />
      </Strip>
      <div className="vehicle plane">
        <div className="bob"><PlaneArt /></div>
      </div>
      <Strip id="clouds-near" tile={980} height={190} seconds={16} bottom={40}>
        <Cloud x={40} y={60} size={1.9} opacity={0.75} />
        <Cloud x={400} y={100} size={1.5} opacity={0.6} />
        <Cloud x={700} y={70} size={2.1} opacity={0.7} />
      </Strip>
    </>
  );
}

const STARS = Array.from({ length: 34 }, (_, i) => ({
  left: `${(i * 61) % 100}%`,
  top: `${(i * 37) % 58}%`,
  "--delay": `${(i % 9) * 0.4}s`
}));

function HotelScene() {
  return (
    <>
      {STARS.map((style, i) => <span className="star" key={i} style={style}></span>)}
      <div className="moon"></div>
      <svg className="skyline" viewBox="0 0 1200 170" preserveAspectRatio="xMidYMax slice">
        <path
          d="M0 170 V90 H70 V50 H130 V100 H190 V30 H250 V80 H320 V60 H390 V110 H450 V40 H520 V90 H600 V20 H660 V100 H740 V60 H800 V110 H880 V40 H940 V80 H1020 V50 H1090 V100 H1150 V70 H1200 V170Z"
          fill="#1a2748"
        />
      </svg>
      <div className="ground"></div>
      <div className="hotel-group">
        <PalmArt />
        <HotelArt sign />
        <PalmArt />
      </div>
      <div className="vehicle taxi"><CarArt category="Hatchback" /></div>
    </>
  );
}

function CarScene() {
  return (
    <>
      <div className="sun low"></div>
      <Strip id="car-clouds" tile={820} height={150} seconds={80} bottom={300}>
        <Cloud x={120} y={30} size={0.9} opacity={0.5} />
        <Cloud x={560} y={70} size={0.7} opacity={0.4} />
      </Strip>
      <Strip id="city" tile={640} height={190} seconds={38} bottom={118}>
        <path
          d="M0 190 V110 H50 V60 H100 V120 H150 V30 H205 V100 H260 V75 H320 V130 H370 V50 H430 V105 H490 V20 H540 V90 H590 V110 H640 V190Z"
          fill="#4a78ad"
        />
        <path
          d="M165 45 h10 m12 0 h10 M165 65 h10 m12 0 h10 M165 85 h10 m12 0 h10 M500 38 h10 m10 0 h10 M500 58 h10 m10 0 h10 M385 70 h10 m12 0 h10"
          stroke="#a9ccf0"
          strokeWidth="8"
        />
      </Strip>
      <Strip id="trees" tile={420} height={92} seconds={9} bottom={116}>
        <path d="M0 92 V78 Q105 66 210 78 T420 78 V92Z" fill="#2c7d5a" />
        {[40, 150, 310].map((x) => (
          <g key={x}>
            <rect x={x - 3} y="54" width="6" height="30" fill="#5a4632" />
            <circle cx={x} cy="40" r="23" fill="#2f8f66" />
            <circle cx={x + 13} cy="50" r="16" fill="#27795a" />
          </g>
        ))}
      </Strip>
      <Road seconds={0.7} />
      <div className="vehicle car"><CarArt category="Sedan" /></div>
    </>
  );
}

function BikeScene() {
  return (
    <>
      <div className="sun sunset"></div>
      <Strip id="peaks-far" tile={900} height={230} seconds={70} bottom={116}>
        <path d="M0 230 V150 L130 50 L240 140 L370 20 L520 150 L640 70 L770 160 L900 150 V230Z" fill="#7d4a78" />
        <path d="M370 20 L338 50 L362 58 L378 46 L398 60 L405 50Z M130 50 L104 70 L126 78 L154 70Z" fill="#ffe3d3" />
      </Strip>
      <Strip id="peaks-near" tile={700} height={140} seconds={26} bottom={116}>
        <path d="M0 140 V90 Q90 20 190 80 T370 70 T540 60 T700 90 V140Z" fill="#4d2f5c" />
      </Strip>
      <Strip id="pines" tile={380} height={86} seconds={7} bottom={116}>
        {[[50, 1], [130, 0.7], [270, 0.9]].map(([x, size]) => (
          <path
            key={x}
            transform={`translate(${x} 86) scale(${size})`}
            d="M-4 0 V-12 H-26 L-8 -36 H-19 L-4 -58 H-11 L0 -82 L11 -58 H4 L19 -36 H8 L26 -12 H4 V0Z"
            fill="#2a1d3d"
          />
        ))}
      </Strip>
      <Road seconds={0.6} />
      <div className="vehicle motorbike"><MotorbikeArt rider /></div>
    </>
  );
}

const SCENES = {
  home: FlightScene,
  hotels: HotelScene,
  cars: CarScene,
  bikes: BikeScene
};

// Plays when a booking is confirmed. `kind` is "fly", "drive" or "stay".
export function SendOff({ kind, children }) {
  return (
    <div className={`send-off ${kind}`} aria-hidden="true">
      <div className="send-off-art">{children}</div>
    </div>
  );
}

// The moving picture behind the headline. It is decoration only.
function Scene({ page }) {
  const Content = SCENES[page];
  return (
    <div className={`scene scene-${page}`} aria-hidden="true">
      <Content />
    </div>
  );
}

export default Scene;
