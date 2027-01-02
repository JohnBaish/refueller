// The combined areas shared by the baish.net sites: which of them a point is in. Copied, with
// combined-areas.json, from areas/ in JohnBaish/clockwheel, which holds the master copies:
// change them there (its README.md says how), then copy both files again.

export type CombinedArea = {
  name: string
  /** The address after "#combination/", the same on every site. */
  slug: string
  /** What it's made up of, for "About this combined area"; each site adds its own ending. */
  about: string
  /** Its middle, in British National Grid metres. */
  middle: { e: number; n: number }
  /** Outlines and holes: a first point, then steps, in units of `step` metres. */
  rings: number[][]
}
export type CombinedAreasFile = { note: string; step: number; areas: CombinedArea[] }

/** A test for one area: is this point (British National Grid metres) inside it? Holes and
 *  islands need no special care, as a point is inside when it's within an odd number of rings. */
export function insideTest(file: CombinedAreasFile, slug: string): (e: number, n: number) => boolean {
  const a = file.areas.find((x) => x.slug === slug)
  if (!a) throw new Error(`no combined area "${slug}"`)
  const rings = a.rings.map((r) => {
    const pts: [number, number][] = [[r[0], r[1]]]
    for (let i = 2; i < r.length; i += 2) {
      const [x, y] = pts[pts.length - 1]
      pts.push([x + r[i], y + r[i + 1]])
    }
    return pts
  })
  return (e, n) => {
    const x = e / file.step, y = n / file.step
    let inside = false
    for (const p of rings) {
      for (let i = 1; i < p.length; i++) {
        const [ax, ay] = p[i - 1], [bx, by] = p[i]
        if (ay > y !== by > y && x < ax + ((y - ay) / (by - ay)) * (bx - ax)) inside = !inside
      }
    }
    return inside
  }
}

/** The addresses of every combined area a point is in. */
export function combinedAreasAt(file: CombinedAreasFile): (e: number, n: number) => string[] {
  const tests = file.areas.map((a) => [a.slug, insideTest(file, a.slug)] as const)
  return (e, n) => tests.filter(([, inside]) => inside(e, n)).map(([slug]) => slug)
}
