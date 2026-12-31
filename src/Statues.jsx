// Original marble statues, one for each worker. They are defined once and reused
// by id. Anything drawn in currentColor takes the team's color.

// Large heads keep the faces readable at phone size.
const BIG_HEAD = "translate(60 50) scale(1.28) translate(-60 -50)";
const mirror = "matrix(-1 0 0 1 120 0)";

// The bodies are built from muscles, each shaded as its own rounded form.
function GodBody() {
  return (
    <>
      <path d="M50 40H70V56H50Z" />
      <path d="M50 47C46 53 38 55 30 58L60 68L90 58C82 55 74 53 70 47Z" />
      <ellipse cx="46" cy="160" rx="8.5" ry="19" transform="rotate(4 46 160)" />
      <ellipse cx="74" cy="160" rx="8.5" ry="19" transform="rotate(-4 74 160)" />
      <ellipse cx="42" cy="180" rx="10" ry="5" />
      <ellipse cx="78" cy="180" rx="10" ry="5" />
      <path d="M29 60C40 53 80 53 91 60C94 76 84 92 79 110H41C36 92 26 76 29 60Z" />
      <ellipse cx="20" cy="56" rx="15" ry="9.5" transform="rotate(38 20 56)" />
      <ellipse cx="12" cy="37" rx="7.5" ry="15" transform="rotate(8 12 37)" />
      <ellipse cx="101" cy="78" rx="9.5" ry="16" transform="rotate(-20 101 78)" />
      <ellipse cx="97" cy="97" rx="15" ry="7" transform="rotate(-28 97 97)" />
      <circle cx="84" cy="105" r="6.5" />
      <circle cx="31" cy="64" r="12" />
      <circle cx="89" cy="64" r="12" />
      <circle cx="15" cy="22" r="7.5" />
    </>
  );
}

function GoddessBody() {
  return (
    <>
      <path d="M53 38H67V56H53Z" />
      <path d="M53 46C50 52 44 54 37 58L60 66L83 58C76 54 70 52 67 46Z" />
      <ellipse cx="49" cy="160" rx="7" ry="19" transform="rotate(4 49 160)" />
      <ellipse cx="71" cy="160" rx="7" ry="19" transform="rotate(-4 71 160)" />
      <ellipse cx="46" cy="180" rx="9" ry="4.5" />
      <ellipse cx="74" cy="180" rx="9" ry="4.5" />
      <ellipse cx="26" cy="57" rx="14" ry="7.5" transform="rotate(38 26 57)" />
      <ellipse cx="16" cy="39" rx="6" ry="14" transform="rotate(6 16 39)" />
      <ellipse cx="92" cy="76" rx="7.5" ry="15" transform="rotate(-18 92 76)" />
      <ellipse cx="97" cy="96" rx="6" ry="13" transform="rotate(6 97 96)" />
      <circle cx="95" cy="109" r="5.5" />
      <circle cx="37" cy="63" r="9.5" />
      <circle cx="83" cy="63" r="9.5" />
      <circle cx="17" cy="24" r="6.5" />
      <path d="M38 62C46 57 53 62 60 68C67 62 74 57 82 62C84 76 76 88 75 102H45C44 88 36 76 38 62Z" />
    </>
  );
}

// A dark copy behind the marble gives the statue a crisp edge at phone size.
function Marble({ children }) {
  return (
    <>
      <g fill="#6d6a72" stroke="#6d6a72" strokeWidth="3.5" strokeLinejoin="round">{children}</g>
      <g fill="url(#marble)">{children}</g>
    </>
  );
}

function Face() {
  return (
    <>
      <path d="M47 24C47 12 73 12 73 24C74 37 68 48 60 48S46 37 47 24Z" fill="url(#marble)" />
      <path d="M49 27C52 24 56 25 58 27M71 27C68 24 64 25 62 27" className="carve" />
      <path d="M51 30Q54 28 57 30Q54 32 51 30ZM63 30Q66 28 69 30Q66 32 63 30Z" fill="#8f8c96" />
      <path d="M61 27L63 36L58 36.5" className="carve" />
      <path d="M56 41Q60 43 64 41" className="carve" />
      <path d="M66 18C75 24 73 40 62 47C70 38 69 28 66 18Z" fill="#77747f" opacity="0.35" />
    </>
  );
}

function God({ hair = "marble" }) {
  return (
    <>
      <Marble><GodBody /></Marble>
      {/* Chest, ribs and stomach */}
      <path d="M59 62C49 57 35 59 32 69C32 81 47 87 59 80Z" fill="url(#marble)" />
      <path d="M59 62C49 57 35 59 32 69C32 81 47 87 59 80Z" fill="url(#marble)" transform={mirror} />
      <path d="M33 74C38 84 50 86 59 80M61 80C70 86 82 84 87 74M60 60V108" className="carve deep" />
      <g fill="url(#marble)" stroke="#a5a2ab" strokeWidth="0.8">
        <rect x="48.5" y="84" width="11" height="7.5" rx="3.5" /><rect x="60.5" y="84" width="11" height="7.5" rx="3.5" />
        <rect x="49" y="92" width="10.5" height="7.5" rx="3.5" /><rect x="60.5" y="92" width="10.5" height="7.5" rx="3.5" />
        <rect x="49.5" y="100" width="10" height="8" rx="3.5" /><rect x="60.5" y="100" width="10" height="8" rx="3.5" />
      </g>
      <path d="M38 82L45 87M39 89L45 93M41 96L46 100M82 82L75 87M81 89L75 93M79 96L74 100" className="carve" />
      <path d="M22 63C27 67 26 73 30 76M98 63C93 67 94 73 90 76M13 47C16 50 20 50 23 48M96 88C100 90 104 88 107 85" className="carve" />
      <path d="M46 150C43 158 44 166 47 172M74 150C77 158 76 166 73 172" className="carve" />
      <path d="M88 58C99 74 88 92 78 108C82 94 90 76 88 58Z" fill="#77747f" opacity="0.3" />
      {/* Cloth around the hips, thrown over one shoulder */}
      <path d="M38 103C50 111 70 111 82 102C85 116 88 132 86 147C76 153 68 146 60 150C50 154 42 150 35 146C33 132 35 116 38 103Z" fill="currentColor" stroke="#0005" strokeWidth="1.5" />
      <path d="M38 103C50 111 70 111 82 102L83 109C70 118 50 118 37 110Z" fill="#fff" opacity="0.28" />
      <path d="M44 114C42 126 42 138 44 148M53 117C51 128 52 140 54 151M63 117C65 128 64 138 63 148M73 114C77 126 77 138 76 148" className="fold" />
      <path d="M48 116C46 128 47 138 48 149M68 116C71 128 70 138 69 147" className="shine" />
      <path d="M80 53C88 54 93 57 95 62C90 80 72 98 46 109L39 104C62 94 76 76 80 53Z" fill="currentColor" stroke="#0005" strokeWidth="1.2" />
      <path d="M87 56C82 78 66 95 43 106" className="fold" />
      <path d="M83 55C78 76 64 92 42 104" className="shine" />
      {/* Head, curls and beard */}
      <g transform={BIG_HEAD}>
      <g fill={`url(#${hair})`} stroke="#7d6f62" strokeWidth="1">
        <circle cx="46" cy="33" r="6" /><circle cx="74" cy="33" r="6" /><circle cx="44" cy="24" r="6.5" /><circle cx="76" cy="24" r="6.5" />
        <circle cx="48" cy="15" r="7" /><circle cx="72" cy="15" r="7" /><circle cx="60" cy="11" r="8" />
      </g>
      <Face />
      <g fill={`url(#${hair})`} stroke="#7d6f62" strokeWidth="1">
        <path d="M46 34C48 40 54 39 60 38C66 39 72 40 74 34C77 48 69 60 60 62C51 60 43 48 46 34Z" />
        <circle cx="54" cy="18" r="4.5" /><circle cx="60" cy="17" r="4.5" /><circle cx="66" cy="18" r="4.5" />
      </g>
      <path d="M56 43Q60 45.5 64 43" className="carve deep" />
      <path d="M51 43C51 50 54 54 57 57M69 43C69 50 66 54 63 57M60 47V59" className="carve" />
      <path d="M43 21C49 12 71 12 77 21" fill="none" stroke="url(#gold)" strokeWidth="4" strokeDasharray="5 1.2" />
      </g>
    </>
  );
}

function Goddess() {
  return (
    <>
      <Marble><GoddessBody /></Marble>
      <path d="M27 63C31 66 31 70 34 72M17 50C20 52 23 52 26 50M87 66C90 71 89 76 91 80M92 87C95 89 98 88 101 86" className="carve" />
      <path d="M50 150C47 158 48 166 51 172M70 150C73 158 72 166 69 172" className="carve" />
      {/* Belted tunic */}
      <path d="M38 62C46 57 53 62 60 68C67 62 74 57 82 62C84 76 76 88 75 102H45C44 88 36 76 38 62Z" fill="currentColor" stroke="#0005" strokeWidth="1.2" />
      <path d="M76 63C72 74 66 80 60 81M79 72C74 82 72 90 71 100M43 78C47 86 49 92 50 99M62 90V99" className="fold" />
      <path d="M45 100H75C80 114 87 132 87 146C78 152 70 146 60 150C50 146 42 152 33 146C33 132 40 114 45 100Z" fill="currentColor" stroke="#0005" strokeWidth="1.5" />
      <path d="M45 100H75L78 109C68 114 52 114 42 109Z" fill="#fff" opacity="0.28" />
      <path d="M49 108C44 122 42 136 43 148M57 110C54 124 53 138 54 148M65 110C67 124 68 138 67 148M72 108C77 122 79 136 78 147" className="fold" />
      <path d="M53 110C49 124 48 136 48 148M69 110C73 124 74 136 73 147" className="shine" />
      <path d="M36 56C41 53 46 53 49 55C52 72 64 90 76 98L74 104C54 95 40 78 36 56Z" fill="currentColor" stroke="#0005" strokeWidth="1.2" />
      <path d="M44 56C48 74 60 90 74 100" className="shine" />
      <rect x="43.5" y="97" width="33" height="6" rx="2" fill="url(#gold)" />
      <g transform={BIG_HEAD}><Face /></g>
    </>
  );
}

// The round base, with a Greek key band in the team's color.
function Plinth() {
  return (
    <>
      <path d="M6 181V189C6 203 114 203 114 189V181Z" fill="currentColor" stroke="#3b4a5a" strokeWidth="1.5" />
      <path d="M8 189C22 201 98 201 112 189" className="key" />
      <ellipse cx="60" cy="181" rx="54" ry="12" fill="url(#marble)" stroke="#3b4a5a" strokeWidth="1.2" />
      <ellipse cx="60" cy="181" rx="47" ry="9" fill="#5fa64a" />
    </>
  );
}

const Fist = ({ x, y }) => (
  <g>
    <circle cx={x} cy={y} r="6.5" fill="url(#marble)" stroke="#6d6a72" strokeWidth="1.2" />
    <path d={`M${x - 5} ${y - 2}h10M${x - 5} ${y + 1.5}h10`} className="carve" />
  </g>
);

const Hair = () => (
  <g fill="url(#gilt)" stroke="#8a5f12" strokeWidth="1" transform={BIG_HEAD}>
    <circle cx="60" cy="4" r="7" />
    <path d="M45 34C40 18 48 7 60 7S80 18 75 34C73 26 69 20 60 17C51 20 47 26 45 34Z" />
    <path d="M60 8C54 12 50 18 47 27M60 8C66 12 70 18 73 27" className="carve" />
  </g>
);

export function StatueDefinitions() {
  return (
    <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
      <defs>
        <radialGradient id="marble" cx="0.34" cy="0.28" r="0.85">
          <stop offset="0" stopColor="#fdfbf8" />
          <stop offset="0.45" stopColor="#dedad6" />
          <stop offset="1" stopColor="#8f8b92" />
        </radialGradient>
        <radialGradient id="gilt" cx="0.34" cy="0.28" r="0.85">
          <stop offset="0" stopColor="#fff0a8" />
          <stop offset="0.5" stopColor="#ecbf4c" />
          <stop offset="1" stopColor="#a8731a" />
        </radialGradient>
        <linearGradient id="gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffe88a" />
          <stop offset="0.5" stopColor="#eeb52b" />
          <stop offset="1" stopColor="#a86c08" />
        </linearGradient>
      </defs>
      <symbol id="white-1" viewBox="-4 -26 128 226">
        {/* God of the sky, with a thunderbolt */}
        <Plinth />
        <God hair="gilt" />
        <path d="M-2 40L10 21L4 20L24 -6L20 13L27 14Z" fill="url(#gold)" stroke="#7a4d05" strokeWidth="1.5" strokeLinejoin="round" />
        <Fist x={15} y={22} />
      </symbol>
      <symbol id="blue-1" viewBox="-4 -26 128 226">
        {/* God of the sea, with a trident */}
        <Plinth />
        <path d="M15 182V-2M5 -5V7Q5 13 15 13T25 7V-5" fill="none" stroke="#7a4d05" strokeWidth="6" strokeLinecap="round" />
        <path d="M15 182V-2M5 -5V7Q5 13 15 13T25 7V-5" fill="none" stroke="#eeb52b" strokeWidth="3.5" strokeLinecap="round" />
        <God />
        <Fist x={15} y={24} />
      </symbol>
      <symbol id="blue-2" viewBox="-4 -26 128 226">
        {/* Goddess of wisdom, with a helmet, spear and shield */}
        <Plinth />
        <path d="M17 182V4" stroke="#7a4d05" strokeWidth="5" /><path d="M17 182V4" stroke="#eeb52b" strokeWidth="2.8" />
        <path d="M17 -7L22 6L17 11L12 6Z" fill="url(#marble)" stroke="#6d6a72" strokeWidth="1.2" />
        <Goddess />
        <g transform={BIG_HEAD}>
        <path d="M44 14C38 -4 58 -10 70 -5C84 0 86 16 82 30C78 16 70 6 58 8C52 8 47 10 44 14Z" fill="currentColor" stroke="#0006" strokeWidth="1.2" />
        <path d="M45 38C41 16 48 6 60 6S79 16 75 38L70 40V28C66 23 63 25 62 31H58C57 25 54 23 50 28V40Z" fill="url(#gold)" stroke="#7a4d05" strokeWidth="1.2" />
        </g>
        <Fist x={17} y={24} />
        <circle cx="97" cy="112" r="20" fill="url(#gold)" stroke="#7a4d05" strokeWidth="1.5" />
        <circle cx="97" cy="112" r="15" fill="currentColor" /><circle cx="97" cy="112" r="6" fill="url(#gold)" />
        <path d="M85 107A13 13 0 0 1 96 99" className="shine" />
      </symbol>
      <symbol id="white-2" viewBox="-4 -26 128 226">
        {/* Goddess of the hunt, with a bow */}
        <Plinth />
        <Goddess />
        <Hair />
        <path d="M28 -4L6 62" stroke="#fff" strokeWidth="1.2" />
        <path d="M28 -4C6 0 -4 36 6 62" fill="none" stroke="#7a4d05" strokeWidth="6" strokeLinecap="round" />
        <path d="M28 -4C6 0 -4 36 6 62" fill="none" stroke="#eeb52b" strokeWidth="3.5" strokeLinecap="round" />
        <Fist x={13} y={24} />
      </symbol>
    </svg>
  );
}
