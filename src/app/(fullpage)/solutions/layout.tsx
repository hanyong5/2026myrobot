import SolutionsLayoutClient from "./SolutionsLayoutClient";

export default function SolutionsLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <SolutionsLayoutClient>{children}</SolutionsLayoutClient>;
}
