import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import Client from "@/shared/layout/client";
import Navbar from "@/components/shared/navbar";
import Query from "@/components/shared/layout/query";
import { AuthProvider } from "@/components/shared/auth/auth-context";

const geistSans = localFont({
  src: "./fonts/GeistVF.woff",
  variable: "--font-geist-sans",
  weight: "100 900",
});
const geistMono = localFont({
  src: "./fonts/GeistMonoVF.woff",
  variable: "--font-geist-mono",
  weight: "100 900",
});

export const metadata: Metadata = {
  title: "AI EPUB Translator",
  description: "AI-Powered Book Translation Platform",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <Query>
          <AuthProvider>
            <Client>
              <Navbar />
              {children}
            </Client>
          </AuthProvider>
        </Query>
      </body>
    </html>
  );
}
