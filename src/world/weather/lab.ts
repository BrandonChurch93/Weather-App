// LAB ONLY (the branch scratch/rain-tempo, never merged, not gated): the lab's words of the address, read once as the
// page loads. `labfall=<k>`: the fall's tempo as a share of the tree's (snow: the fall's speed alone; rain: its own
// time scale, so the fall, the crowns and the rings together; the sea is left). `labcount=<k>`: the share of the
// rain's births kept. Absent, a word is 1 and the tree is drawn as it stands.
const words = new URLSearchParams((globalThis as { location?: { search?: string } }).location?.search ?? '');
export const labNum = (name: string, absent = 1): number => { const v = Number(words.get(name)); return v > 0 ? v : absent; };
