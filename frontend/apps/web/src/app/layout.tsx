import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    template: "%s | සන්දේශය (Sandeshaya)",
    default: "සන්දේශය (Sandeshaya) | National Digital News Platform",
  },
  description:
    "Sri Lanka's leading digital journalism platform providing credible news, insightful analysis, and timely national reporting.",
  metadataBase: new URL(process.env.APP_URL || "http://localhost:3000"),
};

// Applies the reader's saved theme before first paint, so light mode doesn't flash dark.
const themeInitScript = `try{var t=localStorage.getItem("sandeshaya-theme");if(t==="light"||t==="dark")document.documentElement.setAttribute("data-theme",t)}catch(e){}`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="si"
      data-theme="dark"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        {/* Plain inline script so it runs while the HTML is parsed, before first paint */}
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-full flex flex-col bg-background text-foreground">
        {children}
      </body>
    </html>
  );
}
