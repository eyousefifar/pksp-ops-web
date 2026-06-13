import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "PKSP ERP",
  description: "رابط کاربری فارسی سامانه ERP شرکت PKSP",
};

type RootLayoutProps = {
  children: React.ReactNode;
};

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang="fa" dir="rtl">
      <body>{children}</body>
    </html>
  );
}

