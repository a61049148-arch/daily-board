import "./globals.css";

export const metadata = {
  title: "Daily Board",
  description: "Tasks, people and plans for every business, in one place.",
  manifest: "/manifest.webmanifest",
  appleWebApp: { capable: true, title: "Daily Board", statusBarStyle: "black-translucent" },
  icons: { icon: "/icons/icon-192.png", apple: "/icons/apple-touch-icon.png" },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f4f4f7" },
    { media: "(prefers-color-scheme: dark)", color: "#060607" },
  ],
};

// Dec 15: the dark app look is the default; everyone moves to it once, after that their own choice stands.
const THEME_SCRIPT = "try{if(!localStorage.getItem('db-look2')){localStorage.setItem('db-theme','dark');localStorage.setItem('db-look2','1')}var t=localStorage.getItem('db-theme')||'dark';if(t==='light'||t==='dark')document.documentElement.dataset.theme=t}catch(e){document.documentElement.dataset.theme='dark'}";

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Apply the saved light/dark choice before first paint so the page doesn't flash. */}
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
        {/* DM Sans is the Health HQ typeface; only the Health view uses it. */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link href="https://fonts.googleapis.com/css2?family=Fustat:wght@300;400;500;600;700&display=swap" rel="stylesheet" />
        <link href="https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,600;9..40,700&display=swap" rel="stylesheet" />
      </head>
      <body>{children}</body>
    </html>
  );
}
