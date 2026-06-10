import type { Metadata } from "next";
import { Footer } from "@/components/public/Footer";
import { Header } from "@/components/public/Header";
import "./globals.css";

export const metadata: Metadata = {
  title: "Quan Ly Nha Tro",
  description: "Website quan ly nha tro"
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi">
      <body>
        <Header />
        {children}
        <Footer />
      </body>
    </html>
  );
}
