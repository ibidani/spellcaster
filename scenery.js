// Hand-drawn vector scenery. Wide horizons crop at the edges on phones.
// The karts travel independently of the background, so the score stays legible.
(() => {
const clouds = `<g fill="#fff" opacity=".86">
  <path d="M-48 85 Q-23 49 34 66C22 30 96 16 115 56Q151 42 178 75H211Q233 75 241 85Z"/>
  <path d="M610 82H673Q686 61 726 66Q746 29 777 45Q791 10 830 22Q864 26 875 54Q932 44 939 75L1034 82Z"/>
  <path d="M284 44H433C420 33 394 39 381 34Q354 8 337 36Q302 33 284 44Z"/>
</g>`;
const palm = `<g id="palm">
 <path fill="#703857" d="M-24 150Q17 65 0 0L8 0Q28 66 0 157Z"/>
 <path fill="#bc6455" d="M-18 145Q18 61 2 1L5 0Q26 76-12 148"/>
 <path fill="#13695f" d="M0 0Q-37-51-86-11L-54-18 -60-8 -33-11 -38-2Q-65 1-68 42L-44 21 -42 30 -25 15 -26 26 1 5Q-21 28-5 60L4 38 8 43 10 14 29 38 29 28 51 48Q51 19 22 3L51 11 46 3 88 14Q68-32 10-10L31-29 32-37 55-48Q18-56 0 0Z"/>
 <path fill="#36c47c" d="M-81-12Q-28-42 0 0Q-36-25-81-12M-63 35Q-55-5 1 2Q-40 7-63 35M10-5Q59-31 84 11Q51-14 10-5M7-11Q16-46 49-47Q28-40 7-11M12 5Q44 14 48 41Q34 17 12 5"/>
</g>`;
const bay = `
 <rect width="1000" height="240" fill="url(#aqua)"/>
 <circle cx="694" cy="84" r="78" fill="#fff6b2" opacity=".23"/><circle cx="694" cy="84" r="57" fill="#fff5a4"/>
 ${clouds}
 <path fill="#69cfc3" d="M0 163L54 105Q67 88 84 106L112 130 153 83Q170 62 190 88L239 144 266 117Q280 103 295 115L337 159H738L831 111 866 139 900 94 1000 143V178H0Z"/>
 <path fill="#32ada9" d="M0 158Q62 111 104 135Q161 123 176 145Q219 134 303 164L766 169Q842 120 899 134Q943 78 1000 113V190H0Z"/>
 <rect y="157" width="1000" height="83" fill="#139dcf"/>
 <path d="M0 176H1000V240H0Z" fill="#29cce2"/>
 <path d="M0 204L1000 193V240H0Z" fill="#77f5e1"/>
 <path d="M0 186L172 182 122 187M256 173L321 168 349 173M548 195L710 189 740 195M641 164H750L696 167M589 180H797L674 185M793 172H910L810 176" fill="#d5fff8"/>
 <path d="M0 195Q214 181 409 213Q631 228 1000 196V240H0Z" fill="#fffad2"/>
 <path d="M0 200Q214 189 409 219Q631 237 1000 202V240H0Z" fill="#ffc36b"/>
 <g fill="#ffffff"><path d="M589 177H543L582 121V177M590 129L617 177H590Z"/><path d="M395 164H364L392 125V164M397 130L420 164H397Z"/></g>
 <path d="M590 129L617 177H590Z" fill="#ff6760"/><path d="M536 179H621L610 187H552ZM360 166H423L413 172H370" fill="#284168"/>
 <g stroke="#216486" stroke-width="3.5" fill="none" stroke-linecap="round"><path d="M232 58q13-4 21 5q4-12 15-13M289 83q13-4 21 5q4-12 15-13M852 85q9-3 15 4q3-9 10-10"/></g>
 <use href="#palm" transform="translate(90 59) rotate(-9) scale(1.25)"/>
 <use href="#palm" transform="translate(188 128) rotate(14) scale(.68)"/>
 <use href="#palm" transform="translate(910 66) rotate(9) scale(-1.2 1.2)"/>
 <use href="#palm" transform="translate(815 135) rotate(-11) scale(-.62 .62)"/>
 <path fill="#167964" d="M0 188L28 213 16 192 61 218Q46 190 80 210L95 188 102 218 120 206 117 218 187 215 202 235H0ZM1000 180L961 209 964 185 943 211 917 195 924 213 890 207 895 223 822 216 787 235H1000Z"/>
`;
const cactus = `<g id="cactus" stroke="#4a2a53" stroke-linecap="round" fill="none"><path d="M0 0V-85" stroke-width="18"/><path d="M0 -25Q-24 -25 -24 -40V-58M0 -46Q23 -46 23 -58V-71" stroke-width="11"/></g>`;
const mesa = `
 <rect width="1000" height="240" fill="url(#dusk)"/>
 <circle cx="600" cy="128" r="97" fill="#fff3a5"/>
 <path d="M440 118H765M440 141H765M440 164H765" stroke="#ffb660" stroke-width="6"/>
 <g opacity=".5">${clouds}</g>
 <path d="M0 150L150 78 211 131 308 76 404 133 422 118 539 168 692 107 722 127 803 74 1000 180V240H0" fill="#df6963"/>
 <path d="M0 75H77L93 96 120 112 135 144 232 173 269 151 288 84 303 79 310 51H353L369 87 389 88 395 142 458 174 771 168 829 84 874 61 1000 53V240H0" fill="#b34458"/>
 <path d="M351 55L333 69 332 131 307 160 378 137 371 98ZM820 141L867 79 952 60 908 127" fill="#f47b51"/>
 <path fill="#672e57" d="M0 34L106 39 108 81 132 88 152 141 192 154 279 193 626 204 749 163 774 109 818 109 834 154 917 142 944 66 1000 47V240H0Z"/>
 <path d="M0 189Q176 171 433 198L1000 186V240H0" fill="#ff8c47"/>
 <path d="M0 203Q367 176 735 222L1000 196V240H0Z" fill="#ad4051"/>
 <use href="#cactus" transform="translate(193 233) scale(1.32)"/><use href="#cactus" transform="translate(240 235) scale(.6)"/><use href="#cactus" transform="translate(741 226) scale(.9)"/><use href="#cactus" transform="translate(881 229) scale(1.6)"/>
`;
const city = `
 <rect width="1000" height="240" fill="url(#night)"/>
 <circle cx="694" cy="83" r="53" fill="#7af4ff"/><circle cx="710" cy="66" r="50" fill="#4b3d9c"/>
 ${Array.from({length:42},(_,i)=>`<circle cx="${(i*151)%994}" cy="${(i*67)%111}" fill="white" r="${i%3===0?2:1}"/>`).join('')}
 ${Array.from({length:25},(_,i)=>{
   const height = (i*91)%118+42;
   return `<g transform="translate(${42*i-15} ${230-height})"><path d="M18 0v-22" stroke="#301b68" stroke-width="4"/><rect width="49" height="${height}" fill="#352075"/><rect width="38" height="${height}" fill="url(#windows)"/><path d="M0 0h45" stroke="${i%2?'#ff71c8':'#57feeb'}" stroke-width="4"/></g>`;
 }).join('')}
 <path d="M0 220Q114 118 170 93Q305 206 442 208T800 76Q906 180 1000 212" fill="none" stroke="#fd79c7" stroke-width="5"/>
 <path d="M170 235V78M800 235V62M0 207H1000" stroke="#211854" stroke-width="19"/>
 <path d="M0 202H1000" stroke="#50faff" stroke-width="4"/>
`;
const grad = (name,a,b) => `<linearGradient id="${name}" x2="0" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
window.scenery = index => `<svg viewBox="0 0 1000 230" preserveAspectRatio="xMidYMax slice" width="100%" height="100%" aria-hidden="true"><defs>
 ${grad('aqua','#28b8f6','#c1fbf8')}${grad('dusk','#f34c84','#ffdb6b')}${grad('night','#251b64','#ae5bff')}
 <pattern id="windows" patternUnits="userSpaceOnUse" width="18" height="32"><path fill="#29bed6" d="M4 4h6v6H4zM13 20h5v7h-5z"/><path fill="#c069e8" d="M4 20h6v7H4z"/></pattern>${palm}${cactus}
 </defs>${[bay,mesa,city][index]}</svg>`;
})();
