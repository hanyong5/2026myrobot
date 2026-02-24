import type { FloorPlanData, FurnitureItem } from "./types";

const CHAIR_SIZE = 450;
const TABLE_W = 1200;
const TABLE_D = 800;
const ROBOT_SIZE = 500;
const POT_SIZE = 300;
const GRID_STEP = 80;
const ROBOT_PADDING = 180;

function getFurnitureHalfSize(f: FurnitureItem): [number, number] {
  if (f.type === "chair") return [CHAIR_SIZE / 2 + ROBOT_PADDING, CHAIR_SIZE / 2 + ROBOT_PADDING];
  if (f.type === "robot") return [ROBOT_SIZE / 2 + ROBOT_PADDING, ROBOT_SIZE / 2 + ROBOT_PADDING];
  if (f.type === "pot") return [POT_SIZE / 2 + ROBOT_PADDING, POT_SIZE / 2 + ROBOT_PADDING];
  return [TABLE_W / 2 + ROBOT_PADDING, TABLE_D / 2 + ROBOT_PADDING];
}

function pointInRect(
  px: number,
  py: number,
  cx: number,
  cy: number,
  halfW: number,
  halfH: number
): boolean {
  return px >= cx - halfW && px <= cx + halfW && py >= cy - halfH && py <= cy + halfH;
}

function pointInPolygon(px: number, py: number, vertices: [number, number][]): boolean {
  let inside = false;
  const n = vertices.length;
  for (let i = 0, j = n - 1; i < n; j = i++) {
    const [xi, yi] = vertices[i];
    const [xj, yj] = vertices[j];
    if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) inside = !inside;
  }
  return inside;
}

function isObstacle(
  gx: number,
  gy: number,
  minX: number,
  minY: number,
  walls: Array<{ a: string; b: string; thickness: number }>,
  pointMap: Map<string, { x: number; y: number }>,
  furniture: FurnitureItem[],
  excludeRobotId?: string
): boolean {
  const wx = minX + gx * GRID_STEP + GRID_STEP / 2;
  const wy = minY + gy * GRID_STEP + GRID_STEP / 2;

  for (const f of furniture) {
    if (f.id === excludeRobotId) continue;
    const [hw, hh] = getFurnitureHalfSize(f);
    if (pointInRect(wx, wy, f.x, f.y, hw, hh)) return true;
  }

  for (const wall of walls) {
    const pa = pointMap.get(wall.a);
    const pb = pointMap.get(wall.b);
    if (!pa || !pb) continue;
    const h = (wall.thickness || 120) / 2 + ROBOT_PADDING;
    const dx = pb.x - pa.x;
    const dy = pb.y - pa.y;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len;
    const ny = dx / len;
    const vertices: [number, number][] = [
      [pa.x + nx * h, pa.y + ny * h],
      [pb.x + nx * h, pb.y + ny * h],
      [pb.x - nx * h, pb.y - ny * h],
      [pa.x - nx * h, pa.y - ny * h],
    ];
    if (pointInPolygon(wx, wy, vertices)) return true;
  }

  return false;
}

export function findPath(
  startX: number,
  startY: number,
  targetX: number,
  targetY: number,
  data: FloorPlanData | null,
  furniture: FurnitureItem[],
  robotId: string
): { x: number; y: number }[] {
  let minX = 0, maxX = 5000, minY = 0, maxY = 4000;
  const pointMap = new Map<string, { x: number; y: number }>();
  const walls: Array<{ a: string; b: string; thickness: number }> = [];

  if (data?.points?.length) {
    minX = Infinity; maxX = -Infinity; minY = Infinity; maxY = -Infinity;
    data.points.forEach((p) => {
      pointMap.set(p.id, p);
      minX = Math.min(minX, p.x);
      maxX = Math.max(maxX, p.x);
      minY = Math.min(minY, p.y);
      maxY = Math.max(maxY, p.y);
    });
  }
  if (data?.walls) {
    data.walls.forEach((w) => walls.push({ a: w.a, b: w.b, thickness: w.thickness || 120 }));
  }

  minX = Math.max(minX, 0);
  minY = Math.max(minY, 0);
  const cols = Math.ceil((maxX - minX) / GRID_STEP) + 1;
  const rows = Math.ceil((maxY - minY) / GRID_STEP) + 1;

  const gx0 = Math.floor((startX - minX) / GRID_STEP);
  const gy0 = Math.floor((startY - minY) / GRID_STEP);
  const gxt = Math.floor((targetX - minX) / GRID_STEP);
  const gyt = Math.floor((targetY - minY) / GRID_STEP);

  const queue: { gx: number; gy: number; g: number; f: number }[] = [];
  const open = new Map<string, number>();
  const cameFrom = new Map<string, string>();
  const gScore = new Map<string, number>();

  const key = (gx: number, gy: number) => `${gx},${gy}`;
  const heuristic = (gx: number, gy: number) =>
    Math.hypot(gx - gxt, gy - gyt);

  const startKey = key(gx0, gy0);
  gScore.set(startKey, 0);
  open.set(startKey, heuristic(gx0, gy0));
  queue.push({ gx: gx0, gy: gy0, g: 0, f: heuristic(gx0, gy0) });

  const inBounds = (gx: number, gy: number) =>
    gx >= 0 && gx < cols && gy >= 0 && gy < rows;

  while (queue.length > 0) {
    queue.sort((a, b) => a.f - b.f);
    const { gx, gy, g } = queue.shift()!;
    const k = key(gx, gy);
    if (gx === gxt && gy === gyt) {
      const path: { x: number; y: number }[] = [];
      let cur: string | undefined = k;
      while (cur) {
        const [cx, cy] = cur.split(",").map(Number);
        path.unshift({
          x: minX + cx * GRID_STEP + GRID_STEP / 2,
          y: minY + cy * GRID_STEP + GRID_STEP / 2,
        });
        cur = cameFrom.get(cur);
      }
      return path;
    }
    open.delete(k);

    for (const [dx, dy] of [[0, 1], [1, 0], [0, -1], [-1, 0], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
      const ngx = gx + dx;
      const ngy = gy + dy;
      if (!inBounds(ngx, ngy)) continue;
      if (isObstacle(ngx, ngy, minX, minY, walls, pointMap, furniture, robotId)) continue;
      const cost = dx !== 0 && dy !== 0 ? 1.414 : 1;
      const nk = key(ngx, ngy);
      const ng = g + cost;
      if (ng < (gScore.get(nk) ?? Infinity)) {
        cameFrom.set(nk, k);
        gScore.set(nk, ng);
        const nf = ng + heuristic(ngx, ngy);
        open.set(nk, nf);
        queue.push({ gx: ngx, gy: ngy, g: ng, f: nf });
      }
    }
  }
  return [];
}
