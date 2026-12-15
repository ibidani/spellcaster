// The body bounces separately from the wheels. All art is drawn in local coordinates.
(() => {
const fox = `
  <path fill="#fe524a" d="M83 63Q60 41 37 48L13 36 24 56 3 58Q28 80 76 75Z"/>
  <path fill="#ff942b" d="M78 62Q59 51 30 55L51 62 38 65 78 69Z" stroke="none"/>
  <path fill="#ff8a29" d="M86 25L98 4Q110 5 115 28L114 44Z"/>
  <path fill="#ff8b29" d="M62 41Q55 13 62 6Q76 8 88 20Q115 15 126 46L137 51Q143 69 111 73L79 71 59 58 65 56 54 46Z"/>
  <path fill="#ac3d39" d="M68 16L78 27 70 34Z" stroke="none"/>
  <path fill="#ffedc4" stroke="none" d="M65 54L76 54Q84 41 101 55Q108 46 125 49L135 53Q136 68 108 71L82 68Z"/>
  <path fill="#fff2be" d="M119 54Q111 69 100 58" stroke-width="2.7"/>
  <path fill="#18193c" d="M126 49Q133 44 138 50L135 55Q129 56 126 49Z"/>
  <path d="M65 39L88 39" stroke-width="10"/>
  <path d="M68 39H89" stroke="#ff5253" stroke-width="5"/>
  <path fill="#ffcf31" d="M91 30H119Q129 30 130 39Q131 48 120 48H112Q110 54 98 54Q85 54 84 42Q82 31 91 30Z"/>
  <path d="M94 36H120Q125 35 125 41Q125 44 121 44H109Q105 51 98 49Q90 48 90 42Q90 36 94 36Z" fill="#205079" stroke-width="2"/>
  <path d="M101 37L95 45M106 37L103 41M120 38L117 42" stroke="#65f6ff" stroke-width="2.8"/>
  <path d="M66 62Q80 69 108 70L103 83 67 78Z" fill="#ff4138"/>
  <path d="M97 78Q111 65 126 72L134 81 125 90H88Z" fill="#ffd051"/>
`;
const bot = `
 <path d="M76 30L68 12"/><circle cx="67" cy="10" r="6" fill="#67ffbf"/>
 <g transform="rotate(-4 94 43)">
  <rect x="57" y="20" width="76" height="52" rx="19" fill="#9957ff"/>
  <path d="M68 30Q72 24 94 25" fill="none" stroke="#dbbbff"/>
  <rect x="79" y="31" width="54" height="32" rx="12" fill="#1c1740"/>
  <g stroke="#63ffdf" stroke-width="6"><path d="M96 42V50M121 42V50"/></g>
  <path d="M103 52Q108 57 113 52" fill="none" stroke="#63ffdf" stroke-width="2.5"/>
  <rect x="52" y="36" width="16" height="22" rx="7" fill="#7940ce"/>
  <path d="M59 45V50" stroke="#c9a6fe" stroke-width="3"/>
 </g>
 <path d="M81 72L77 86H125L120 70Z" fill="#8551e7"/>
 <ellipse cx="123" cy="76" rx="10" ry="8" fill="#a889ff"/>
`;
window.kart = rival => {
 const paint = rival ? '#9358ff' : '#ff4841', dark = rival ? '#6136be' : '#c92739', decal = rival ? '#54ffef' : '#ffdf54';
 const wheel = (x,y,r) => `<g transform="translate(${x} ${y})"><circle r="${r}" fill="#2c2545"/><path d="M-14 -6Q-8 -18 6 -14" fill="none" stroke="#554f70" stroke-width="3"/><circle r="11" fill="${decal}"/><g class="spokes"><path d="M0 -9V9M-9 0H9" stroke="${dark}" stroke-width="3"/></g><circle r="4" fill="#faf6ff" stroke-width="2"/></g>`;
 return `<svg viewBox="0 0 202 128" aria-hidden="true" fill="${paint}" stroke="#211b3e" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">
   <ellipse cx="105" cy="118" rx="90" ry="8" fill="#21193e" opacity=".4" stroke="none"/>
   <g class="suspension">
    <path d="M28 94L18 65H30L46 88Z" fill="#686485"/>
    <path d="M15 71L9 62H42L45 71Z"/>
    <path fill="#514268" d="M41 75L42 59H58L76 87Z"/>
    ${rival ? bot : fox}
    <path d="M129 85L137 65" stroke-width="6"/>
    <path d="M130 64L144 70" stroke-width="6"/>
    <path fill="#75748d" d="M15 88H46V105H19Z"/>
    <path d="M34 88Q54 65 85 79L114 83 141 72Q176 71 186 91L197 96 191 107H38Z"/>
    <path fill="${dark}" stroke="none" d="M53 88L88 96 137 92 172 90 190 98 187 104H54Z"/>
    <path d="M140 80Q159 75 169 82" fill="none" stroke="white" stroke-width="3"/>
    <path d="M25 100L76 98 89 104H184L196 99 195 109H36Z" fill="${decal}"/>
    <path d="M99 82L122 82 112 90H124L97 104 103 94H89Z" fill="${decal}" stroke-width="2"/>
    <path d="M171 84Q182 84 185 93H177Z" fill="#fffed4" stroke-width="2"/>
   </g>
   ${wheel(59,100,21)}${wheel(157,102,19)}
 </svg>`;
};
})();
