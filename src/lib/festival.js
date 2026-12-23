// Which festival is it today? Uses the visitor's own date.
// Fixed days come back every year. Holi and Diwali follow the moon, so each year needs its date here.
export const FESTIVALS = {
  newyear: { days: ['01-01'], greeting: (y) => `Happy New Year ${y}`, note: 'Thanks for starting it here.' },
  republic: { days: ['01-26'], greeting: () => 'Happy Republic Day', note: 'Jai Hind.' },
  holi: { days: ['2027-03-22'], greeting: () => 'Happy Holi', note: 'Tap anywhere to throw some colour.' },
  diwali: { days: ['2027-10-29'], greeting: () => 'Happy Diwali', note: 'Shubh Deepavali.' },
  christmas: { days: ['12-25'], greeting: () => 'Merry Christmas', note: 'Snow in Jaipur, finally.' },
}

export function festivalOn(date) {
  const two = (n) => String(n).padStart(2, '0')
  const md = `${two(date.getMonth() + 1)}-${two(date.getDate())}`
  const full = `${date.getFullYear()}-${md}`
  return Object.keys(FESTIVALS).find((id) => FESTIVALS[id].days.some((d) => d === md || d === full)) ?? null
}

/** Calls `run` once the page has really been looked at for `seconds`. Time in a hidden tab does not count. */
export function afterLooking(seconds, run) {
  let looked = 0
  const t = setInterval(() => {
    if (document.hidden || ++looked < seconds) return
    clearInterval(t)
    run()
  }, 1000)
  return () => clearInterval(t)
}
