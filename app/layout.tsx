import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Mahek Abdul-Wahid",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
