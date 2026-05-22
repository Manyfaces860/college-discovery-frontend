import "./globals.css";

export const metadata = {
  title: "CollegeCompass – Discover Your Perfect College",
  description: "Search, compare, and predict colleges across India. Make informed admission decisions.",
  keywords: "college search, JEE, NIT, IIT, MBA, placements, India",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;600;700&family=DM+Sans:wght@300;400;500;600&family=JetBrains+Mono:wght@400;500&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-body bg-ink-50 text-ink-900 antialiased">{children}</body>
    </html>
  );
}
