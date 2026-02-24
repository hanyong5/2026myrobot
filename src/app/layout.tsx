import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Robot Solutions",
  description: "로봇 시뮬레이션, 경로 설계, 제어 솔루션",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
