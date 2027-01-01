// All drawn artwork except Nisha herself (nisha.png).
// Everything shares her style: thick near-black outline, flat colour.
const INK = '#17101a';

const svg = (w, h, body, cls = '') =>
  `<svg class="${cls}" viewBox="0 0 ${w} ${h}" aria-hidden="true" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round">${body}</svg>`;

/* ---------- small icons (48 x 48) ---------- */
const ICONS = {
  croissant: `<path fill="#e89a48" d="M5 33C5 17 15 9 24 9s19 8 19 24c0 4-6 5-8 1-2-6-6-9-11-9s-9 3-11 9c-2 4-8 3-8-1Z"/><path d="M17 11l3 14M31 11l-3 14M8 20l9 9M40 20l-9 9"/><path stroke="#ffd29a" d="M21 13h6"/>`,
  cookie: `<circle cx="24" cy="25" r="17" fill="#dd9a55"/><g fill="#4a1c12" stroke-width="1.4"><circle cx="17" cy="19" r="3"/><circle cx="29" cy="17" r="2.6"/><circle cx="33" cy="28" r="3.2"/><circle cx="22" cy="30" r="3"/><circle cx="14" cy="29" r="1.8"/></g>`,
  bun: `<path fill="#d98443" d="M6 29c0-12 8-19 18-19s18 7 18 19c0 7-8 10-18 10S6 36 6 29Z"/><path stroke="#6b2a14" stroke-width="3.4" d="M24 26c3-1 2-5-1-5-5 0-7 7-2 9 8 3 14-4 11-10-3-5-13-6-17 0"/><path fill="#fff3f0" d="M10 20c4-8 12-9 18-8-3 2-4 5-8 4-4 0-5 5-10 4Z"/>`,
  tart: `<path fill="#e0a55c" d="M6 25h36l-5 14H11L6 25Z"/><path d="M15 27l2 10M24 27v10M33 27l-2 10"/><path fill="#fff0dc" d="M5 25c0-4 38-4 38 0Z"/><path fill="#c9243f" d="M9 23c-1-8 9-10 10-1M19 22c0-10 11-10 11 0M29 22c1-9 11-7 10 1"/><path stroke="#ffb3bd" stroke-width="2" d="M13 18v1M24 16v1M34 18v1"/>`,
  tiramisu: `<path fill="#f7dfc0" d="M6 17l30-5 7 7v19H6V17Z"/><path fill="#552015" d="M6 17l30-5 7 7H6ZM6 27h37v5H6Z"/><path stroke="#a8694c" stroke-width="1.8" d="M18 16h1M27 15h1M33 17h1"/><path d="M6 17v21h37V19"/>`,
  cake: `<path fill="#7a1726" d="M8 21h32v18H8Z"/><path fill="#ffecef" d="M8 21c0-9 32-9 32 0v6c-3 5-6 0-8 0s-4 6-8 2-5-1-8 1-6-1-8-3Z"/><path fill="#c9243f" d="M20 12c0-6 9-6 8 1-1 3-7 3-8-1Z"/><path stroke="#ff9fae" d="M8 34h32"/>`,
  espresso: `<path fill="#fff" d="M9 18h26c0 12-4 19-13 19S9 30 9 18Z"/><path fill="none" d="M35 21c8-2 8 9-2 8"/><ellipse cx="22" cy="18" rx="13" ry="4" fill="#552015"/><path stroke="#d98443" stroke-width="2" d="M16 18c4 2 8 1 11-1"/><path fill="#f9c3cb" d="M6 40h32"/><path stroke-width="2" d="M19 9c-3-3 2-4 0-7M26 9c-3-3 2-4 0-7"/>`,
  latte: `<path fill="#ffecef" d="M12 11h24l-3 30H15L12 11Z"/><path fill="#c98a5c" d="M13 20h22l-2 21H15Z"/><path fill="#fff" d="M13 15h22v6c-5 4-7-1-11 1s-8 2-11-1Z"/><path d="M12 11h24l-3 30H15L12 11Z"/><path stroke="#fff" stroke-width="2" d="M19 27l1 9"/>`,
  cutting: `<path fill="#fff" d="M14 13h20l-3 28H17Z"/><path fill="#c67a3c" d="M15 19h18l-2 22H17Z"/><path stroke="#ffffff99" stroke-width="2" d="M20 22l1 16M24 22v16M28 22l-1 16"/><path d="M14 13h20l-3 28H17Z"/><path stroke-width="2" d="M21 8c-3-3 2-4 0-6M28 8c-3-3 2-4 0-6"/>`,
  maska: `<path fill="#d98b45" d="M5 24C5 7 43 7 43 24Z"/><path stroke="#ffd7a0" d="M15 15c3-2 6-3 9-3"/><path fill="#ffe98a" d="M4 24h40v4c-3 5-6 0-9 1s-4 5-8 2-7 1-10-1-10 1-13-4Z"/><path fill="#e9ad68" d="M6 31c8 3 28 3 36 0 0 11-36 11-36 0Z"/>`,
  vada: `<path fill="#e8ab62" d="M6 20C6 5 42 5 42 20Z"/><path fill="#d9811f" d="M8 20h32c5 0 5 11 0 11H8c-5 0-5-11 0-11Z"/><path stroke="#3f8a5a" stroke-width="3.400" d="M8 21c4 3 7 0 10 1s6 2 9 0 7 2 13-1"/><path fill="#e8ab62" d="M6 31h36c0 11-36 11-36 0Z"/><path fill="#4f9d6b" stroke-width="1.800" d="M34 9c6-5 11-3 11 1-4 0-7 1-9 3Z"/>`,
  filter: `<path fill="#dfe6ee" d="M8 27h32l-4 14H12Z"/><path fill="#f2f6fa" d="M14 9h20l-2 21H16Z"/><ellipse cx="24" cy="10" rx="10" ry="3.500" fill="#8a4a26"/><path stroke="#a9b6c4" stroke-width="2" d="M19 16l1 9M12 33h24"/>`,
  mawa: `<path fill="#c97f3a" d="M10 22h28l-4 19H14Z"/><path d="M17 25l2 13M24 25v13M31 25l-2 13"/><path fill="#eab766" d="M7 22C7 6 41 6 41 22c-5 4-29 4-34 0Z"/><g fill="#fff3dc" stroke-width="1.600"><ellipse cx="18" cy="16" rx="4" ry="2" transform="rotate(-25 18 16)"/><ellipse cx="28" cy="13" rx="4" ry="2" transform="rotate(20 28 13)"/><ellipse cx="32" cy="19" rx="4" ry="2"/></g>`,
  mocha: `<path fill="#fff" d="M9 19h26c0 12-4 19-13 19S9 31 9 19Z"/><path d="M35 22c8-2 8 9-2 8"/><path fill="#fff3f0" d="M9 19c-2-7 5-10 8-7 2-6 11-5 11 0 6-2 10 3 7 7-6 4-20 4-26 0Z"/><path stroke="#552015" d="M15 15l4 3M23 12l3 4M30 15l1 2"/><path fill="#f9c3cb" d="M6 41h32"/>`,
  chai: `<path fill="#d9964f" d="M12 14h24l-4 27H16Z"/><path fill="#f3d2a4" d="M12 14h24l-1 6H13Z"/><path d="M14 27h20M15 33h18"/><path stroke-width="2" d="M20 8c-3-3 2-4 0-6M28 8c-3-3 2-4 0-6"/>`,
  affogato: `<path fill="#dff0f7" d="M9 20h30c0 11-6 15-12 15v5h6M21 40h-6M21 40v-5C15 35 9 31 9 20ZM21 40h6"/><path fill="#6b2a14" d="M11 25h26c-2 7-6 10-13 10s-11-3-13-10Z"/><circle cx="19" cy="17" r="8" fill="#fff3dc"/><circle cx="30" cy="17" r="7.500" fill="#fff3dc"/><path stroke="#552015" d="M17 12c3 1 4 3 4 6"/>`,
  eclair: `<path fill="#e0a55c" d="M5 29c0-9 7-12 19-12s19 3 19 12-7 10-19 10S5 38 5 29Z"/><path fill="#fff0dc" d="M6 30c8 4 28 4 36 0-1 5-35 5-36 0Z"/><path fill="#552015" d="M7 25c1-7 8-9 17-9s16 2 17 9c-4 4-7-1-10 1s-6 2-9 0-10 3-15-1Z"/><path stroke="#ffcf6b" d="M17 20h3M27 20h4"/>`,
  macaron: `<path fill="#f29bb0" d="M7 21C7 5 41 5 41 21Z"/><path fill="#fff0dc" d="M8 21h32v7H8Z"/><path fill="#f29bb0" d="M7 28h34c0 14-34 14-34 0Z"/><path stroke="#ffd3dc" d="M15 15c3-3 6-4 9-4"/>`,
  pie: `<path fill="#e0a55c" d="M5 30h38l-5 10H10Z"/><path fill="#ffe066" d="M6 24h36v6H6Z"/><path fill="#fff8ec" d="M6 25c-2-7 5-10 8-7 0-8 8-9 10-4 3-5 11-3 10 4 5-2 10 2 8 7Z"/><path stroke="#d98443" d="M13 21l2-2M23 17l2-2M33 21l2-2"/>`,
  gateau: `<path fill="#2a2240" d="M8 20h32v19H8Z"/><path fill="#45386b" d="M8 20c0-8 32-8 32 0 0 5-32 5-32 0Z"/><path stroke="#ffcf6b" d="M8 30h32"/><path fill="#ffcf6b" stroke-width="1.600" d="M24 6l2 5 5 1-4 3 1 5-4-3-4 3 1-5-4-3 5-1Z"/><path stroke="#fff" d="M14 35h1M24 35h1M33 35h1"/>`,
  timer: `<circle cx="24" cy="27" r="16" fill="#ffcf6b"/><circle cx="24" cy="27" r="10" fill="#fff"/><path d="M24 27v-7M24 27l4 3M24 11V6M19 6h10"/>`,
  lamp: `<path fill="#ffcf6b" d="M15 7h18l7 17H8Z"/><path d="M24 24v15"/><path fill="#7a1726" d="M14 42c0-5 20-5 20 0Z"/><path d="M32 24v6"/>`,
  basket: `<path d="M12 23C12 3 36 3 36 23"/><path fill="#e89a48" d="M10 22c0-7 9-8 12-2 3-7 14-6 15 2Z"/><path fill="#c98a5c" d="M5 22h38l-5 19H10Z"/><path d="M8 31h32M18 23l2 17M30 23l-2 17"/>`,
  book: `<path fill="#7a1726" d="M10 8h26c2 0 3 1 3 3v29H13c-3 0-4-2-4-4V11c0-2 0-3 1-3Z"/><path fill="#fff" d="M13 34h26v6H13c-4 0-4-6 0-6Z"/><path stroke="#f9c3cb" d="M17 15h14M17 21h9"/>`,
  coin: `<circle cx="24" cy="24" r="18" fill="#ffcf6b"/><circle cx="24" cy="24" r="11" fill="#f2ac3c" stroke-width="2"/><path stroke="#7a4a10" stroke-width="2.400" d="M19 17h11M19 21.500h11M19 17c9 0 9 8.500 1 8.500l7 6.500"/>`,
  star: `<path fill="var(--sf,#ffcf6b)" d="M24 5l6 12 13 2-9.500 9.500L36 42l-12-6-12 6 2.500-13.500L5 19l13-2Z"/>`,
  heart: `<path fill="#e5506a" d="M24 41C10 31 5 25 6 17c1-9 13-11 18-2 5-9 17-7 18 2 1 8-4 14-18 24Z"/>`,
  lock: `<path d="M15 22v-6c0-12 18-12 18 0v6"/><rect x="10" y="22" width="28" height="19" rx="4" fill="#f9c3cb"/>`,
  pause: `<path stroke-width="6" d="M17 13v22M31 13v22"/>`,
  burnt: `<path fill="#3a2f35" d="M7 32c2-14 9-20 17-20s16 7 17 20c-8 7-26 7-34 0Z"/><path d="M16 9c-4-3 2-4 0-7M27 8c-4-3 2-3 0-6"/>`,
  oven: `<rect x="6" y="8" width="36" height="33" rx="5" fill="#f9c3cb"/><rect x="12" y="20" width="24" height="15" rx="3" fill="#552015"/><path d="M14 14h1M21 14h1M28 14h6"/>`,
  chair: `<path fill="#7a1726" d="M12 25V13c0-7 24-7 24 0v12"/><path fill="#a32a3d" d="M6 24c0-5 7-5 7 0v5h22v-5c0-5 7-5 7 0v14H6Z"/><path d="M11 38v4M37 38v4"/>`,
  lights: `<path d="M3 12c10 12 32 12 42 0"/><g fill="#ffcf6b"><circle cx="11" cy="23" r="5"/><circle cx="24" cy="27" r="5"/><circle cx="37" cy="23" r="5"/></g>`,
  plant: `<path fill="#3f8a5a" d="M24 29C10 28 6 18 8 9c10 1 16 8 16 20ZM24 29c0-14 7-21 17-20 1 10-5 19-17 20Z"/><path fill="#e58a9b" d="M13 29h22l-4 14H17Z"/>`,
  cat: `<path fill="#f5e3d2" d="M9 20L10 6l9 6c4-1 7-1 10 0l9-6 1 14c4 14-5 21-15 21S5 34 9 20Z"/><path fill="#c98a5c" d="M10 6l9 6-10 8ZM38 6l-9 6 10 8Z"/><path d="M17 24v2M31 24v2M21 31c2 2 3 0 3-1 0 1 1 3 3 1"/>`,
  record: `<circle cx="24" cy="24" r="18" fill="#2a2230"/><circle cx="24" cy="24" r="7" fill="#e5506a"/><circle cx="24" cy="24" r="1"/><path stroke="#7d6c80" stroke-width="1.600" d="M12 20c2-5 5-8 9-9"/>`,
  flame: `<path fill="#f2803c" d="M24 4c2 9 14 13 14 25 0 9-6 15-14 15s-14-6-14-15c0-6 4-9 6-13 2 3 3 5 5 5 3-5 1-11 3-17Z"/><path fill="#ffcf6b" d="M24 26c4 4 6 7 6 10 0 4-3 6-6 6s-6-2-6-6c0-3 2-6 6-10Z"/>`,
};
const icon = (k, cls = '') => svg(48, 48, ICONS[k] || '', 'ic ' + cls);

/* ---------- people (100 x 140), facing left toward the counter ---------- */
const cap = 'M9 54C2 18 30 7 52 8c28 0 45 20 39 47-5-6-9-13-11-21-3 5-6 8-10 10-2-5-4-8-6-12-4 6-9 10-15 12 0-5-1-8-2-12-5 7-11 11-18 13l-1-8C18 42 13 47 9 54Z';
const HAIR = {
  short: c => ['', `<path fill="${c}" d="${cap}"/>`],
  bob: c => [`<path fill="${c}" d="M8 50C4 10 96 4 94 52c0 16 0 24-4 34-24 6-56 6-80 0-3-10-3-22-2-36Z"/>`, `<path fill="${c}" d="${cap}"/>`],
  long: c => [`<path fill="${c}" d="M8 50C4 8 96 4 95 52c0 26 4 44-4 66-10 4-16 0-20-6H28c-6 8-14 8-19 5-5-22-2-44-1-67Z"/>`, `<path fill="${c}" d="${cap}"/>`],
  bun: c => [`<circle cx="62" cy="9" r="13" fill="${c}"/>`, `<path fill="${c}" d="${cap}"/><path stroke="#ffffff55" d="M30 17c8-4 16-5 24-4"/>`],
  pony: c => [`<path fill="${c}" d="M84 30c22 4 18 40 8 60-10-8-16-30-18-46Z"/>`, `<path fill="${c}" d="${cap}"/>`],
  curls: c => [`<g fill="${c}"><circle cx="12" cy="42" r="13"/><circle cx="90" cy="42" r="14"/><circle cx="92" cy="62" r="12"/><circle cx="10" cy="62" r="10"/></g>`,
    `<g fill="${c}"><circle cx="18" cy="26" r="13"/><circle cx="84" cy="26" r="14"/><circle cx="34" cy="16" r="14"/><circle cx="68" cy="14" r="15"/><circle cx="51" cy="13" r="14"/></g><path fill="${c}" stroke="none" d="M18 18h66v16c-20-9-46-9-66 0Z"/><path d="M17 35c6 3 9 0 11-3 5 5 11 3 13-1 5 5 12 4 15 0 5 5 12 3 14 0 4 4 9 4 13 1"/>`],
  hijab: c => [`<path fill="${c}" d="M6 52C2 6 98 4 95 54c0 20-6 34-16 42H22C11 86 7 70 6 52Z"/>`, ''],
  beanie: c => [`<path fill="#3a2320" d="M10 48c-2 14 0 24 4 32l12-6V48ZM76 48v26l12 6c4-8 6-18 4-32Z"/>`, `<path fill="${c}" d="M12 36C12 2 90 0 90 36Z"/><path fill="${c}" d="M9 34c26-9 58-9 84 0v10c-28-8-56-8-84 0Z"/><circle cx="52" cy="5" r="6" fill="#fff"/>`],
  bald: c => [`<g fill="${c}"><circle cx="90" cy="50" r="10"/><circle cx="11" cy="50" r="8"/></g>`, `<path fill="${c}" d="M40 64c-8-5-20-2-22 4 8 2 16 2 22-1 6 3 14 3 20 1-2-6-13-9-20-4Z"/><path stroke="#ffffffaa" d="M58 20c6 1 11 4 14 8"/>`],
};
function person(l, extra = '') {
  const [back, front] = HAIR[l.style](l.hair);
  const hij = l.style === 'hijab';
  const head = hij ? `<ellipse cx="45" cy="54" rx="34" ry="29" fill="${l.skin}"/>` : `<ellipse cx="50" cy="50" rx="41" ry="34" fill="${l.skin}"/>`;
  return svg(100, 140, `
    <ellipse cx="50" cy="133" rx="32" ry="6" fill="#00000030" stroke="none"/>
    ${back}
    <path fill="${l.pants || '#2a2230'}" d="M34 116h32v14H53v-6h-6v6H34Z"/>
    <path fill="${l.shoe || '#7a1726'}" d="M28 133c0-7 19-7 19 0ZM51 133c0-7 19-7 19 0Z"/>
    <path fill="${l.top}" d="M31 82c-7 14-8 28-3 39 14 4 30 4 44 0 5-11 4-25-3-39Z"/>
    <path fill="${l.trim || '#fff'}" d="M${l.apron ? '36 92h28v28c-9 2-19 2-28 0Z' : '28 108c14 4 30 4 44 0l-1 7c-14 4-28 4-42 0Z'}"/>
    <path fill="${l.top}" d="M30 86c-10 5-15 16-13 24 2 5 9 4 11-1ZM70 86c10 5 15 16 13 24-2 5-9 4-11-1Z"/>
    ${head}
    <g fill="#ff8fa055" stroke="none"><ellipse cx="18" cy="63" rx="6" ry="4"/><ellipse cx="62" cy="64" rx="7" ry="4"/></g>
    <g class="eyes" fill="${INK}" stroke="none"><ellipse cx="25" cy="54" rx="4.500" ry="6.500"/><ellipse cx="51" cy="54" rx="5" ry="7"/></g>
    <g fill="#fff" stroke="none"><circle cx="24" cy="51" r="1.700"/><circle cx="50" cy="51" r="1.900"/></g>
    ${l.glasses ? '<g fill="#ffffff33"><circle cx="24" cy="54" r="11"/><circle cx="52" cy="54" r="12"/><path d="M35 53h5M64 52l20-3"/></g>' : ''}
    <path class="m-n" d="M34 71h7"/><path class="m-h" fill="#7a1726" d="M31 68c3 10 13 9 15 0Z"/><g class="m-a"><path d="M32 74c3-5 9-5 12 0M18 43l10 4M46 47l11-4"/></g>
    ${front}${extra}`, 'person');
}
const HELD_BOOK = `<path fill="#7a1726" d="M14 94l34 6 34-6v24l-34 6-34-6Z"/><path fill="#fff" d="M18 91c12-2 24 0 30 6 6-6 18-8 30-6v22c-12-2-24 0-30 5-6-5-18-7-30-5Z"/><path d="M48 97v21"/>`;

/* ---------- kitchen equipment (100 x 92) ---------- */
const ovenArt = c => svg(100, 92, `
  <rect x="5" y="5" width="90" height="80" rx="11" fill="${c}"/><path fill="#00000022" stroke="none" d="M84 6c7 0 10 4 10 10v59c0 6-4 9-10 9Z"/>
  <path d="M5 26h90"/><g fill="#fff"><circle cx="20" cy="16" r="5"/><circle cx="36" cy="16" r="5"/></g><path d="M20 16v-4M36 16l3-3"/><rect x="56" y="11" width="28" height="9" rx="3" fill="#17101a"/><path class="led" stroke-width="3" d="M61 15.500h18"/>
  <rect class="glass" x="14" y="37" width="72" height="40" rx="7"/><path stroke-width="4" d="M26 32h48"/><path stroke="#ffffff44" d="M22 48l8-7"/><path stroke="#ffffff55" stroke-width="2" d="M17 70h66"/>`);
const machineArt = () => svg(100, 92, `
  <path fill="#0b4a80" d="M12 20c0-9 5-14 13-14h50c8 0 13 5 13 14v10H12Z"/><path fill="#02315c" d="M18 30h64v44H18Z"/><path fill="#dfe6ee" d="M8 74h84v11H8Z"/><path d="M16 79h68"/>
  <circle cx="28" cy="18" r="6" fill="#fff"/><path d="M28 18l3-3"/><path class="led" stroke-width="3.500" d="M62 18h14"/>
  <path fill="#dfe6ee" d="M36 30h28v8H36Z"/><path fill="#552015" d="M64 32h20v5H64Z"/><path class="pour" stroke="#6b2a14" stroke-width="4" d="M45 40v16M55 40v16"/>
  <path fill="#ffecef" d="M30 6V2h40v4"/>`);

/* ---------- rooms ---------- */
function shelf(x, y, w, rows, seed) {
  const cs = ['#7a1726', '#f9c3cb', '#e58a9b', '#ffecef', '#c9543f', '#2f6ea8', '#ffcf6b', '#a32a3d'];
  let s = seed, r = () => (s = (s * 16807) % 2147483647) / 2147483647, o = `<rect x="${x}" y="${y}" width="${w}" height="${rows * 42 + 6}" fill="#3a140d"/>`;
  for (let i = 0; i < rows; i++) {
    const by = y + 42 * (i + 1);
    for (let bx = x + 5; bx < x + w - 12;) {
      const bw = 6 + r() * 6, bh = 21 + r() * 12;
      if (r() > .1) o += `<rect x="${bx.toFixed(1)}" y="${(by - bh).toFixed(1)}" width="${bw.toFixed(1)}" height="${bh.toFixed(1)}" fill="${cs[r() * cs.length | 0]}" stroke-width="1.500"/>`;
      bx += bw;
    }
    o += `<rect x="${x - 2}" y="${by}" width="${w + 4}" height="6" fill="#7d3a22"/>`;
  }
  return o;
}
const roomSvg = (w, h, body, al = 'xMidYMax') =>
  `<svg class="room" viewBox="0 0 ${w} ${h}" preserveAspectRatio="${al} slice" aria-hidden="true" fill="none" stroke="${INK}" stroke-width="2.600" stroke-linejoin="round" stroke-linecap="round">${body}</svg>`;

/* ---------- things that come and go: weekly moods, upgrades, ranks ---------- */
const rain = (x, y, w, h, n) => `<g class="u-rain" stroke="#dff0ff" stroke-width="2"><svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${Array.from({ length: n }, (_, i) => `<path class="drop" style="animation-delay:-${(i * .37 % 1).toFixed(2)}s" d="M${(i * 37 % w) + 6} ${-16}l-4 13"/>`).join('')}</svg></g>`;
const bunting = (y, dip) => { const cs = ['#e5506a', '#ffcf6b', '#2f6ea8', '#fff', '#3f8a5a']; let o = ''; for (let i = 0; i < 16; i++) { const x = i * 26 - 4, t = (x % 134) / 134, d = y + dip * 4 * t * (1 - t); o += `<path fill="${cs[i % 5]}" d="M${x} ${d.toFixed(1)}h20l-10 19Z"/>`; } for (let i = 0; i < 46; i++) { const x = i * 9 - 4, t = (x % 67) / 67, d = y + 22 + dip * 3 * t * (1 - t); o += `<circle cx="${x}" cy="${d.toFixed(1)}" r="5" stroke-width="1.400" fill="${i % 3 ? '#f28c28' : '#ffcf3f'}"/>`; } return `<g class="u-fest" stroke-width="2">${o}</g>`; };
const sconce = x => `<g class="u-lamp"><circle class="halo" cx="${x}" cy="84" r="30" fill="#ffdf8a" stroke="none"/><path stroke-width="3" d="M${x} 92v12"/><path fill="#ffcf6b" d="M${x - 6} 74h12l5 18h-22Z"/><circle cx="${x}" cy="106" r="3.500" fill="#7a1726"/></g>`;
const pile = (x, y, cs) => cs.map((c, i) => `<rect x="${x + (i % 2 ? 3 : 0)}" y="${y - 9 * (i + 1)}" width="${34 - i * 2}" height="9" rx="1.500" fill="${c}"/>`).join('');

const loftArt = () => roomSvg(400, 230, `
  <rect x="-300" y="-300" width="1000" height="540" fill="#0b4070" stroke="none"/>
  <path stroke="#ffffff10" stroke-width="10" d="M130 -50v280M165 -50v280M200 -50v280M235 -50v280M270 -50v280"/>
  ${shelf(-130, 34, 122, 4, 91)}${shelf(2, 34, 116, 4, 77)}${shelf(284, 34, 116, 4, 1234)}${shelf(410, 34, 122, 4, 555)}
  <path class="sky" d="M150 138V84c0-66 100-66 100 0v54Z"/>
  <g class="moon" stroke="none"><circle cx="222" cy="68" r="11" fill="#fff3cf"/><g fill="#fff"><circle cx="172" cy="74" r="1.600"/><circle cx="188" cy="54" r="1.400"/><circle cx="208" cy="98" r="1.500"/><circle cx="166" cy="104" r="1.300"/></g></g>
  <g stroke="none"><path fill="#02315c" class="town" d="M152 128v-14h8v-8h9v10h8v-18h9v14h12v-10h9v13h8v-7h34v20Z"/><path fill="#2f6f9c" d="M152 126h96v12h-96Z"/></g>
  <g stroke="#eef6fb" stroke-width="1.300"><path stroke-width="2.200" d="M152 124h40M166 130l5-38 5 38"/><path d="M171 94l-18 30M171 98l-11 26M171 94l18 30M171 98l11 26"/></g>
  <g stroke-width="1.500"><path fill="#d8a673" d="M213 128v-26h5v-5h3v5h13v-5h3v5h6v26h-10v-13c0-9-10-9-10 0v13Z"/><path d="M213 107h30"/></g>
  ${rain(152, 42, 96, 94, 16)}<path d="M150 138V84c0-66 100-66 100 0v54ZM200 35v103M150 92h100"/><path fill="#7d3a22" d="M142 138h116v8H142Z"/>
  <path fill="#a32a3d" d="M140 32c18-8 24 2 22 24-2 30-8 50-20 74-8-30-9-70-2-98ZM260 32c-18-8-24 2-22 24 2 30 8 50 20 74 8-30 9-70 2-98Z"/>
  <path fill="#7d3a22" d="M-300 208h1000v40h-1000Z"/><path stroke="#552015" d="M-300 219h1000"/>
  <ellipse cx="200" cy="214" rx="112" ry="9" fill="#e58a9b"/>
  <g class="u-slow" stroke="none"><path class="beam" fill="#fff3b8" d="M152 60L196 42 150 214H20ZM204 42l44 18 132 154H230Z"/></g>
  ${sconce(129)}${sconce(271)}
  <g class="u-exam">${pile(8, 210, ['#2f6ea8', '#c9543f', '#ffcf6b', '#3f8a5a', '#e58a9b'])}${pile(354, 210, ['#7a1726', '#ffcf6b', '#2aa198', '#8a4fa0'])}<path fill="#fff" d="M352 162l26-5 4 15-26 5Z"/><path stroke-width="1.600" d="M358 165l14-3M359 169l14-3"/></g>
  <g class="u-lights" transform="translate(0 26)"><path d="M-10 20C60 46 100 46 140 22s90 26 130 2 90 18 140-4"/><g fill="#ffdf8a">${[20, 52, 84, 116, 162, 200, 238, 286, 322, 360].map((x, i) => `<circle class="bulb" cx="${x}" cy="${[33, 39, 39, 34, 32, 38, 38, 27, 28, 30][i]}" r="5.500"/>`).join('')}</g></g>
  <g class="u-plants"><path fill="#3f8a5a" d="M129 192c-18-6-22-22-20-36 12 2 20 16 20 36ZM129 192c-2-18 6-30 17-36 4 16-4 30-17 36ZM129 192c-7-16-6-32 0-46 7 14 7 30 0 46Z"/><path fill="#e58a9b" d="M116 190h27l-4 20h-19Z"/></g>
  <g class="u-record"><path fill="#552015" d="M262 176h36v32h-36Z"/><path fill="#ffcf6b" d="M279 170c-2-14-6-20-16-26 14-8 30-4 34 4-6 6-10 12-12 22Z"/><ellipse cx="280" cy="176" rx="15" ry="4" fill="#2a2230"/></g>
  <g class="u-cat"><path fill="#f5e3d2" d="M176 137c-4-16 4-20 8-20l-2-13 7 5h8l7-5-1 15c8 4 10 12 8 18Z"/><path fill="#c98a5c" d="M182 104l7 5-6 7ZM204 104l-7 5 6 7Z"/><path d="M189 117v1M198 117v1M192 122c2 2 3 0 3 0M210 134c14 4 14 14 8 18"/></g>`);

const shopArt = () => roomSvg(400, 240, `
  <rect x="-300" y="-300" width="1000" height="600" fill="#ffdfe3" stroke="none"/>
  <g stroke="#f9c3cb" stroke-width="2"><path d="${Array.from({ length: 12 }, (_, i) => `M-300 ${-40 + i * 20}h1000`).join('')}"/><path d="${Array.from({ length: 40 }, (_, i) => `M${-200 + i * 20} ${i % 2 ? -40 : -40}v200`).join('')}"/></g>
  <path fill="#a32a3d" d="M-300 146h1000v46h-1000Z"/><path fill="#7a1726" d="M-300 140h1000v9h-1000Z"/><path stroke="#7a1726" d="${Array.from({ length: 26 }, (_, i) => `M${-200 + i * 32} 152v38`).join('')}"/>
  <path fill="#f4b3bd" d="M-300 192h1000v60h-1000Z"/><g fill="#ffecef" stroke="none">${Array.from({ length: 13 }, (_, i) => `<path d="M${-120 + i * 50} 193h25l-4 20h-26ZM${-150 + i * 50} 213h26l-5 30h-28Z"/>`).join('')}</g><path d="M-300 192h1000"/>
  <g><path fill="#552015" d="M14 26h92v8H14Z"/><path fill="#ffcf6b" d="M22 10h14v16H22Z"/><path fill="#e5506a" d="M42 6h14v20H42Z"/><path fill="#fff" d="M62 12h14v14H62Z"/><path fill="#f5e3d2" d="M82 8h15v18H82Z"/><path d="M20 10h18M40 6h18M60 12h18M80 8h19"/></g>
  ${bunting(-2, 9)}
  <g class="u-basket"><path d="M22 52C22 30 52 30 52 52M37 34v3"/><path fill="#e89a48" d="M20 53c0-7 9-8 13-2 3-7 17-6 18 2Z"/><path fill="#c98a5c" d="M17 53h40l-5 18H22Z"/><path d="M20 62h34"/></g>
  <g class="u-timer"><path d="M80 34v8"/><circle cx="80" cy="56" r="14" fill="#ffcf6b"/><circle cx="80" cy="56" r="9" fill="#fff"/><path d="M80 56v-6M80 56l4 3"/></g>
  <g stroke-width="2">${[5, 6, 7, 8].map((r, i) => `<path class="u-r${r}" fill="#ffcf6b" transform="translate(${321 + i * 16} 20) scale(.34)" d="M24 5l6 12 13 2-9.500 9.500L36 42l-12-6-12 6 2.500-13.500L5 19l13-2Z"/>`).join('')}</g>
  <path class="u-r8" fill="#ffcf6b" d="M-300 139h1000v10h-1000Z"/>
  <g><path fill="#02315c" d="M334 190V52c0-8 4-12 12-12h46c8 0 12 4 12 12v138Z"/><path fill="#bfe0f2" class="sky" d="M344 118V60c0-6 3-9 8-9h34c6 0 9 3 9 9v58Z"/>${rain(345, 53, 48, 64, 8)}<path d="M344 86h51M370 51v67"/><circle cx="342" cy="138" r="4" fill="#ffcf6b"/></g>
  <g class="u-rain"><g fill="#9fd0ea" stroke="none" opacity=".8"><ellipse cx="330" cy="222" rx="34" ry="6"/><ellipse cx="205" cy="230" rx="24" ry="4"/></g><path fill="#e5506a" d="M312 176l8-52 8 52Z"/><path d="M320 124v-12c0-7 9-7 9 0"/><path fill="#8d8792" d="M308 164h25l-3 34h-19Z"/></g>`);

const awning = () => {
  let o = '<svg class="awn" viewBox="0 0 400 46" preserveAspectRatio="none" aria-hidden="true" stroke="#17101a" stroke-width="2.600">';
  for (let i = 0; i < 10; i++) o += `<path fill="${i % 2 ? '#ffecef' : '#02315c'}" d="M${i * 40} 0h40v28c0 20-40 20-40 0Z"/>`;
  return o + '</svg>';
};
