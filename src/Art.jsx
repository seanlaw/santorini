// Original artwork, defined once and reused by id. Every building part is drawn
// on the same 100 x 100 square, seen from above and slightly in front, so the
// parts stack. "purple" and "orange" are the workers.
export function ArtDefinitions() {
  return (
    <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
      <defs>
        <radialGradient id="skin-purple" cx="0.42" cy="0.35" r="0.7"><stop offset="0" stopColor="#ffdcb8" /><stop offset="0.6" stopColor="#f2b98a" /><stop offset="1" stopColor="#d08a5c" /></radialGradient>
        <radialGradient id="skin-orange" cx="0.42" cy="0.35" r="0.7"><stop offset="0" stopColor="#ffe6cf" /><stop offset="0.6" stopColor="#f9c6a0" /><stop offset="1" stopColor="#dd9166" /></radialGradient>
        <radialGradient id="hair-purple" cx="0.42" cy="0.35" r="0.7"><stop offset="0" stopColor="#d5a8f2" /><stop offset="0.6" stopColor="#a566d0" /><stop offset="1" stopColor="#7536a3" /></radialGradient>
        <linearGradient id="beard-purple" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ecd3fb" /><stop offset="0.5" stopColor="#c795e8" /><stop offset="1" stopColor="#8c4bb8" /></linearGradient>
        <linearGradient id="robe-purple" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8b3cc4" /><stop offset="1" stopColor="#4a1670" /></linearGradient>
        <linearGradient id="gold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffe88a" /><stop offset="0.5" stopColor="#f4bd2f" /><stop offset="1" stopColor="#c07d0c" /></linearGradient>
        <linearGradient id="hair-orange" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8a3a12" /><stop offset="0.5" stopColor="#b2511c" /><stop offset="1" stopColor="#6b260a" /></linearGradient>
        <radialGradient id="helmet-orange" cx="0.42" cy="0.35" r="0.7"><stop offset="0" stopColor="#ffc56b" /><stop offset="0.5" stopColor="#f58a2a" /><stop offset="1" stopColor="#c24e0c" /></radialGradient>
        <linearGradient id="crest-orange" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#e8481c" /><stop offset="1" stopColor="#96230a" /></linearGradient>
        <linearGradient id="robe-orange" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f07a26" /><stop offset="1" stopColor="#a83c08" /></linearGradient>
        <radialGradient id="iris-purple" cx="0.42" cy="0.35" r="0.7"><stop offset="0" stopColor="#b36be8" /><stop offset="1" stopColor="#4b1a78" /></radialGradient>
        <radialGradient id="iris-orange" cx="0.42" cy="0.35" r="0.7"><stop offset="0" stopColor="#4cc79a" /><stop offset="1" stopColor="#0f6b5c" /></radialGradient>
      </defs>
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
      <symbol id="purple" viewBox="0 0 128 148">
        {/* Kindly bearded god with a gold laurel wreath */}
        <path d="M4 148C4 120 32 108 64 108S124 120 124 148Z" fill="url(#robe-purple)" />
        <path d="M14 148C30 128 74 130 104 118C112 121 119 129 123 140C92 138 56 138 40 148Z" fill="#b06ae0" opacity="0.75" />
        <g fill="url(#hair-purple)">
          <circle cx="24" cy="76" r="17" /><circle cx="104" cy="76" r="17" />
          <circle cx="25" cy="52" r="20" /><circle cx="103" cy="52" r="20" />
          <circle cx="42" cy="29" r="21" /><circle cx="86" cy="29" r="21" /><circle cx="64" cy="22" r="21" />
        </g>
        <ellipse cx="25" cy="74" rx="8" ry="10" fill="url(#skin-purple)" />
        <ellipse cx="103" cy="74" rx="8" ry="10" fill="url(#skin-purple)" />
        <ellipse cx="64" cy="66" rx="39" ry="38" fill="url(#skin-purple)" />
        <path d="M25 74C16 104 34 138 64 146C94 138 112 104 103 74C100 88 90 92 80 88C70 84 58 84 48 88C38 92 28 88 25 74Z" fill="url(#beard-purple)" />
        <path d="M36 98C36 114 44 126 54 132M92 98C92 114 84 126 74 132M50 112C52 122 57 130 64 137M78 112C76 122 71 130 64 137" fill="none" stroke="#8c4bb8" strokeWidth="3" strokeLinecap="round" opacity="0.6" />
        <ellipse cx="37" cy="79" rx="7" ry="4.5" fill="#f0786a" opacity="0.4" /><ellipse cx="91" cy="79" rx="7" ry="4.5" fill="#f0786a" opacity="0.4" />
        <ellipse cx="48" cy="63" rx="11.5" ry="13.5" fill="#fff" /><circle cx="49.5" cy="64" r="9.4" fill="url(#iris-purple)" /><circle cx="49.5" cy="64" r="5.4" fill="#1c0d1f" /><circle cx="46.3" cy="60.2" r="3.2" fill="#fff" /><circle cx="52.9" cy="68" r="1.6" fill="#fff" opacity="0.8" /><ellipse cx="80" cy="63" rx="11.5" ry="13.5" fill="#fff" /><circle cx="78.5" cy="64" r="9.4" fill="url(#iris-purple)" /><circle cx="78.5" cy="64" r="5.4" fill="#1c0d1f" /><circle cx="75.3" cy="60.2" r="3.2" fill="#fff" /><circle cx="81.9" cy="68" r="1.6" fill="#fff" opacity="0.8" />
        <path d="M35 61C39 51 56 51 61 60M67 60C72 51 89 51 93 61" fill="none" stroke="#5a2c33" strokeWidth="4" strokeLinecap="round" />
        <path d="M32 46C38 37 51 36 58 41M96 46C90 37 77 36 70 41" fill="none" stroke="#7a3fa6" strokeWidth="7.5" strokeLinecap="round" />
        <path d="M51 99Q64 117 77 99Z" fill="#7a1f2e" /><path d="M57 107Q64 103 71 107Q64 113 57 107Z" fill="#f0808a" />
        <path d="M64 87C54 81 38 86 31 99C44 104 58 102 64 95C70 102 84 104 97 99C90 86 74 81 64 87Z" fill="#f3e0fd" />
        <path d="M64 87C54 81 38 86 31 99C46 97 57 94 64 95C71 94 82 97 97 99C90 86 74 81 64 87Z" fill="#dcb6f3" opacity="0.6" />
        <ellipse cx="64" cy="79" rx="10" ry="8" fill="#e59a6c" /><ellipse cx="61" cy="76" rx="4" ry="2.6" fill="#ffe3c8" opacity="0.85" />
        <g fill="url(#gold)" stroke="#a5690a" strokeWidth="1">
          <ellipse cx="21" cy="48" rx="5.5" ry="10" transform="rotate(18 21 48)" /><ellipse cx="107" cy="48" rx="5.5" ry="10" transform="rotate(-18 107 48)" /><ellipse cx="28" cy="34" rx="5.5" ry="10" transform="rotate(38 28 34)" /><ellipse cx="100" cy="34" rx="5.5" ry="10" transform="rotate(-38 100 34)" /><ellipse cx="40" cy="24" rx="5.5" ry="10" transform="rotate(58 40 24)" /><ellipse cx="88" cy="24" rx="5.5" ry="10" transform="rotate(-58 88 24)" /><ellipse cx="54" cy="19" rx="5.5" ry="10" transform="rotate(78 54 19)" /><ellipse cx="74" cy="19" rx="5.5" ry="10" transform="rotate(-78 74 19)" />
        </g>
      </symbol>
      <symbol id="orange" viewBox="0 0 128 148">
        {/* Brave goddess in a crested helmet */}
        <path d="M27 56C6 88 8 128 30 138C46 144 54 126 50 106H78C74 126 82 144 98 138C120 128 122 88 101 56Z" fill="url(#hair-orange)" />
        <path d="M22 88C18 106 22 122 32 130M106 88C110 106 106 122 96 130" fill="none" stroke="#e08542" strokeWidth="3.5" strokeLinecap="round" opacity="0.7" />
        <path d="M10 148C10 128 34 118 64 118S118 128 118 148Z" fill="url(#robe-orange)" />
        <path d="M53 98H75V118C75 128 53 128 53 118Z" fill="#dd9166" />
        <path d="M40 121C48 134 80 134 88 121L93 124C84 142 44 142 35 124Z" fill="url(#gold)" />
        <path d="M27 64C27 92 44 110 64 110S101 92 101 64C101 42 86 32 64 32S27 42 27 64Z" fill="url(#skin-orange)" />
        <path d="M27 70C30 54 46 48 64 58C82 48 98 54 101 70C106 44 88 34 64 34S22 44 27 70Z" fill="url(#hair-orange)" />
        <path d="M19 34C14 10 40 1 64 1S114 10 109 34C98 20 82 16 64 16S30 20 19 34Z" fill="url(#crest-orange)" />
        <path d="M32 9L37 20M47 4L50 16M64 2V15M81 4L78 16M96 9L91 20" stroke="#ff9a5c" strokeWidth="3" strokeLinecap="round" opacity="0.8" />
        <path d="M21 62C16 28 38 14 64 14S112 28 107 62C98 47 80 43 64 52C48 43 30 47 21 62Z" fill="url(#helmet-orange)" />
        <path d="M21 62C30 47 48 43 64 52C80 43 98 47 107 62" fill="none" stroke="url(#gold)" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M36 32C42 24 50 21 58 20" fill="none" stroke="#fff3d6" strokeWidth="5" strokeLinecap="round" opacity="0.8" />
        <circle cx="64" cy="38" r="6" fill="url(#gold)" stroke="#a5690a" strokeWidth="1" />
        <ellipse cx="38" cy="90" rx="8" ry="5" fill="#f26a5a" opacity="0.4" /><ellipse cx="90" cy="90" rx="8" ry="5" fill="#f26a5a" opacity="0.4" />
        <ellipse cx="47" cy="75" rx="12" ry="14" fill="#fff" /><circle cx="48.5" cy="76" r="9.4" fill="url(#iris-orange)" /><circle cx="48.5" cy="76" r="5.4" fill="#1c0d1f" /><circle cx="45.3" cy="72.2" r="3.2" fill="#fff" /><circle cx="51.9" cy="80" r="1.6" fill="#fff" opacity="0.8" /><ellipse cx="81" cy="75" rx="12" ry="14" fill="#fff" /><circle cx="79.5" cy="76" r="9.4" fill="url(#iris-orange)" /><circle cx="79.5" cy="76" r="5.4" fill="#1c0d1f" /><circle cx="76.3" cy="72.2" r="3.2" fill="#fff" /><circle cx="82.9" cy="80" r="1.6" fill="#fff" opacity="0.8" />
        <path d="M34 74C37 62 54 61 60 72M94 74C91 62 74 61 68 72M35 72L29 69M38 67L33 62M93 72L99 69M90 67L95 62" fill="none" stroke="#3d150a" strokeWidth="3.2" strokeLinecap="round" />
        <path d="M60 89Q64 93 68 89" fill="none" stroke="#c9744e" strokeWidth="3" strokeLinecap="round" />
        <path d="M52 96Q64 101 76 96Q72 107 64 107T52 96Z" fill="#8c1f2c" /><path d="M55 97.5Q64 101 73 97.5L71 100.5Q64 103 57 100.5Z" fill="#fff" />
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
