import type { Metadata } from 'next';
import './globals.css';
import { StudySetProvider } from '@/context/StudySetContext';
import { Navbar } from '@/components/layout/Navbar';

export const metadata: Metadata = {
  title: 'Flashcard — Learn anything',
  description: 'A Quizlet-like flashcard study app',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-gray-50 min-h-screen">
        <StudySetProvider>
          <Navbar />
          <main className="max-w-5xl mx-auto px-4 py-8">{children}</main>
        </StudySetProvider>
      </body>
    </html>
  );
}
