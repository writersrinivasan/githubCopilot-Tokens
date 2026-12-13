import "./globals.css";

export const metadata = {
  title: "Tokenwise | The hands-on tokenomics lab",
  description: "A three-hour, hands-on workshop for more effective coding agents.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
