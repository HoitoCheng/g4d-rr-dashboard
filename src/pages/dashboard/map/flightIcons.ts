import L from "leaflet";
import "./flight.css";

function symbol(name: string, size: number, html: string) {
  return L.divIcon({
    className: "flight-symbol " + name,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    html,
  });
}

const rotors = [[14,14],[50,14],[14,50],[50,50]].map(([x,y]) => `
  <g transform="translate(${x} ${y})">
    <circle r="12" fill="#24363c" fill-opacity=".33" stroke="white"/>
    <path class="propeller" d="M-11 0 Q-6 -4 0 0 Q6 4 11 0 Q6 -4 0 0 Q-6 4 -11 0" fill="white"/>
    <circle r="3" fill="#152e38"/>
  </g>`).join("");

export const aircraft = symbol("aircraft", 56, `
  <svg viewBox="0 0 64 64" fill="none">
    <path d="M14 14L50 50M14 50L50 14" stroke="white" stroke-width="8"/>
    <path d="M14 14L50 50M14 50L50 14" stroke="#173641" stroke-width="5"/>
    ${rotors}
    <path d="M32 8l-6 8h12z" fill="#f05c16" stroke="white" stroke-width="1.5"/>
    <rect x="23" y="18" width="18" height="30" rx="7" fill="#183743" stroke="white" stroke-width="2"/>
    <rect x="26" y="21" width="12" height="14" rx="3" fill="#ef6019"/>
    <path d="M28 28h8m-4-4v8" stroke="white" stroke-width="2"/>
    <path d="M28 42h8" stroke="#69e4c9" stroke-width="3"/>
  </svg>`);

export const base = symbol("flight-base", 28, "H");
export const destination = symbol("flight-target", 44, `
  <svg viewBox="0 0 44 44" stroke="#c63731" stroke-width="2.5" fill="none">
    <circle cx="22" cy="22" r="15"/>
    <path d="M22 1v9m0 24v9M1 22h9m24 0h9"/>
  </svg>`);

export const sweep = symbol("flight-sweep", 152, "<div></div>");
export const delivery = symbol("flight-drop", 48, `
  <svg viewBox="0 0 48 48" stroke="#193743" stroke-width="1.6" fill="white">
    <path d="M4 21L21 36M44 21L27 36M16 21L23 36M32 21L25 36"/>
    <path d="M4 21a20 18 0 0 1 40 0Q38 17 32 21Q24 17 16 21Q10 17 4 21Z"/>
    <path d="M16 21Q17 3 24 3Q31 3 32 21Q24 17 16 21Z" fill="#f57529"/>
    <rect x="16" y="33" width="16" height="13" rx="2" fill="#d74b10"/>
    <path d="M20 39.5h8m-4-4v8" stroke="white" stroke-width="2"/>
  </svg>`);
export const confirmed = symbol("flight-confirmed", 30,
  '<svg viewBox="0 0 30 30"><path d="M7 15l5 5 11-11" fill="none" stroke="white" stroke-width="3"/></svg>');
