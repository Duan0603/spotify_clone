// KHÔNG dùng "use client" ở đây
import "./globals.css";
import AuthProvider from "./components/AuthProvider"; // Chú ý đường dẫn import

export const metadata = {
  title: "Spotify Clone",
  description: "Spotify Clone built with Next.js",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body suppressHydrationWarning>
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
