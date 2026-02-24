import { Header, Footer } from "@/components";
import { layoutConfig } from "@/config";

export default function MainLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <>
      <Header />
      <main
        style={{
          padding: layoutConfig.mainPadding,
          marginTop: layoutConfig.mainMarginTop,
          minHeight: "100vh",
        }}
      >
        {children}
      </main>
      <Footer />
    </>
  );
}
