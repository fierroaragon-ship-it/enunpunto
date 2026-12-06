export const symbol = `<svg viewBox="0 0 400 400" aria-hidden="true" class="symbol">
  <defs><linearGradient id="iris" x2="1" y2="1"><stop stop-color="#a0f4ff"/><stop offset="1" stop-color="#178ee4"/></linearGradient></defs>
  <circle class="pupil" cx="200" cy="200" r="35" fill="#071b3b"/>
  <path class="iris" d="M200 125a75 75 0 1 1 0 150 75 75 0 0 1 0-150m0 36a39 39 0 1 0 0 78 39 39 0 0 0 0-78" fill="url(#iris)" fill-rule="evenodd"/>
  <path class="blade upper" d="M99 178C118 96 217 62 289 108c35 22 56 56 62 93h-48c-3-36-23-65-54-82-49-27-120-9-150 59Z" fill="#101e3b"/>
  <path class="blade lower" d="M301 222c-19 82-118 116-190 70-35-22-56-56-62-93h48c3 36 23 65 54 82 49 27 120 9 150-59Z" fill="#15549e"/>
  <circle class="glint" cx="173" cy="179" r="15" fill="#fff"/>
</svg>`;

export function map(technical = false, planned = true) {
  const accessPoints = planned ? [[130,104],[342,178],[459,66]] : [[130,104]];
  const route = 'M130 104Q210 200 342 178T459 66';
  const id = (technical ? 'tech' : 'simple') + (planned ? '-planned' : '-baseline');
  return `<svg class="map" viewBox="0 0 550 304" aria-hidden="true">
    <defs>
      <clipPath id="plan-${id}"><path d="M25 25H525V228H413V278H25Z"/></clipPath>
      <radialGradient id="coverage-${id}"><stop stop-color="#c2f8ff"/><stop offset=".2" stop-color="#55ecce"/><stop offset=".45" stop-color="#138cc7"/><stop offset=".72" stop-color="#453ac0" stop-opacity=".55"/><stop offset="1" stop-color="#453ac0" stop-opacity="0"/></radialGradient>
      <pattern id="grid-${id}" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="#a1dafa" stroke-opacity=".24"/></pattern>
    </defs>
    <g class="rf-coverage" clip-path="url(#plan-${id})">
      <rect width="550" height="304" fill="#121c49"/>
      <ellipse cx="130" cy="104" rx="${planned ? 176 : 184}" ry="${planned ? 148 : 130}" fill="url(#coverage-${id})"/>
      ${planned ? `<ellipse cx="342" cy="178" rx="173" ry="141" fill="url(#coverage-${id})"/><ellipse cx="459" cy="66" rx="103" ry="94" fill="url(#coverage-${id})"/>` : '<path d="M308 45h196v158H401v53h-93Z" fill="#241953" stroke="#ae91f8" stroke-dasharray="4 5" opacity=".7"/>'}
      <rect width="550" height="304" fill="url(#grid-${id})"/>
      <g class="rf-waves">${accessPoints.map(([x,y])=>`<g class="rf-ap" transform="translate(${x} ${y})"><circle r="48"/><circle r="74"/></g>`).join('')}</g>
      ${planned ? '' : '<g class="rf-interference" transform="translate(290 125)"><circle r="42"/><circle r="64"/><circle r="85"/></g>'}
    </g>
    <path d="M25 25H525V228H413V278H25ZM199 25V128M25 160H156M199 170V278M199 146H302M328 25V103M414 113H525M414 158V228M258 220H370" fill="none" stroke="#c1e4ff" stroke-width="2" opacity=".76"/>
    ${accessPoints.map(([x,y],index) => `<g transform="translate(${x} ${y})"><circle r="15" fill="#101f45" stroke="#d2f9ff"/><circle r="4" fill="#bafcff"/><text x="22" y="5" fill="#effaff" font-size="14">${technical ? ['−48 dBm','−53 dBm','−59 dBm'][index] : 'AP ' + (index+1)}</text>${technical && planned ? `<text x="22" y="22" fill="#afeaff" font-size="11">2.4 GHz · ${1+index*5}</text>` : ''}</g>`).join('')}
    ${planned ? `<path d="${route}" class="rf-route"/><g class="rf-device"><circle r="8"/><circle r="2.5"/></g>` : ''}
  </svg>`;
}
