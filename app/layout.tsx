import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ScopeLab — CSS @scope Donut-Scope & @layer Cascade Studio",
  description:
    "Interactive TypeScript studio for visualizing CSS @scope lower-bound donut boundaries and @layer cascade priority.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="apple-font min-h-screen antialiased selection:bg-amber-500/20">
        {children}
      </body>
    </html>
  );
}
