import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "منصة ضمان الجودة والاعتماد الأكاديمي - جامعة الأزهر",
  description: "البيئة الرقمية لضمان الجودة والتدريب",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ar" dir="rtl">
      <body>{children}</body>
    </html>
  );
}
