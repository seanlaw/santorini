// Original artwork, defined once and reused by id. Every building part is drawn
// on the same 100 x 100 square, seen from above and slightly in front, so the
// parts stack. "purple" and "orange" are the workers.
export function ArtDefinitions() {
  return (
    <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
      <symbol id="level-1" viewBox="0 0 100 100">
        {/* Stone base with a colonnade */}
        <rect x="5" y="8" width="90" height="68" rx="1.5" fill="#e6d3ab"/>
        <path d="M5 25H95M5 42H95M5 59H95M28 8V25M62 8V25M45 25V42M80 25V42M20 42V59M58 42V59M36 59V75M74 59V75" stroke="#d3bd8e" strokeWidth="1.2"/>
        <rect x="6" y="76" width="88" height="17" fill="#6f5a35"/>
        <g fill="#f7ebcf"><path d="M8.0 78h8v2h-1v11h1v2h-8v-2h1v-11h-1z"/><path d="M23.2 78h8v2h-1v11h1v2h-8v-2h1v-11h-1z"/><path d="M38.4 78h8v2h-1v11h1v2h-8v-2h1v-11h-1z"/><path d="M53.6 78h8v2h-1v11h1v2h-8v-2h1v-11h-1z"/><path d="M68.8 78h8v2h-1v11h1v2h-8v-2h1v-11h-1z"/><path d="M84.0 78h8v2h-1v11h1v2h-8v-2h1v-11h-1z"/></g>
        <path d="M3 74H97V78H3ZM3 92H97V96H3Z" fill="#cbb07a"/>
      </symbol>
      <symbol id="level-2" viewBox="0 0 100 100">
        {/* Marble temple with a pediment */}
        <rect x="14" y="7" width="72" height="52" fill="#f4efe3"/>
        <path d="M50 7V44M14 20H86M14 33H86" stroke="#d8cfba" strokeWidth="1.2"/>
        <rect x="15" y="58" width="70" height="17" fill="#4f5d69"/>
        <g fill="#fffdf6"><path d="M17.0 60h8v2h-1v10h1v2h-8v-2h1v-10h-1z"/><path d="M31.5 60h8v2h-1v10h1v2h-8v-2h1v-10h-1z"/><path d="M46.0 60h8v2h-1v10h1v2h-8v-2h1v-10h-1z"/><path d="M60.5 60h8v2h-1v10h1v2h-8v-2h1v-10h-1z"/><path d="M75.0 60h8v2h-1v10h1v2h-8v-2h1v-10h-1z"/></g>
        <path d="M11 60L50 42L89 60Z" fill="#fffdf6" stroke="#a99b7c" strokeWidth="1.5" strokeLinejoin="round"/>
        <path d="M26 57L50 46L74 57Z" fill="#c9bfa8"/>
        <path d="M12 73H88V77H12Z" fill="#d6cbb2"/>
      </symbol>
      <symbol id="level-3" viewBox="0 0 100 100">
        {/* White tower with blue arches and a Greek key border */}
        <rect x="23" y="4" width="54" height="43" fill="#fff"/>
        <path d="M27 8H73V43H27Z" fill="none" stroke="#2f78b7" strokeWidth="3" strokeDasharray="4 2"/>
        <rect x="23" y="44" width="54" height="17" fill="#fbfbf8"/>
        <g fill="#2f78b7"><path d="M26.0 60v-9.2a3.8 3.8 0 0 1 7.6 0v9.2zM39.5 60v-9.2a3.8 3.8 0 0 1 7.6 0v9.2zM53.0 60v-9.2a3.8 3.8 0 0 1 7.6 0v9.2zM66.5 60v-9.2a3.8 3.8 0 0 1 7.6 0v9.2z"/></g>
        <path d="M21 43H79V46H21Z" fill="#c9d8e4"/>
      </symbol>
      <symbol id="dome" viewBox="0 0 100 100">
        <ellipse cx="50" cy="39" rx="23" ry="7" fill="#dfe8ee"/>
        <path d="M29 38C29 14 40 6 50 6S71 14 71 38C64 44 36 44 29 38Z" fill="#1c66ab"/>
        <path d="M50 6C40 14 38 28 39 41M50 6C60 14 62 28 61 41" fill="none" stroke="#6aaee3" strokeWidth="1.5"/>
        <path d="M35 30C35 20 39 13 44 11" fill="none" stroke="#b9dcf6" strokeWidth="3" strokeLinecap="round"/>
        <circle cx="50" cy="5" r="3" fill="#f0c33c"/>
      </symbol>
      <symbol id="purple" viewBox="0 0 64 74">
        {/* Bearded god with a laurel wreath */}
        <g stroke="#2e1142" strokeWidth="2" strokeLinejoin="round">
          <path d="M3 73C3 57 15 52 32 52S61 57 61 73Z" fill="#7a2fa6"/>
          <path d="M32 3C17 3 10 13 11 25C8 31 10 40 16 43H48C54 40 56 31 53 25C54 13 47 3 32 3Z" fill="#b98ad6"/>
          <path d="M18 33C16 45 20 53 25 58C28 62 30 64 32 67C34 64 36 62 39 58C44 53 48 45 46 33Z" fill="#dcc4ee"/>
        </g>
        <path d="M19 20C19 13 45 13 45 20V33C45 40 40 42 32 42S19 40 19 33Z" fill="#fbeedb"/>
        <path d="M19 32C22 38 26 37 32 36C38 37 42 38 45 32V42H19Z" fill="#dcc4ee"/>
        <path d="M25 46C25 51 28 54 29 58M39 46C39 51 36 54 35 58M32 49V60" fill="none" stroke="#9a68bb" strokeWidth="2" strokeLinecap="round"/>
        <path d="M23 22.5H29M35 22.5H41" stroke="#7c4a9c" strokeWidth="2.5" strokeLinecap="round"/>
        <circle cx="26.5" cy="27" r="2" fill="#2e1142"/><circle cx="37.5" cy="27" r="2" fill="#2e1142"/>
        <path d="M32 25V33" stroke="#d3ab80" strokeWidth="3" strokeLinecap="round"/>
        <path d="M32 36C28 35 24 37 22 41C26 42 30 41 32 38.5C34 41 38 42 42 41C40 37 36 35 32 36Z" fill="#b98ad6"/>
        <path d="M29 43.5H35" stroke="#9c3d3d" strokeWidth="2.5" strokeLinecap="round"/>
        <g fill="#f0c33c" stroke="#7d5c05">
          <ellipse cx="13" cy="20" rx="3" ry="5.5" transform="rotate(20 13 20)"/><ellipse cx="51" cy="20" rx="3" ry="5.5" transform="rotate(-20 51 20)"/>
          <ellipse cx="19" cy="13" rx="3" ry="5.5" transform="rotate(50 19 13)"/><ellipse cx="45" cy="13" rx="3" ry="5.5" transform="rotate(-50 45 13)"/>
          <ellipse cx="27" cy="10" rx="3" ry="5" transform="rotate(75 27 10)"/><ellipse cx="37" cy="10" rx="3" ry="5" transform="rotate(-75 37 10)"/>
        </g>
        <path d="M9 72C12 66 18 62 24 61M55 72C52 66 46 62 40 61" fill="none" stroke="#d3aaec" strokeWidth="3" strokeLinecap="round"/>
      </symbol>
      <symbol id="orange" viewBox="0 0 64 74">
        {/* Goddess in a crested helmet */}
        <g stroke="#4a1a04" strokeWidth="2" strokeLinejoin="round">
          <path d="M4 73C4 60 16 56 32 56S60 60 60 73Z" fill="#c24e12"/>
          <path d="M17 24C12 40 14 52 18 57H46C50 52 52 40 47 24Z" fill="#6f2d0c"/>
          <path d="M26 44H38V56C38 61 26 61 26 56Z" fill="#f3dcc0"/>
          <path d="M20 22H44V36C44 44 37 50 32 50S20 44 20 36Z" fill="#fbeedb"/>
          <path d="M9 21C5 5 19 1 32 1S59 5 55 21C50 11 44 9 32 9S14 11 9 21Z" fill="#8f2f08"/>
          <path d="M15 30C13 14 22 8 32 8S51 14 49 30L43 26C40 23 36 23 32 29C28 23 24 23 21 26Z" fill="#f08a3c"/>
        </g>
        <path d="M17 4L19 10M25 2V9M32 1V8M39 2V9M47 4L45 10" stroke="#f0c33c" strokeWidth="2"/>
        <circle cx="26.5" cy="32" r="1.8" fill="#4a1a04"/><circle cx="37.5" cy="32" r="1.8" fill="#4a1a04"/>
        <path d="M32 31V38" stroke="#cfa980" strokeWidth="2.5" strokeLinecap="round"/>
        <path d="M28.5 43H35.5" stroke="#b03a2e" strokeWidth="2.5" strokeLinecap="round"/>
        <path d="M12 73C18 65 25 64 32 70C39 64 46 65 52 73" fill="none" stroke="#ffc48f" strokeWidth="3"/>
      </symbol>
    </svg>
  );
}

export function Art({ name, className = "art" }) {
  return (
    <svg className={className} aria-hidden="true">
      <use href={`#${name}`} />
    </svg>
  );
}
