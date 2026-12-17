import type { Metadata, Viewport } from "next";
import { Amiri, Cormorant_Garamond, Great_Vibes, Jost } from "next/font/google";
import "./globals.css";

const script = Great_Vibes({ variable: "--font-script", weight: "400", subsets: ["latin"] });
const serif = Cormorant_Garamond({ variable: "--font-serif", weight: ["400", "500", "600"], style: ["normal", "italic"], subsets: ["latin"] });
const sans = Jost({ variable: "--font-sans-ui", weight: ["400", "500"], subsets: ["latin"] });
const arabic = Amiri({ variable: "--font-arabic", weight: ["400", "700"], subsets: ["arabic"] });

export const metadata: Metadata = {
  title: "Tahbib & Prova · 22 January 2027",
  description:
    "You are warmly invited to the wedding of Umma Jamila Prova & Tahbib Manzoor — Friday, 22 January 2027, 7:00 PM, Xinxian Restaurant, Dhaka.",
  icons: { icon: "/img/tp-seal.webp" },
};

export const viewport: Viewport = { themeColor: "#F8F3E9", width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${script.variable} ${serif.variable} ${sans.variable} ${arabic.variable} antialiased`}>
      <body>{children}</body>
    </html>
  );
}
