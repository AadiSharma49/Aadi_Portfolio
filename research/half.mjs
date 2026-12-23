// Splits the exam in two by a hash of the name: `practice` guides the rules and the daily check, `sealed` is only for the final numbers.
import { createHash } from 'node:crypto'
const even = (name) => createHash('sha256').update(name).digest()[0] % 2 === 0
export const half = (exam, which) => {
  const keep = (name) => even(name) === (which === 'practice')
  return { yes: exam.yes.filter(([n]) => keep(n)), no: exam.no.filter(keep) }
}
