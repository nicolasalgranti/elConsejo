import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: '~*~ El Consejo ~*~',
  description: 'Cinco filósofos votan sobre tu dilema.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
