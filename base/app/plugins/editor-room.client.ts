// When the editor is open it pushes the page aside (a left margin on <body>), but the browser still
// reports the full window width, so Bootstrap would keep the desktop layout in a much narrower space.
// This measures the room the page really has and sets <html data-room="sm|md"> so assets/room.css
// switches to the tablet or phone layout. Visitors never have a pushed page, so for them nothing changes.
export default defineNuxtPlugin(() => {
  const html = document.documentElement
  const update = () => {
    const room = document.body.getBoundingClientRect().width
    const squeezed = room < window.innerWidth - 40
    const size = !squeezed ? '' : room < 768 ? 'sm' : room < 992 ? 'md' : ''
    if (size) html.dataset.room = size
    else delete html.dataset.room
  }
  update()
  window.addEventListener('resize', update)
  new ResizeObserver(update).observe(document.body)
  // the editor changes the margin with a transition; re-check when it finishes
  document.body.addEventListener('transitionend', update)
})
