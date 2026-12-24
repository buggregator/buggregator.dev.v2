// The gun sight of the 404 page and what one sees of a shot: a trace from the aeroplane, a burst or a puff.
// Only pictures: where the beetle is and what counts as a hit is up to runaway.js.
const RING = 'M0-36A36 36 0 1 1-.01-36M0-52V-24M0 52V24M-52 0H-24M52 0H24'
const RAYS = Array.from({ length: 9 }, (_, i) => `<path transform="rotate(${i * 40})" d="M0-34V${i % 2 ? -62 : -52}"/>`).join('')
const PUFF = '<circle r="13"/><circle cx="15" cy="-6" r="9"/><circle cx="-14" cy="-4" r="10"/><circle cx="3" cy="-15" r="9"/>'
const SHOWN_ON_TOUCH = 520 // ms

/** `layer`: an empty `<g>` over the beetle. The colours are in brand-404.css (`.aim`, `.shot`). */
export function gunSight(layer) {
  layer.innerHTML = `<g class="shot"></g><g class="aim"><g class="aim__in"><path class="aim__edge" d="${RING}"/><path d="${RING}"/><circle class="aim__dot" r="3.5"/></g></g>`
  const [shots, aim] = layer.children
  let timer = 0

  const hide = () => aim.classList.remove('is-on')
  function show({ x, y }, isLocked) {
    clearTimeout(timer)
    aim.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`)
    aim.classList.add('is-on')
    aim.classList.toggle('is-locked', isLocked)
  }
  /** For a finger, which has no pointer to follow. */
  function flash(p, isLocked) {
    show(p, isLocked)
    timer = setTimeout(hide, SHOWN_ON_TOUCH)
  }

  function play(html, frames, options) {
    shots.insertAdjacentHTML('beforeend', html)
    const el = shots.lastElementChild
    const moving = el.firstElementChild ?? el // a burst and a puff grow round their own middle
    moving.animate(frames, { fill: 'both', easing: 'ease-out', ...options }).finished.then(() => el.remove(), () => el.remove())
  }
  /** The trace takes `long` ms, then the end of it: a burst or a puff. */
  function shot(from, to, isHit, long) {
    const at = `transform="translate(${to.x.toFixed(1)} ${to.y.toFixed(1)})"`
    play(`<path class="shot__trace" pathLength="1" d="M${from.x.toFixed(1)} ${from.y.toFixed(1)}L${to.x.toFixed(1)} ${to.y.toFixed(1)}"/>`, { strokeDashoffset: [.3, -1] }, { duration: long, easing: 'linear' })
    const [name, body] = isHit ? ['burst', RAYS] : ['puff', PUFF]
    play(`<g ${at}><g class="shot__${name}">${body}</g></g>`, { opacity: [0, 1, 1, 0], scale: [.4, .9, 1.15, 1.4] }, { duration: isHit ? 380 : 560, delay: long * .8 })
  }
  function stop() {
    clearTimeout(timer)
    layer.innerHTML = ''
  }
  return { show, hide, flash, shot, stop }
}
