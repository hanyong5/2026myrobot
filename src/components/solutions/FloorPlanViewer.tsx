"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import dynamic from "next/dynamic";
import { Input } from "@/components";
import { FloorPlan2D } from "./FloorPlan2D";

const FloorPlan3D = dynamic(() => import("./FloorPlan3D").then((m) => m.FloorPlan3D), {
  ssr: false,
});
import { useSolutionsView } from "@/contexts/SolutionsViewContext";
import { parseFloorPlanJson, createRectangleJson } from "./types";
import { findPath } from "./pathfinding";
import { useSolutionsStore } from "@/stores/solutionsStore";

const DEFAULT_RECT = { 가로: 5000, 세로: 4000 };

export function FloorPlanViewer() {
  const { viewMode } = useSolutionsView();
  const {
    furniture,
    sourceJson,
    appliedJson,
    dimInput,
    selectedFurnitureId,
    setFurniture,
    setSourceJson,
    setAppliedJson,
    setDimInput,
    setSelectedFurnitureId,
    addFurniture: addFurnitureStore,
    updateFurniturePosition,
    updateFurnitureRotation,
    deleteFurniture,
  } = useSolutionsStore();

  const [size, setSize] = useState({ width: 800, height: 600 });
  const data = parseFloorPlanJson(appliedJson);

  const addFurniture = useCallback(
    (type: "chair" | "table" | "robot" | "pot") => {
      const centerX = data?.points?.length
        ? data.points.reduce((s, p) => s + p.x, 0) / data.points.length
        : 5000;
      const centerY = data?.points?.length
        ? data.points.reduce((s, p) => s + p.y, 0) / data.points.length
        : 3000;
      addFurnitureStore({
        id: `${type}-${Date.now()}`,
        type,
        x: centerX,
        y: centerY,
        rotation: type === "chair" || type === "robot" ? 0 : undefined,
      });
    },
    [data?.points, addFurnitureStore]
  );

  const animRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const pathRef = useRef<{ x: number; y: number }[]>([]);
  const pathIdxRef = useRef(0);
  const robotIdRef = useRef<string | null>(null);
  const dataRef = useRef(data);
  const furnitureRef = useRef(furniture);
  const isRunningRef = useRef(false);
  dataRef.current = data;
  furnitureRef.current = furniture;

  const findNextPathAndRun = useCallback(() => {
    const rid = robotIdRef.current;
    const d = dataRef.current;
    const furn = furnitureRef.current;
    if (!rid || !d || !isRunningRef.current) return;
    const robot = furn.find((f) => f.id === rid);
    if (!robot) return;

    let minX = 0, maxX = 5000, minY = 0, maxY = 4000;
    if (d.points?.length) {
      minX = Infinity; maxX = -Infinity; minY = Infinity; maxY = -Infinity;
      d.points.forEach((p) => {
        minX = Math.min(minX, p.x);
        maxX = Math.max(maxX, p.x);
        minY = Math.min(minY, p.y);
        maxY = Math.max(maxY, p.y);
      });
    }
    const margin = 400;
    const targetX = minX + margin + Math.random() * Math.max(0, maxX - minX - margin * 2);
    const targetY = minY + margin + Math.random() * Math.max(0, maxY - minY - margin * 2);

    const path = findPath(robot.x, robot.y, targetX, targetY, d, furn, rid);
    if (path.length < 2) {
      pathRef.current = [{ x: robot.x, y: robot.y }, { x: robot.x, y: robot.y }];
      pathIdxRef.current = 1;
      return;
    }

    pathRef.current = path;
    pathIdxRef.current = 1;
  }, []);

  const moveRobot = useCallback(() => {
    const robot = furniture.find((f) => f.type === "robot");
    if (!robot || !data) return;
    if (animRef.current != null) {
      clearInterval(animRef.current);
      animRef.current = null;
    }
    isRunningRef.current = true;
    robotIdRef.current = robot.id;

    findNextPathAndRun();

    animRef.current = setInterval(() => {
      const path = pathRef.current;
      const idx = pathIdxRef.current;
      const rid = robotIdRef.current;
      if (!rid || !isRunningRef.current) {
        if (animRef.current) clearInterval(animRef.current);
        animRef.current = null;
        return;
      }
      if (idx >= path.length) {
        const last = path[path.length - 1];
        furnitureRef.current = furnitureRef.current.map((f) =>
          f.id === rid ? { ...f, x: last.x, y: last.y } : f
        );
        findNextPathAndRun();
        return;
      }
      const prevPt = path[idx - 1];
      const next = path[idx];
      const angle = Math.atan2(next.y - prevPt.y, next.x - prevPt.x) * (180 / Math.PI);
      const rot = 90 - angle;
      setFurniture((prev) =>
        prev.map((f) =>
          f.id === rid ? { ...f, x: next.x, y: next.y, rotation: rot } : f
        )
      );
      pathIdxRef.current = idx + 1;
    }, 160);
  }, [data, furniture, findNextPathAndRun]);

  const stopRobot = useCallback(() => {
    isRunningRef.current = false;
    if (animRef.current) {
      clearInterval(animRef.current);
      animRef.current = null;
    }
  }, []);

  useEffect(() => {
    const update = () =>
      setSize({
        width: window.innerWidth - 344,
        height: window.innerHeight - 104,
      });
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  const handleApplyJson = useCallback(() => {
    setAppliedJson(sourceJson);
  }, [sourceJson, setAppliedJson]);

  const handleApplyDimensions = useCallback(() => {
    const w = Number(dimInput.가로) || DEFAULT_RECT.가로;
    const h = Number(dimInput.세로) || DEFAULT_RECT.세로;
    const rectJson = createRectangleJson(w, h);
    setSourceJson(rectJson);
    setAppliedJson(rectJson);
  }, [dimInput, setSourceJson, setAppliedJson]);

  const handleSourceChange = useCallback(
    (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      setSourceJson(e.target.value);
    },
    [setSourceJson]
  );

  return (
    <div
      style={{
        display: "flex",
        height: "100%",
        minHeight: "calc(100vh - 104px)",
      }}
    >
      {/* 소스 패널 */}
      <div
        style={{
          width: 280,
          flexShrink: 0,
          borderRight: "1px solid #e8e8e8",
          display: "flex",
          flexDirection: "column",
          background: "#fafafa",
        }}
      >
        <div
          style={{
            padding: "12px 16px",
            borderBottom: "1px solid #e8e8e8",
            font: '600 13px/1.4 "Pretendard", sans-serif',
            color: "#333",
          }}
        >
          소스 JSON
        </div>
        <div style={{ flex: 1, overflow: "auto", padding: 16 }}>
          <Input
            as="textarea"
            placeholder="소스"
            name="source"
            value={sourceJson}
            onChange={handleSourceChange}
            style={{
              width: "100%",
              minHeight: 300,
              fontFamily: "monospace",
              fontSize: 12,
              color: "#000",
            }}
          />
          <button
            type="button"
            onClick={handleApplyJson}
            style={{
              marginTop: 12,
              width: "100%",
              padding: "10px 16px",
              background: "#0066cc",
              color: "#fff",
              border: "none",
              borderRadius: 6,
              fontSize: 14,
              fontWeight: 500,
              cursor: "pointer",
            }}
          >
            적용
          </button>

          <div
            style={{
              marginTop: 24,
              paddingTop: 20,
              borderTop: "1px solid #e8e8e8",
            }}
          >
            <div
              style={{
                font: '600 13px/1.4 "Pretendard", sans-serif',
                color: "#333",
                marginBottom: 12,
              }}
            >
              가로·세로 입력
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 12 }}>
              <div>
                <Input
                  label="가로 (mm)"
                  type="number"
                  placeholder="가로"
                  value={String(dimInput.가로)}
                  onChange={(e) =>
                    setDimInput((d) => ({ ...d, 가로: Number(e.target.value) || 0 }))
                  }
                />
              </div>
              <div>
                <Input
                  label="세로 (mm)"
                  type="number"
                  placeholder="세로"
                  value={String(dimInput.세로)}
                  onChange={(e) =>
                    setDimInput((d) => ({ ...d, 세로: Number(e.target.value) || 0 }))
                  }
                />
              </div>
            </div>
            <button
              type="button"
              onClick={handleApplyDimensions}
              style={{
                width: "100%",
                padding: "10px 16px",
                background: "#333",
                color: "#fff",
                border: "none",
                borderRadius: 6,
                fontSize: 14,
                fontWeight: 500,
                cursor: "pointer",
              }}
            >
              입력 적용
            </button>

            <div
              style={{
                marginTop: 20,
                paddingTop: 16,
                borderTop: "1px solid #e8e8e8",
              }}
            >
              <div
                style={{
                  font: '600 13px/1.4 "Pretendard", sans-serif',
                  color: "#333",
                  marginBottom: 10,
                }}
              >
                가구 샘플
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                <button
                  type="button"
                  onClick={() => addFurniture("chair")}
                  style={{
                    flex: 1,
                    padding: "10px 12px",
                    background: "#f0f0f0",
                    color: "#333",
                    border: "1px solid #ddd",
                    borderRadius: 6,
                    fontSize: 13,
                    cursor: "pointer",
                  }}
                >
                  의자샘플
                </button>
                <button
                  type="button"
                  onClick={() => addFurniture("table")}
                  style={{
                    flex: 1,
                    padding: "10px 12px",
                    background: "#f0f0f0",
                    color: "#333",
                    border: "1px solid #ddd",
                    borderRadius: 6,
                    fontSize: 13,
                    cursor: "pointer",
                  }}
                >
                  테이블샘플
                </button>
                <button
                  type="button"
                  onClick={() => addFurniture("robot")}
                  style={{
                    flex: 1,
                    padding: "10px 12px",
                    background: "#f0f0f0",
                    color: "#333",
                    border: "1px solid #ddd",
                    borderRadius: 6,
                    fontSize: 13,
                    cursor: "pointer",
                  }}
                >
                  로봇샘플
                </button>
                <button
                  type="button"
                  onClick={() => addFurniture("pot")}
                  style={{
                    flex: 1,
                    padding: "10px 12px",
                    background: "#f0f0f0",
                    color: "#333",
                    border: "1px solid #ddd",
                    borderRadius: 6,
                    fontSize: 13,
                    cursor: "pointer",
                  }}
                >
                  화분샘플
                </button>
              </div>
              {furniture.some((f) => f.type === "robot") && (
                <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
                  <button
                    type="button"
                    onClick={moveRobot}
                    style={{
                      flex: 1,
                      padding: "10px 12px",
                      background: "#0066cc",
                      color: "#fff",
                      border: "none",
                      borderRadius: 6,
                      fontSize: 13,
                      cursor: "pointer",
                    }}
                  >
                    로봇움직이기
                  </button>
                  <button
                    type="button"
                    onClick={stopRobot}
                    style={{
                      flex: 1,
                      padding: "10px 12px",
                      background: "#dc3545",
                      color: "#fff",
                      border: "none",
                      borderRadius: 6,
                      fontSize: 13,
                      cursor: "pointer",
                    }}
                  >
                    멈춤
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* 2D / 3D 뷰 */}
      <div style={{ flex: 1, minWidth: 0, position: "relative" }}>
        {viewMode === "2d" ? (
          <FloorPlan2D
            data={data}
            furniture={furniture}
            onFurnitureMove={updateFurniturePosition}
            onFurnitureRotate={updateFurnitureRotation}
            onFurnitureDelete={deleteFurniture}
            selectedFurnitureId={selectedFurnitureId}
            onSelectFurniture={setSelectedFurnitureId}
            width={size.width}
            height={size.height}
          />
        ) : (
          <div style={{ width: "100%", height: "calc(100vh - 104px)" }}>
            <FloorPlan3D data={data} furniture={furniture} />
          </div>
        )}
      </div>
    </div>
  );
}
