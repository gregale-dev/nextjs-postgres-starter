export const metadata = {
  title: 'Next.js + Postgres Starter on Gregale',
  description: 'Next.js App Router with standalone output, release-command migrations, and managed PostgreSQL 17.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body style={{ fontFamily: 'system-ui, sans-serif', maxWidth: 720, margin: '2rem auto', padding: '0 1rem' }}>
        {children}
      </body>
    </html>
  );
}
