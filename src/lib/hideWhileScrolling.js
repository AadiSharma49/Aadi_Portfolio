/**
 * Phones only. While a finger scrolls, up or down, the logo, menus and buttons that float
 * over the page move away. They come back when the scrolling stops, or at the top.
 * What moves, and where to, is at the end of styles/blog.css.
 */
export function hideWhileScrolling() {
  const phone = window.matchMedia('(max-width: 900px) and (pointer: coarse)')
  const root = document.documentElement
  let last = window.scrollY
  let back
  const show = () => { delete root.dataset.scrolling }
  const onScroll = () => {
    const y = window.scrollY
    if (Math.abs(y - last) < 6) return
    last = y
    clearTimeout(back)
    if (!phone.matches || y < 40) return show()
    root.dataset.scrolling = ''
    back = setTimeout(show, 650)
  }
  window.addEventListener('scroll', onScroll, { passive: true })
  return () => { clearTimeout(back); show(); window.removeEventListener('scroll', onScroll) }
}
