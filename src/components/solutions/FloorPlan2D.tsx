"use client";

import { useRef, useEffect, useState, useCallback } from "react";
import type { FloorPlanData, FurnitureItem } from "./types";

interface FloorPlan2DProps {
  data: FloorPlanData | null;
  furniture: FurnitureItem[];
  onFurnitureMove: (id: string, x: number, y: number) => void;
  onFurnitureRotate?: (id: string, rotation: number) => void;
  onFurnitureDelete?: (id: string) => void;
  selectedFurnitureId: string | null;
  onSelectFurniture: (id: string | null) => void;
  width: number;
  height: number;
}

const CHAIR_SIZE = 450;
const TABLE_W = 1200;
const TABLE_D = 800;
const ROBOT_SIZE = 500;
const POT_SIZE = 300;

const DELETE_BTN_R = 12;

export function FloorPlan2D({
  data,
  furniture,
  onFurnitureMove,
  onFurnitureRotate,
  onFurnitureDelete,
  selectedFurnitureId,
  onSelectFurniture,
  width,
  height,
}: FloorPlan2DProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragFurnitureId, setDragFurnitureId] = useState<string | null>(null);
  const [isRotating, setIsRotating] = useState(false);
  const rotateStart = useRef({ worldAngle: 0, rotation: 0 });
  const dragStart = useRef({ x: 0, y: 0, panX: 0, panY: 0, worldX: 0, worldY: 0 });
  const transformRef = useRef<{
    scale: number;
    cx: number;
    cy: number;
    toX: (x: number) => number;
    toY: (y: number) => number;
    fromX: (sx: number) => number;
    fromY: (sy: number) => number;
  } | null>(null);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.fillStyle = "#e8dcc8";
    ctx.fillRect(0, 0, width, height);

    const pointMap = data ? new Map(data.points.map((p) => [p.id, p])) : null;
    let minX = 0, maxX = 1000, minY = 0, maxY = 1000;
    if (data?.points?.length) {
      minX = Infinity; maxX = -Infinity; minY = Infinity; maxY = -Infinity;
      data.points.forEach((p) => {
        minX = Math.min(minX, p.x);
        maxX = Math.max(maxX, p.x);
        minY = Math.min(minY, p.y);
        maxY = Math.max(maxY, p.y);
      });
    }
    const rangeX = Math.max(maxX - minX, 1);
    const rangeY = Math.max(maxY - minY, 1);
    const padding = 80;
    const baseScale = Math.min(
      (width - padding * 2) / rangeX,
      (height - padding * 2) / rangeY
    );
    const scale = baseScale * zoom;
    const cx = (minX + maxX) / 2;
    const cy = (minY + maxY) / 2;
    const toX = (x: number) => width / 2 + (x - cx) * scale + pan.x;
    const toY = (y: number) => height / 2 - (y - cy) * scale + pan.y;
    const fromX = (sx: number) => cx + (sx - width / 2 - pan.x) / scale;
    const fromY = (sy: number) => cy - (sy - height / 2 - pan.y) / scale;

    transformRef.current = { scale, cx, cy, toX, toY, fromX, fromY };

    ctx.strokeStyle = "#e8e8e8";
    ctx.lineWidth = 1;
    const gridStep = 100;
    for (let gx = minX - rangeX; gx <= maxX + rangeX * 2; gx += gridStep) {
      const sx = toX(gx);
      if (sx >= -100 && sx <= width + 100) {
        ctx.beginPath();
        ctx.moveTo(sx, 0);
        ctx.lineTo(sx, height);
        ctx.stroke();
      }
    }
    for (let gy = minY - rangeY; gy <= maxY + rangeY * 2; gy += gridStep) {
      const sy = toY(gy);
      if (sy >= -100 && sy <= height + 100) {
        ctx.beginPath();
        ctx.moveTo(0, sy);
        ctx.lineTo(width, sy);
        ctx.stroke();
      }
    }

    (data?.walls ?? []).forEach((wall) => {
      const pa = pointMap?.get(wall.a);
      const pb = pointMap?.get(wall.b);
      if (!pa || !pb) return;

      const lengthMm = Math.hypot(pb.x - pa.x, pb.y - pa.y);
      const ax = toX(pa.x);
      const ay = toY(pa.y);
      const bx = toX(pb.x);
      const by = toY(pb.y);

      const dx = bx - ax;
      const dy = by - ay;
      const len = Math.hypot(dx, dy) || 1;
      const nx = -dy / len;
      const ny = dx / len;
      const halfT = (wall.thickness * scale) / 2;

      const p1x = ax + nx * halfT;
      const p1y = ay + ny * halfT;
      const p2x = bx + nx * halfT;
      const p2y = by + ny * halfT;
      const p3x = bx - nx * halfT;
      const p3y = by - ny * halfT;
      const p4x = ax - nx * halfT;
      const p4y = ay - ny * halfT;

      ctx.fillStyle = "rgba(200,200,200,0.15)";
      ctx.strokeStyle = "rgba(120,120,120,0.6)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(p1x, p1y);
      ctx.lineTo(p2x, p2y);
      ctx.lineTo(p3x, p3y);
      ctx.lineTo(p4x, p4y);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      const unit = data?.unit || "mm";
      const midAx = (ax + bx) / 2;
      const midAy = (ay + by) / 2;
      const angle = Math.atan2(dy, dx);
      const labelOffset = 14;

      ctx.save();
      ctx.font = "12px Pretendard, sans-serif";
      ctx.fillStyle = "#333";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const lenLabel = `${Math.round(lengthMm)} ${unit}`;
      ctx.translate(midAx - nx * labelOffset, midAy - ny * labelOffset);
      ctx.rotate(-angle);
      ctx.fillText(lenLabel, 0, 0);
      ctx.restore();

      const thMidX = (p2x + p3x) / 2;
      const thMidY = (p2y + p3y) / 2;
      const perpAngle = angle + Math.PI / 2;
      ctx.save();
      ctx.translate(
        thMidX + Math.cos(perpAngle) * labelOffset,
        thMidY - Math.sin(perpAngle) * labelOffset
      );
      ctx.rotate(-perpAngle);
      ctx.fillText(`${wall.thickness} ${unit}`, 0, 0);
      ctx.restore();
    });

    furniture.forEach((f) => {
      const sw = f.type === "chair" || f.type === "robot"
        ? (f.type === "chair" ? CHAIR_SIZE : ROBOT_SIZE) * scale
        : f.type === "pot"
        ? POT_SIZE * scale
        : TABLE_W * scale;
      const sh = f.type === "chair" || f.type === "robot"
        ? (f.type === "chair" ? CHAIR_SIZE : ROBOT_SIZE) * scale
        : f.type === "pot"
        ? POT_SIZE * scale
        : TABLE_D * scale;
      const cx = toX(f.x);
      const cy = toY(f.y);
      const rot = f.type === "chair" || f.type === "robot" ? (f.rotation ?? 0) : 0;
      const angleRad = (-rot) * (Math.PI / 180);

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(angleRad);
      if (f.type === "pot") {
        ctx.fillStyle = "#c47222";
        ctx.strokeStyle = "#8b5a2b";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(0, 0, sw / 2, sh / 2, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#2d5a27";
        ctx.beginPath();
        ctx.ellipse(0, -sh * 0.15, sw * 0.2, sh * 0.25, 0, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = f.type === "chair" ? "#8b7355" : f.type === "robot" ? "#888888" : "#654321";
        ctx.strokeStyle = "#333";
        ctx.lineWidth = 2;
        ctx.fillRect(-sw / 2, -sh / 2, sw, sh);
        ctx.strokeRect(-sw / 2, -sh / 2, sw, sh);
        if (f.type === "chair" || f.type === "robot") {
          const arrowLen = Math.min(sw, sh) * 0.28;
          ctx.fillStyle = f.type === "chair" ? "#5a4a3a" : "#555555";
          ctx.beginPath();
          ctx.moveTo(0, -sh / 2 - arrowLen);
          ctx.lineTo(-arrowLen / 2, -sh / 2);
          ctx.lineTo(arrowLen / 2, -sh / 2);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
      }
      ctx.restore();
    });

    if (onFurnitureDelete) {
      furniture.forEach((f) => {
        if (f.id !== selectedFurnitureId) return;
        const sw = f.type === "chair" || f.type === "robot"
          ? (f.type === "chair" ? CHAIR_SIZE : ROBOT_SIZE) * scale
          : f.type === "pot"
          ? POT_SIZE * scale
          : TABLE_W * scale;
        const sh = f.type === "chair" || f.type === "robot"
          ? (f.type === "chair" ? CHAIR_SIZE : ROBOT_SIZE) * scale
          : f.type === "pot"
          ? POT_SIZE * scale
          : TABLE_D * scale;
        const cx = toX(f.x);
        const cy = toY(f.y);
        const rot = f.type === "chair" || f.type === "robot" ? (f.rotation ?? 0) : 0;
        const angleRad = (-rot) * (Math.PI / 180);
        const halfExtX = (sw / 2) * Math.abs(Math.cos(angleRad)) + (sh / 2) * Math.abs(Math.sin(angleRad));
        const halfExtY = (sw / 2) * Math.abs(Math.sin(angleRad)) + (sh / 2) * Math.abs(Math.cos(angleRad));
        const btnX = cx + halfExtX + DELETE_BTN_R + 4;
        const btnY = cy - halfExtY - DELETE_BTN_R - 4;
        ctx.fillStyle = "#dc3545";
        ctx.strokeStyle = "#b02a37";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(btnX, btnY, DELETE_BTN_R, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = "#fff";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(btnX - 5, btnY - 5);
        ctx.lineTo(btnX + 5, btnY + 5);
        ctx.moveTo(btnX + 5, btnY - 5);
        ctx.lineTo(btnX - 5, btnY + 5);
        ctx.stroke();
      });
    }

    (data?.points ?? []).forEach((p) => {
      const x = toX(p.x);
      const y = toY(p.y);
      ctx.fillStyle = "#0066cc";
      ctx.strokeStyle = "#004499";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(x, y, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });
  }, [data, furniture, width, height, zoom, pan, selectedFurnitureId, onFurnitureDelete]);

  useEffect(() => {
    draw();
  }, [draw]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const preventScroll = (e: WheelEvent) => e.preventDefault();
    el.addEventListener("wheel", preventScroll, { passive: false });
    return () => el.removeEventListener("wheel", preventScroll);
  }, []);

  const getFurnitureSize = useCallback((f: FurnitureItem) => {
    const w = f.type === "chair" ? CHAIR_SIZE : f.type === "robot" ? ROBOT_SIZE : f.type === "pot" ? POT_SIZE : TABLE_W;
    const h = f.type === "chair" ? CHAIR_SIZE : f.type === "robot" ? ROBOT_SIZE : f.type === "pot" ? POT_SIZE : TABLE_D;
    if (f.type === "chair" || f.type === "robot") {
      const r = (w / 2) ** 2 + (h / 2) ** 2;
      return [r ** 0.5, r ** 0.5] as const;
    }
    return [w / 2, h / 2] as const;
  }, []);

  const hitTestDeleteButton = useCallback(
    (screenX: number, screenY: number): string | null => {
      const t = transformRef.current;
      if (!t || !selectedFurnitureId) return null;
      for (const f of furniture) {
        if (f.id !== selectedFurnitureId) continue;
        const [halfW, halfH] = getFurnitureSize(f);
        const sw = halfW * 2 * t.scale;
        const sh = halfH * 2 * t.scale;
        const cx = t.toX(f.x);
        const cy = t.toY(f.y);
        const rot = f.type === "chair" || f.type === "robot" ? (f.rotation ?? 0) : 0;
        const angleRad = (-rot) * (Math.PI / 180);
        const halfExtX = (sw / 2) * Math.abs(Math.cos(angleRad)) + (sh / 2) * Math.abs(Math.sin(angleRad));
        const halfExtY = (sw / 2) * Math.abs(Math.sin(angleRad)) + (sh / 2) * Math.abs(Math.cos(angleRad));
        const btnX = cx + halfExtX + DELETE_BTN_R + 4;
        const btnY = cy - halfExtY - DELETE_BTN_R - 4;
        if (Math.hypot(screenX - btnX, screenY - btnY) <= DELETE_BTN_R) return f.id;
      }
      return null;
    },
    [furniture, selectedFurnitureId, getFurnitureSize]
  );

  const hitTestFurniture = useCallback(
    (screenX: number, screenY: number): string | null => {
      const t = transformRef.current;
      if (!t) return null;
      const wx = t.fromX(screenX);
      const wy = t.fromY(screenY);
      for (let i = furniture.length - 1; i >= 0; i--) {
        const f = furniture[i];
        const [halfW, halfH] = getFurnitureSize(f);
        if (
          wx >= f.x - halfW &&
          wx <= f.x + halfW &&
          wy >= f.y - halfH &&
          wy <= f.y + halfH
        ) {
          return f.id;
        }
      }
      return null;
    },
    [furniture, getFurnitureSize]
  );

  const handleWheel = useCallback(
    (e: React.WheelEvent) => {
      e.preventDefault();
      const delta = e.deltaY > 0 ? -0.1 : 0.1;
      const newZoom = Math.max(0.2, Math.min(5, zoom + delta));
      if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        const mx = e.clientX - rect.left;
        const my = e.clientY - rect.top;
        const factor = newZoom / zoom;
        setPan((p) => ({
          x: mx - (mx - p.x) * factor,
          y: my - (my - p.y) * factor,
        }));
      }
      setZoom(newZoom);
    },
    [zoom]
  );

  const handleMouseDown = useCallback(
    (e: React.MouseEvent) => {
      const rect = containerRef.current?.getBoundingClientRect();
      if (!rect) return;
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;
      const deleteHitId = hitTestDeleteButton(mx, my);
      if (e.button === 0 && deleteHitId && onFurnitureDelete) {
        onFurnitureDelete(deleteHitId);
        onSelectFurniture(null);
        return;
      }
      const hitId = hitTestFurniture(mx, my);
      if (e.button === 0) {
        if (hitId) {
          onSelectFurniture(hitId);
          setDragFurnitureId(hitId);
          const f = furniture.find((x) => x.id === hitId)!;
          dragStart.current = {
            x: e.clientX,
            y: e.clientY,
            panX: pan.x,
            panY: pan.y,
            worldX: f.x,
            worldY: f.y,
          };
        } else {
          onSelectFurniture(null);
          setIsDragging(true);
          dragStart.current = {
            x: e.clientX,
            y: e.clientY,
            panX: pan.x,
            panY: pan.y,
            worldX: 0,
            worldY: 0,
          };
        }
      } else if (e.button === 2 && hitId && onFurnitureRotate) {
        const f = furniture.find((x) => x.id === hitId);
        if (f?.type === "chair" || f?.type === "robot") {
          e.preventDefault();
          setIsRotating(true);
          setDragFurnitureId(hitId);
          const t = transformRef.current;
          const cx = t ? t.toX(f.x) : mx;
          const cy = t ? t.toY(f.y) : my;
          const worldAngle = Math.atan2(my - cy, mx - cx) * (180 / Math.PI);
          rotateStart.current = { worldAngle, rotation: f.rotation ?? 0 };
        }
      }
    },
    [pan, furniture, hitTestFurniture, hitTestDeleteButton, onFurnitureDelete, onFurnitureRotate, onSelectFurniture]
  );

  const handleMouseMove = useCallback(
    (e: React.MouseEvent) => {
      const rect = containerRef.current?.getBoundingClientRect();
      if (!rect) return;
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;

      if (isRotating && dragFurnitureId && onFurnitureRotate) {
        const f = furniture.find((x) => x.id === dragFurnitureId);
        if (!f || (f.type !== "chair" && f.type !== "robot")) return;
        const t = transformRef.current;
        if (!t) return;
        const cx = t.toX(f.x);
        const cy = t.toY(f.y);
        const worldAngle = Math.atan2(my - cy, mx - cx) * (180 / Math.PI);
        const delta = worldAngle - rotateStart.current.worldAngle;
        let next = rotateStart.current.rotation - delta;
        while (next < 0) next += 360;
        while (next >= 360) next -= 360;
        onFurnitureRotate(dragFurnitureId, next);
      } else if (dragFurnitureId && !isRotating) {
        const t = transformRef.current;
        if (!t) return;
        const wx = t.fromX(mx);
        const wy = t.fromY(my);
        onFurnitureMove(dragFurnitureId, wx, wy);
      } else if (isDragging) {
        setPan({
          x: dragStart.current.panX + (e.clientX - dragStart.current.x),
          y: dragStart.current.panY + (e.clientY - dragStart.current.y),
        });
      }
    },
    [dragFurnitureId, isDragging, isRotating, furniture, onFurnitureMove, onFurnitureRotate]
  );

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
    setIsRotating(false);
    setDragFurnitureId(null);
  }, []);

  const handleMouseLeave = useCallback(() => {
    setIsDragging(false);
    setIsRotating(false);
    setDragFurnitureId(null);
  }, []);

  const handleContextMenu = useCallback((e: React.MouseEvent) => {
    if (isRotating) e.preventDefault();
  }, [isRotating]);

  return (
    <div
      ref={containerRef}
      onWheel={handleWheel}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseLeave}
      onContextMenu={handleContextMenu}
      style={{
        width: "100%",
        height: "100%",
        overflow: "hidden",
        cursor: isRotating ? "grab" : dragFurnitureId ? "move" : isDragging ? "grabbing" : "crosshair",
      }}
    >
      <canvas
        ref={canvasRef}
        width={width}
        height={height}
        style={{ display: "block", pointerEvents: "none" }}
      />
    </div>
  );
}
