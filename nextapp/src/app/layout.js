import './globals.css';
import Providers from '@/components/Providers';

export const metadata = {
  title: 'Arohak LMS',
  description: 'Learning Management System',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  );
}
