
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "PokéPortal | Pokémon Trainer Hub",
  description: "Welcome to your Pokémon Trainer Portal.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
