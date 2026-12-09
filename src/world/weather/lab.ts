// LAB ONLY (the branch scratch/rain-tempo, never merged, not gated): the lab's words of the address, read once as the
// page loads. `labfall=<k>`: the fall's tempo as a share of the tree's (snow: the fall's speed alone; rain: its own
// time scale, so the fall, the crowns and the rings together; the sea is left). `labcount=<k>`: the share of the
// rain's births kept. Snow's form: `labflakes=<k>` the share of the large flakes kept, `labsmall=<k>` of the small
// ones, `labsize=<k>` the large flakes' size, `labswing=<degrees>` the turn as a slow swing each way about facing
// the eye (0 or absent: the tree's whole spin). `lablay=1`: the large flakes in two layers, each at one speed in its
// own lanes (./snow.ts, buildFlakes); `lablay=2`: all at one speed, one lane each, `labstep` of a fall apart; `labfar=<k>`: the far kind's size. `labsway=<k>`: the large flakes' sway reach. `labdwell=1`: the swing dwells facing the eye.
// `labrock=<k>`: the rock's period k times longer. `labtop=<m>`: the fall born so many metres higher. `labgrow=<k>`: the share of a
// fall a flake grows in. `labwide=<k>`: the fall's width. `labspread=<k>` (with lablay=2): each flake so much
// faster than the lattice's speed, by its own share of k (no two alike); born on the lattice's beat. `labstride=<n>`: the lattice's lanes dealt n apart; `labmul=<share>`: the spread's own deal (absent 0.618). The crystal: `labarm=<k>` the arm's and lobes' width, `labhub=<k>` the plate's, `labthick=<k>` the ridge's height,
// `labbright=<k>` and `labfill=<k>` the frost's light, `labfacet=<0 to 1>` what a face turned from the sun loses. `labrim=<amount>` and `labrimthin=<power>` the glass's bright lines (absent: none, as the tree),
// `labcover=<k>` the frost's cover, `labedge=<k>` the soft outline's pixels, `labblur=<k>` the soft share seen through. `labout=<k>`: a corner's normal leans outward along its arm by k (absent: none). Absent, a word is 1 and the tree is drawn as it stands.
// The rain: `labstreak=<k>` the long streak's length and the open shutter's draw times k (the streak by the drop's shown speed); `labgap=<k>` a boxed rain's height times k, its top kept (the Map's fall taken down to the land); `labstroke=<m>` a high box's longer run in metres (absent: the box's height less RAIN.box.run).
const words = new URLSearchParams((globalThis as { location?: { search?: string } }).location?.search ?? '');
export const labNum = (name: string, absent = 1): number => { const v = Number(words.get(name)); return v > 0 ? v : absent; };
// `lablanes=<list>` and `labbeats=<list>` (with lablay=2): each large flake's own lane and beat, 0 to 1, by its number in the list (a deal in loose groups); a flake past the list's end keeps the lattice's. `labsizes=<list>`: each large flake's size tip to tip, mm, by its number (absent or 0: its own).
export const labList = (name: string): number[] => (words.get(name) ?? '').split(',').filter((v) => v !== '').map(Number).filter((v) => Number.isFinite(v));
