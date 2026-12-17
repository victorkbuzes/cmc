// A programme's web address is its file name: content/programmes/youth-skills.yml → /projects/youth-skills
// (so "Duplicate" in the editor always gives the copy its own address).
export function slugOf(p: { stem?: string }) {
  return (p.stem || '').split('/').pop() || ''
}
