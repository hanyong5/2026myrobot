"use client";

import { useRef } from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import type { FloorPlanData, FurnitureItem } from "./types";

interface FloorPlan3DProps {
  data: FloorPlanData | null;
  furniture?: FurnitureItem[];
}

const S = 0.001;

function Chair3D({ x, z, rotation = 0 }: { x: number; z: number; rotation?: number }) {
  const seat = 0.45;
  const backH = 0.5;
  const rotY = (Math.PI / 180) * (180 - rotation);
  return (
    <group position={[x * S, 0, -z * S]} rotation={[0, rotY, 0]}>
      <mesh position={[0, seat / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[seat, seat, seat]} />
        <meshStandardMaterial color="#8b7355" />
      </mesh>
      <mesh position={[0, seat + backH / 2, -seat / 2]} castShadow>
        <boxGeometry args={[seat, backH, 0.05]} />
        <meshStandardMaterial color="#8b7355" />
      </mesh>
    </group>
  );
}

function Robot3D({ x, z, rotation = 0 }: { x: number; z: number; rotation?: number }) {
  const radius = 0.25;
  const bodyH = 0.5;
  const headH = 0.25;
  const headR = radius * 0.8;
  const rotY = (Math.PI / 180) * (180 - rotation);
  return (
    <group position={[x * S, 0, -z * S]} rotation={[0, rotY, 0]}>
      <mesh position={[0, bodyH / 2, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[radius, radius, bodyH, 16]} />
        <meshStandardMaterial color="#888888" />
      </mesh>
      <mesh position={[0, bodyH + headH / 2, 0]} castShadow>
        <cylinderGeometry args={[headR, headR, headH, 16]} />
        <meshStandardMaterial color="#666666" />
      </mesh>
    </group>
  );
}

function Pot3D({ x, z }: { x: number; z: number }) {
  const r = 0.15;
  const h = 0.25;
  return (
    <group position={[x * S, 0, -z * S]}>
      <mesh position={[0, h / 2, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[r, r * 1.1, h, 16]} />
        <meshStandardMaterial color="#c47222" />
      </mesh>
      <mesh position={[0, h + 0.1, 0]} castShadow>
        <sphereGeometry args={[r * 1.1, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.6]} />
        <meshStandardMaterial color="#2d5a27" />
      </mesh>
    </group>
  );
}

function Table3D({ x, z }: { x: number; z: number }) {
  const tw = 1.2, td = 0.8, th = 0.75;
  return (
    <group position={[x * S, 0, -z * S]}>
      <mesh position={[0, th, 0]} castShadow receiveShadow>
        <boxGeometry args={[tw, 0.05, td]} />
        <meshStandardMaterial color="#654321" />
      </mesh>
      {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sz], i) => (
        <mesh
          key={i}
          position={[(tw / 2 - 0.05) * sx, th / 2, (td / 2 - 0.05) * sz]}
          castShadow
        >
          <boxGeometry args={[0.05, th, 0.05]} />
          <meshStandardMaterial color="#4a3520" />
        </mesh>
      ))}
    </group>
  );
}

function Floor({ data }: { data: FloorPlanData }) {
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  data.points.forEach((p) => {
    minX = Math.min(minX, p.x);
    maxX = Math.max(maxX, p.x);
    minY = Math.min(minY, p.y);
    maxY = Math.max(maxY, p.y);
  });
  const scale = 0.001;
  const rangeX = maxX === -Infinity ? 5000 : maxX - minX;
  const rangeY = maxY === -Infinity ? 5000 : maxY - minY;
  const w = Math.max(rangeX * scale, 1);
  const d = Math.max(rangeY * scale, 1);
  const cx = (minX === Infinity ? 0 : (minX + maxX) / 2) * scale;
  const cz = -(minY === Infinity ? 0 : (minY + maxY) / 2) * scale;

  return (
    <mesh position={[cx, 0, cz]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[w, d]} />
      <meshStandardMaterial color="#e8dcc8" />
    </mesh>
  );
}

function Walls({ data }: { data: FloorPlanData }) {
  const pointMap = new Map(data.points.map((p) => [p.id, p]));

  return (
    <group>
      {data.walls.map((wall) => {
        const pa = pointMap.get(wall.a);
        const pb = pointMap.get(wall.b);
        if (!pa || !pb) return null;

        const dx = pb.x - pa.x;
        const dy = pb.y - pa.y;
        const length = Math.hypot(dx, dy) || 0.001;

        const midX = (pa.x + pb.x) / 2;
        const midY = (pa.y + pb.y) / 2;
        const angle = Math.atan2(dy, dx);
        const scale = 0.001;

        return (
          <group
            key={wall.id}
            position={[midX * scale, (wall.height / 2) * scale, -midY * scale]}
            rotation={[0, angle, 0]}
          >
            <mesh castShadow receiveShadow>
              <boxGeometry
                args={[length * scale, wall.height * scale, wall.thickness * scale]}
              />
              <meshStandardMaterial color="#c0c0c0" transparent opacity={0.25} />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

export function FloorPlan3D({ data, furniture = [] }: FloorPlan3DProps) {
  const hasData = data && data.walls.length > 0;
  if (!hasData && furniture.length === 0) {
    return (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#ffffff",
          color: "#666",
          font: '14px "Pretendard", sans-serif',
        }}
      >
        유효한 도면 JSON을 입력하세요.
      </div>
    );
  }

  let minX = 0, maxX = 5000, minY = 0, maxY = 4000;
  if (data?.points?.length) {
    minX = Infinity; maxX = -Infinity; minY = Infinity; maxY = -Infinity;
    data.points.forEach((p) => {
      minX = Math.min(minX, p.x);
      maxX = Math.max(maxX, p.x);
      minY = Math.min(minY, p.y);
      maxY = Math.max(maxY, p.y);
    });
  }
  furniture.forEach((f) => {
    const hw = f.type === "chair" ? 225 : f.type === "robot" ? 250 : f.type === "pot" ? 150 : 600;
    const hh = f.type === "chair" ? 225 : f.type === "robot" ? 250 : f.type === "pot" ? 150 : 400;
    minX = Math.min(minX, f.x - hw);
    maxX = Math.max(maxX, f.x + hw);
    minY = Math.min(minY, f.y - hh);
    maxY = Math.max(maxY, f.y + hh);
  });
  const scale = 0.001;
  const centerX = (minX + maxX) / 2 * scale;
  const centerZ = -(minY + maxY) / 2 * scale;
  const maxDim = Math.max((maxX - minX) * scale, (maxY - minY) * scale, 1);

  const target: [number, number, number] = [centerX, 0, centerZ];
  const dist = maxDim * 1.2;
  const camY = maxDim * 0.6;

  return (
    <div style={{ width: "100%", height: "100%", background: "#ffffff" }}>
      <Canvas
        gl={{ alpha: false, antialias: true }}
        camera={{
          position: [centerX + dist * 0.7, camY, centerZ + dist * 0.7],
          fov: 50,
        }}
        shadows
      >
        <color attach="background" args={["#ffffff"]} />
        <ambientLight intensity={0.7} />
        <directionalLight
          position={[maxDim * 2, maxDim * 2, maxDim * 2]}
          intensity={1.2}
          castShadow
          shadow-mapSize={[2048, 2048]}
          shadow-camera-far={maxDim * 4}
          shadow-camera-left={-maxDim * 2}
          shadow-camera-right={maxDim * 2}
          shadow-camera-top={maxDim * 2}
          shadow-camera-bottom={-maxDim * 2}
        />
        {hasData ? (
          <>
            <Floor data={data!} />
            <Walls data={data!} />
          </>
        ) : (
          <mesh
            position={[centerX, 0, centerZ]}
            rotation={[-Math.PI / 2, 0, 0]}
            receiveShadow
          >
            <planeGeometry args={[maxDim * 2, maxDim * 2]} />
            <meshStandardMaterial color="#e8dcc8" />
          </mesh>
        )}
        {furniture.map((f) =>
          f.type === "chair" ? (
            <Chair3D key={f.id} x={f.x} z={f.y} rotation={f.rotation ?? 0} />
          ) : f.type === "robot" ? (
            <Robot3D key={f.id} x={f.x} z={f.y} rotation={f.rotation ?? 0} />
          ) : f.type === "pot" ? (
            <Pot3D key={f.id} x={f.x} z={f.y} />
          ) : (
            <Table3D key={f.id} x={f.x} z={f.y} />
          )
        )}
        <OrbitControls
          target={target}
          enablePan
          enableZoom
          enableRotate
          minDistance={maxDim * 0.3}
          maxDistance={maxDim * 4}
        />
      </Canvas>
    </div>
  );
}
