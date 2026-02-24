export default function FullpageLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div
      style={{
        minHeight: "100vh",
        width: "100%",
        background: "#f8f8f8",
        overflow: "auto",
      }}
    >
      {children}
    </div>
  );
}
