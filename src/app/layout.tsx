import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Lato, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const lato = Lato({
  variable: "--font-lato",
  subsets: ["latin"],
  weight: ["400", "700"],
});

const jetbrains = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Shadow Ascension",
  description: "Build the engine. Develop the athlete. Reinforce the structure. A whole-person development system organised around a Hunter identity.",
  keywords: ["Shadow Ascension", "Calisthenics", "Mastery Forge", "Gibborim Protocol", "Hunter System", "Weight Training", "Athletic Mastery", "Structural Fortress"],
  authors: [{ name: "Shadow Ascension" }],
  icons: { icon: "/logo.svg" },
  openGraph: {
    title: "Shadow Ascension",
    description: "Build the engine. Develop the athlete. Reinforce the structure.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${jakarta.variable} ${lato.variable} ${jetbrains.variable} antialiased bg-background text-foreground`}>
        {children}
        <Toaster />
      </body>
    </html>
  );
}
