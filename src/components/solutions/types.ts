export interface FurnitureItem {
  id: string;
  type: "chair" | "table" | "robot" | "pot";
  x: number;
  y: number;
  /** 방향 (도, 0=위쪽, 90=오른쪽) */
  rotation?: number;
}

export interface FloorPlanData {
  unit: string;
  scale: { metersPerPixel: number };
  points: Array<{ id: string; x: number; y: number }>;
  walls: Array<{
    id: string;
    a: string;
    b: string;
    thickness: number;
    height: number;
  }>;
}

/** floor.outer 형식으로 벽 정의 (폴리곤 외곽선) */
export interface FloorInput {
  outer: string[];
  holes?: string[][];
}

export const SAMPLE_JSON = `{
  "unit": "mm",
  "scale": {
    "metersPerPixel": 0.00123
  },
  "points": [
    { "id": "p1", "x": 0, "y": 0 },
    { "id": "p2", "x": 10000, "y": 0 },
    { "id": "p3", "x": 10000, "y": 6000 },
    { "id": "p4", "x": 0, "y": 6000 }
  ],
  "walls": [
    { "id": "w1", "a": "p1", "b": "p2", "thickness": 120, "height": 2600 },
    { "id": "w2", "a": "p2", "b": "p3", "thickness": 120, "height": 2600 },
    { "id": "w3", "a": "p3", "b": "p4", "thickness": 120, "height": 2600 },
    { "id": "w4", "a": "p4", "b": "p1", "thickness": 120, "height": 2600 }
  ]
}`;

export function createRectangleJson(
  widthMm: number,
  heightMm: number,
  thickness = 120,
  wallHeight = 2600
): string {
  return JSON.stringify(
    {
      unit: "mm",
      scale: { metersPerPixel: 0.00123 },
      points: [
        { id: "p1", x: 0, y: 0 },
        { id: "p2", x: widthMm, y: 0 },
        { id: "p3", x: widthMm, y: heightMm },
        { id: "p4", x: 0, y: heightMm },
      ],
      walls: [
        { id: "w1", a: "p1", b: "p2", thickness, height: wallHeight },
        { id: "w2", a: "p2", b: "p3", thickness, height: wallHeight },
        { id: "w3", a: "p3", b: "p4", thickness, height: wallHeight },
        { id: "w4", a: "p4", b: "p1", thickness, height: wallHeight },
      ],
    },
    null,
    2
  );
}

export function parseFloorPlanJson(jsonStr: string): FloorPlanData | null {
  try {
    const raw = JSON.parse(jsonStr) as {
      unit?: string;
      scale?: { metersPerPixel?: number };
      points?: Array<{ id: string; x: number; y: number }>;
      walls?: Array<{ id: string; a: string; b: string; thickness?: number; height?: number }>;
      floor?: { outer?: string[]; holes?: string[][] };
    };
    if (!raw.points || !Array.isArray(raw.points)) return null;

    let walls: FloorPlanData["walls"] = [];
    const defaultThickness = 120;
    const defaultHeight = 2600;

    if (raw.walls && Array.isArray(raw.walls)) {
      walls = raw.walls.map((w) => ({
        id: w.id,
        a: w.a,
        b: w.b,
        thickness: w.thickness ?? defaultThickness,
        height: w.height ?? defaultHeight,
      }));
    } else if (raw.floor?.outer && Array.isArray(raw.floor.outer) && raw.floor.outer.length >= 2) {
      const outer = raw.floor.outer;
      walls = outer.map((a, i) => {
        const b = outer[(i + 1) % outer.length];
        return {
          id: `w${i + 1}`,
          a,
          b,
          thickness: defaultThickness,
          height: defaultHeight,
        };
      });
    }

    const scale: { metersPerPixel: number } = {
      metersPerPixel: typeof raw.scale?.metersPerPixel === "number"
        ? raw.scale.metersPerPixel
        : 0.001,
    };

    return {
      unit: raw.unit ?? "mm",
      scale,
      points: raw.points,
      walls,
    };
  } catch {
    return null;
  }
}
