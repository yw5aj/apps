// 木刻小图标：实心黑块为主，刀口留白。viewBox 48。颜色用 currentColor。
import { svg } from './dom.js'
const P = {
  // 邮包页签
  letter: '<path d="M4 11 44 9.5 44.6 38 3.6 39.4Z"/><path class="c" d="M7 14 24 28.5 41 13M7.5 36 18.5 25M40.6 35 29.5 24.5"/>',
  jiama: '<path d="M12 3 36.5 3.6 36 45 11.4 44.4Z"/><path class="c" d="M15.5 7H33V41H15.3Z"/><path class="c f" d="M18 32c1-7 3-9 6-9l1-7 3-4 2 4 2 3-3 1-1 5 2 8h-2l-2-6h-3l-1 6Z"/>',
  food: '<path d="M6 21h36c0 9-5 15-10 17v4H16v-4C11 36 6 30 6 21Z"/><path class="c" d="M10 25h28M14 30h19"/><path class="s" d="M17 17c-3-4 3-5 0-10M25 17c-3-4 3-5 0-10M33 17c-3-4 3-5 0-10"/>',
  people: '<path d="M24 4c6 0 9 5 8.5 11-.4 6-4 10-8.5 10s-8-4-8.5-10C15 9 18 4 24 4ZM6 45c0-12 7-17 18-17s18 5 18 17Z"/><path class="c" d="M19.5 14.5h2.5M26 14.5h2.5M24 30v14M17 32l7 6 7-6"/>',
  book: '<path d="M5 8c8-3 14-2 19 2 5-4 11-5 19-2v32c-8-3-14-2-19 2-5-4-11-5-19-2Z"/><path class="c" d="M24 12v28M9 14c5-1 8 0 11 2M9 21c5-1 8 0 11 2M9 28c5-1 8 0 11 2M39 14c-5-1-8 0-11 2M39 21c-5-1-8 0-11 2M39 28c-5-1-8 0-11 2"/>',
  map: '<path d="M4 9 17 5 31 10 44 6V39L31 43 17 38 4 42Z"/><path class="c" d="M17 9V34M31 14V39M7 33l6-10 3 5M34 17c4 4-2 8 3 14"/>',
  gear: '<path d="M20 4h8l1 6 5 2 5-3 5 6-4 5 1 5 6 2-1 8-6 1-3 4 2 6-7 3-4-5h-6l-4 5-7-3 2-6-3-4-6-1-1-8 6-2 1-5-4-5 5-6 5 3 5-2Z" transform="translate(1.5 1) scale(.94)"/><circle class="c f" cx="24" cy="26" r="7"/>',
  save: '<path d="M8 6h29l5 6v30H7Z"/><path class="c f" d="M14 8h17v11H14ZM13 26h22v13H13Z"/><path d="M25 9h4v8h-4Z"/><path class="s" d="M17 30h14M17 34.5h10"/>',
  // HUD / 工具
  bag: '<path d="M5 19 9 9h30l4 10-1 23H6Z"/><path class="c" d="M7 19h34M10 13h28M24 19v9"/><path class="c f" d="M18 25h12l-1.5 9h-9Z"/><path d="M22 27h4v4h-4Z"/><path class="s" d="M14 9c0-8 20-8 20 0"/>',
  pin: '<path d="M24 3c10 0 16 7 15 15-1 9-10 16-15 27C19 34 10 27 9 18 8 10 14 3 24 3Z"/><circle class="c f" cx="24" cy="18" r="6"/>',
  close: '<path d="M9 5 24 20 39 4l5 6L30 25 44 39l-6 5L24 30 9 44l-5-6L18 24 4 10Z"/>',
  auto: '<path d="M8 6 40 23 40 26 8 43Z"/><path class="c" d="M14 15v18M20 18v12"/>',
  fast: '<path d="M3 8 23 24 3 40ZM24 8 45 24 24 40Z"/>',
  log: '<path d="M9 4h30v40H9Z"/><path class="c" d="M14 12h20M14 19h20M14 26h20M14 33h12"/>',
  heart: '<path d="M24 43C10 32 4 25 5 16 6 7 18 5 24 14 30 5 42 7 43 16c1 9-5 16-19 27Z"/><path class="c" d="M12 14c-2 3-1 7 1 10"/>',
  talk: '<path d="M5 8h38v26H25L14 43v-9H5Z"/><path class="c" d="M12 17h24M12 24h17"/>',
  look: '<path d="M2 24C10 11 38 11 46 24 38 37 10 37 2 24Z"/><circle class="c f" cx="24" cy="24" r="8.5"/><circle cx="24" cy="24" r="4.5"/>',
  sit: '<path d="M5 22h38v7H5ZM8 29h6v14H8ZM34 29h6v14h-6ZM5 8h38v5H5ZM5 15h38v4H5Z"/>',
  pet: '<path d="M10 20C8 12 9 6 10 4l8 7h12l8-7c1 2 2 8 0 16 3 8 0 22-14 23C10 42 7 28 10 20Z"/><path class="c" d="M17 22v4M31 22v4M22 30h4l-2 3ZM5 28l9 2M43 28l-9 2"/>',
  take: '<path d="M16 25V9c0-4 5-4 5 0v11-14c0-4 6-4 6 0v14-11c0-4 5-4 5 0v13l1-5c1-4 6-3 5 1l-4 18c-1 5-4 8-10 8s-9-2-11-6L8 28c-2-4 3-6 5-3Z"/>',
  door: '<path d="M9 4h30v40H9Z"/><path class="c" d="M24 6v36M20 24v4M28 24v4M13 9h7v9h-7ZM28 9h7v9h-7Z"/>',
  star: '<path d="M24 3 30 17l15 1-11 10 4 16-14-8-14 8 4-16L3 18l15-1Z"/>',
  lock: '<path d="M10 21h28v22H10Z"/><path class="s" d="M16 21v-8c0-10 16-10 16 0v8" style="stroke-width:5"/><path class="c f" d="M22 28h4v8h-4Z"/>',
  next: '<path d="M8 12c10 3 22 3 32 0L25 38Z"/>',
  coin: '<circle cx="24" cy="24" r="20"/><path class="c f" d="M17 17h14v14H17Z"/><path class="c" d="M24 6v6M24 36v6M6 24h6M36 24h6"/>',
}
export const iconNames = Object.keys(P)
export function ico(name, size) {
  const e = svg(`<svg class="ico" viewBox="0 0 48 48" aria-hidden="true">${P[name] || P.star}</svg>`)
  if (size) { e.style.width = e.style.height = size + 'px' }
  return e
}
