"use client";

import Link from "next/link";
import {
  SolutionsViewProvider,
  useSolutionsView,
} from "@/contexts/SolutionsViewContext";

function SolutionsLayoutInner({ children }: { children: React.ReactNode }) {
  const { viewMode, setViewMode } = useSolutionsView();

  return (
    <div
      style={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}
    >
      <header
        style={{
          height: 56,
          padding: "0 24px",
          background: "#f0f0f0",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          borderBottom: "1px solid #e8e8e8",
        }}
      >
        <div style={{ width: 40 }} />
        <Link
          href="/"
          style={{
            padding: "8px 20px",
            background: "#0066cc",
            color: "#fff",
            borderRadius: 6,
            fontSize: 14,
            textDecoration: "none",
            fontWeight: 500,
          }}
        >
          나가기
        </Link>
      </header>

      <main
        style={{
          flex: 1,
          display: "flex",
          background: "#fff",
        }}
      >
        <aside
          style={{
            width: 64,
            background: "#f0f0f0",
            borderRight: "1px solid #e8e8e8",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            paddingTop: 24,
            gap: 8,
          }}
        >
          {[1, 2, 3, 4, 5].map((i) => (
            <div
              key={i}
              style={{
                width: 40,
                height: 40,
                background: i === 4 ? "#0066cc" : "#ddd",
                borderRadius: 8,
              }}
            />
          ))}
        </aside>

        <div
          style={{
            flex: 1,
            minHeight: "calc(100vh - 56px)",
            paddingBottom: 48,
            background: "#fff",
          }}
        >
          {children}
        </div>
      </main>

      <footer
        style={{
          position: "fixed",
          bottom: 0,
          left: 0,
          right: 0,
          height: 48,
          padding: "0 24px",
          background: "#f0f0f0",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          borderTop: "1px solid #e8e8e8",
          zIndex: 100,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <button
            type="button"
            onClick={() => setViewMode("2d")}
            style={{
              padding: "6px 14px",
              background: viewMode === "2d" ? "#0066cc" : "transparent",
              color: viewMode === "2d" ? "#fff" : "#666",
              border: viewMode === "2d" ? "none" : "1px solid #ccc",
              borderRadius: 6,
              fontSize: 13,
              cursor: "pointer",
            }}
          >
            2D
          </button>
          <button
            type="button"
            onClick={() => setViewMode("3d")}
            style={{
              padding: "6px 14px",
              background: viewMode === "3d" ? "#0066cc" : "transparent",
              color: viewMode === "3d" ? "#fff" : "#666",
              border: viewMode === "3d" ? "none" : "1px solid #ccc",
              borderRadius: 6,
              fontSize: 13,
              cursor: "pointer",
            }}
          >
            3D
          </button>
        </div>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <button
            type="button"
            style={{
              padding: "6px 14px",
              background: "transparent",
              color: "#666",
              border: "1px solid #ccc",
              borderRadius: 6,
              fontSize: 13,
              cursor: "pointer",
            }}
          >
            이미지 저장
          </button>
          <button
            type="button"
            style={{
              padding: "6px 14px",
              background: "transparent",
              color: "#666",
              border: "1px solid #ccc",
              borderRadius: 6,
              fontSize: 13,
              cursor: "pointer",
            }}
          >
            확대
          </button>
          <button
            type="button"
            style={{
              padding: "6px 14px",
              background: "transparent",
              color: "#666",
              border: "1px solid #ccc",
              borderRadius: 6,
              fontSize: 13,
              cursor: "pointer",
            }}
          >
            축소
          </button>
          <span style={{ fontSize: 12, color: "#888" }}>mm</span>
        </div>
      </footer>
    </div>
  );
}

export default function SolutionsLayoutClient({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <SolutionsViewProvider>
      <SolutionsLayoutInner>{children}</SolutionsLayoutInner>
    </SolutionsViewProvider>
  );
}
