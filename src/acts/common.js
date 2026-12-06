import { h } from '../ui/dom.js';
import { META, VENDORS } from '../data.js';

export const vendor = (id) => VENDORS.find((v) => v.id === id);
export function section(n, cls) { return h('section', { class: `act a${n} ${cls || ''}`, 'data-act': n }); }
export function kicker(text, n) {
  return h('div', { class: 'kicker', 'data-block': 'kicker' }, n ? h('span', { class: 'no' }, String(n).padStart(2, '0')) : null, text);
}
export const runningKicker = (n) => kicker(META.title, n);
export function headline(text) { return h('h1', { class: 'headline', 'data-block': 'headline', 'data-role': 'headline' }, text); }
export function foot(text) { return h('div', { class: 'foot', 'data-block': 'foot' }, text); }
export const ease = {
  inOut: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  out: (t) => 1 - Math.pow(1 - t, 3),
  outBack: (t) => { const c1 = 1.4, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); },
};
