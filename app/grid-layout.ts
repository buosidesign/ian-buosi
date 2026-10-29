import type { GridImage } from "./grid-images";

type Spacing = { sameImage: number; sameProject: number };

const SPACING_LEVELS: Spacing[] = [
  { sameImage: 2, sameProject: 1 },
  { sameImage: 2, sameProject: 0 },
  { sameImage: 1, sameProject: 0 },
  { sameImage: 0, sameProject: 0 },
];

function seededRandom(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffled<T>(items: readonly T[], random: () => number) {
  const copy = [...items];
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(random() * (index + 1));
    [copy[index], copy[swap]] = [copy[swap], copy[index]];
  }
  return copy;
}

function wrap(value: number, size: number) {
  return ((value % size) + size) % size;
}

function columnOffset(ix: number) {
  return Math.abs(ix % 2) === 1 ? 0.5 : 0;
}

function uniqueByAsset(pool: readonly GridImage[]) {
  const seen = new Set<string>();
  return pool.filter(({ assetId }) => !seen.has(assetId) && Boolean(seen.add(assetId)));
}

function clashes(
  grid: (GridImage | null)[][],
  ix: number,
  iy: number,
  candidate: GridImage,
  { sameImage, sameProject }: Spacing
) {
  const reach = Math.max(sameImage, sameProject);
  const cols = grid[0].length;
  const rows = grid.length;
  for (let dx = -reach; dx <= reach; dx += 1) {
    for (let dy = -reach - 1; dy <= reach + 1; dy += 1) {
      const nx = wrap(ix + dx, cols);
      const ny = wrap(iy + dy, rows);
      const neighbor = grid[ny][nx];
      if (!neighbor || (nx === ix && ny === iy)) continue;
      const distanceX = Math.abs(dx);
      const distanceY = Math.abs(dy + columnOffset(ix + dx) - columnOffset(ix));
      const within = (limit: number) => distanceX <= limit && distanceY <= limit;
      if (within(sameImage) && neighbor.assetId === candidate.assetId) return true;
      if (within(sameProject) && neighbor.project === candidate.project) return true;
    }
  }
  return false;
}

export function layoutGrid(
  images: readonly GridImage[],
  cols: number,
  rows: number,
  seed: number
): GridImage[][] {
  const pool = uniqueByAsset(images);
  if (pool.length === 0 || cols === 0 || rows === 0) return [];
  const random = seededRandom(seed);
  const grid: (GridImage | null)[][] = Array.from({ length: rows }, () =>
    Array<GridImage | null>(cols).fill(null)
  );
  let deck = shuffled(pool, random);

  const draw = (ix: number, iy: number) => {
    for (const spacing of SPACING_LEVELS) {
      for (const refill of [false, true]) {
        if (refill) deck = [...deck, ...shuffled(pool, random)];
        const index = deck.findIndex((candidate) => !clashes(grid, ix, iy, candidate, spacing));
        if (index >= 0) return deck.splice(index, 1)[0];
      }
    }
    return pool[0];
  };

  for (let iy = 0; iy < rows; iy += 1) {
    for (let ix = 0; ix < cols; ix += 1) {
      if (deck.length === 0) deck = shuffled(pool, random);
      grid[iy][ix] = draw(ix, iy);
    }
  }
  return grid as GridImage[][];
}
