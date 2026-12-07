import type { Metadata, Viewport } from "next";
import { Fraunces, Manrope, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { site } from "@/lib/site";

import { ConvexAuthNextjsServerProvider } from "@convex-dev/auth/nextjs/server";
import { ThemeProvider } from "@/providers/theme-provider";
import { Toaster } from "@/components/ui/sonner";
import { QueryProvider } from "@/providers/query-provider";
import { ConvexClientProvider } from "@/providers/convex-auth-provider";
import { TooltipProvider } from "@/components/ui/tooltip";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  applicationName: site.name,
  title: {
    template: "%s | Aims Achievers Network",
    default: "Aims Achievers Network: awards voting, nominations and tickets in Ghana"
  },
  description: site.description,
  keywords: ["awards voting Ghana", "online voting platform", "USSD voting", "Mobile Money voting", "event ticketing Ghana", "QR tickets", "award nominations", "campus awards", "Aims Achievers Network"],
  authors: [{ name: "Aims Achievers Network" }],
  openGraph: {
    title: "Aims Achievers Network",
    description: site.description,
    url: site.url,
    siteName: "Aims Achievers Network",
    locale: "en_GH",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Aims Achievers Network",
    description: site.description,
  },
};

// Colours the mobile browser bar to match the page in each theme
export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#FFFFFF" },
    { media: "(prefers-color-scheme: dark)", color: "#121C2C" },
  ],
};

const fraunces = Fraunces({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-fraunces",
  display: "swap",
});
const manrope = Manrope({ subsets: ["latin"], variable: "--font-manrope", display: "swap" });
const jetbrains = JetBrains_Mono({ subsets: ["latin"], variable: "--font-jetbrains", display: "swap" });

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ConvexAuthNextjsServerProvider>
      <html lang="en" suppressHydrationWarning>
        <body className={`${fraunces.variable} ${manrope.variable} ${jetbrains.variable} antialiased`}>
          <ConvexClientProvider>
            <ThemeProvider
              attribute="class"
              defaultTheme="system"
              enableSystem
              disableTransitionOnChange
            >
              <QueryProvider>
                <TooltipProvider>
                  {children}
                </TooltipProvider>
                <Toaster position={"top-center"} richColors />
              </QueryProvider>
            </ThemeProvider>
          </ConvexClientProvider>
        </body>
      </html>
    </ConvexAuthNextjsServerProvider>
  );
}