import type { Metadata, Viewport } from "next";
import { Inter, Geist_Mono } from "next/font/google";
import { Toaster } from "@/components/ui/sonner";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const viewport: Viewport = {
  themeColor: "#0f1b24",
  colorScheme: "dark",
};

export const metadata: Metadata = {
  title: {
    default: "MediFlow — Clinical Appointment & Patient Flow",
    template: "%s | MediFlow",
  },
  description:
    "Real-time walk-in token queue, conflict-free appointment scheduling, digital consultations, and automated patient notifications for clinics.",
  applicationName: "MediFlow",
  keywords: [
    "MediFlow",
    "clinic management",
    "patient queue",
    "appointment scheduling",
    "consultations",
    "healthcare workflow",
  ],
  authors: [{ name: "Jaiganesh" }],
  creator: "Jaiganesh",
  openGraph: {
    type: "website",
    siteName: "MediFlow",
    title: "MediFlow — Clinical Appointment & Patient Flow",
    description:
      "Coordinate clinic queues, appointments, consultations, and real-time patient notifications in one workspace.",
  },
  twitter: {
    card: "summary",
    title: "MediFlow — Clinical Appointment & Patient Flow",
    description:
      "Real-time patient queue, conflict-free scheduling, and digital consultations for clinics.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body
        className={`${inter.variable} ${geistMono.variable} font-sans antialiased`}
      >
        {children}
        <Toaster richColors position="top-right" />
      </body>
    </html>
  );
}
