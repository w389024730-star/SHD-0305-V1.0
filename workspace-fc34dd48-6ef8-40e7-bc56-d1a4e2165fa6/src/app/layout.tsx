import type { Metadata } from "next";
import { Inter, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { AuthProvider } from "@/contexts/AuthContext";
import { UserPermissionProvider } from "@/contexts/UserPermissionContext";

const inter = Inter({
  variable: "--font-sans",
  subsets: ["latin"],
  display: "swap",
});

const ibmPlexMono = IBM_Plex_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "AD Dashboard - 广告数据分析系统",
  description: "专业的广告数据分析工具，帮助运营管理者分析广告数据",
  keywords: ["广告数据分析", "ROAS", "Campaign", "Dashboard"],
  authors: [{ name: "SHD Technology" }],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN" suppressHydrationWarning>
      <body
        className={`${inter.variable} ${ibmPlexMono.variable} font-sans antialiased bg-background text-foreground`}
        suppressHydrationWarning
      >
        <AuthProvider>
          <UserPermissionProvider>
            {children}
            <Toaster />
          </UserPermissionProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
