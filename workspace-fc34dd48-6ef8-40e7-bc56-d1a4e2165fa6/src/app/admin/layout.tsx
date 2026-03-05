import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "管理员后台 - AD Dashboard",
  description: "管理员后台管理系统",
  robots: "noindex, nofollow",
};

export default function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return children;
}
