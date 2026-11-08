// Deterministic QR-style module matrix rendered as inline SVG (no external
// dependency). The pattern is seeded from the value text so every ticket has a
// stable, distinct code. It is a visual stand-in for a scannable QR code.

function hashSeed(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function drawFinder(grid: boolean[][], ox: number, oy: number) {
  for (let y = 0; y < 7; y++) {
    for (let x = 0; x < 7; x++) {
      const edge = x === 0 || x === 6 || y === 0 || y === 6;
      const core = x >= 2 && x <= 4 && y >= 2 && y <= 4;
      grid[oy + y][ox + x] = edge || core;
    }
  }
  // quiet zone gap around the finder (QZ handled by padding in viewBox).
}

const N = 25;

export function qrGrid(value: string): boolean[][] {
  const grid: boolean[][] = Array.from({ length: N }, () => Array<boolean>(N).fill(false));
  drawFinder(grid, 0, 0);
  drawFinder(grid, N - 7, 0);
  drawFinder(grid, 0, N - 7);
  // timing patterns
  for (let i = 8; i < N - 8; i++) {
    grid[6][i] = i % 2 === 0;
    grid[i][6] = i % 2 === 0;
  }
  const rand = mulberry32(hashSeed(value));
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      if (grid[y][x]) continue;
      if (x < 8 && y < 8) continue;
      if (x >= N - 8 && y < 8) continue;
      if (x < 8 && y >= N - 8) continue;
      grid[y][x] = rand() > 0.5;
    }
  }
  return grid;
}

export function QrSvg({ value, id }: { value: string; id?: string }) {
  const grid = qrGrid(value);
  const cells: Array<{ x: number; y: number }> = [];
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      if (grid[y][x]) cells.push({ x, y });
    }
  }
  return (
    <svg
      viewBox="0 0 29 29"
      width="128"
      height="128"
      data-testid={id}
      role="img"
      aria-label="Kode QR tiket"
      className="rounded bg-white p-1"
    >
      <rect width="29" height="29" fill="#ffffff" />
      {cells.map((c) => (
        <rect key={`${c.x}-${c.y}`} x={1 + c.x} y={1 + c.y} width="1" height="1" fill="#0b0c10" />
      ))}
    </svg>
  );
}
