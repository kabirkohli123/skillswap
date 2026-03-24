import type { Metadata } from 'next';
import { Toaster } from 'react-hot-toast';
import './globals.css';

export const metadata: Metadata = {
  title: 'SkillSwap - Learn & Share Skills',
  description: 'Connect with people to exchange skills and knowledge.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="antialiased font-sans text-gray-900 bg-gray-100">
        <Toaster position="top-center" toastOptions={{ duration: 3000, style: { background: '#111827', color: '#fff', borderRadius: '9999px', padding: '12px 24px', fontSize: '14px', fontWeight: '500', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)' }, success: { iconTheme: { primary: '#10B981', secondary: '#fff' } } }} />
        <div className="max-w-md mx-auto min-h-screen bg-[#F8F9FA] relative shadow-[0_0_50px_rgba(0,0,0,0.1)] sm:border-x sm:border-gray-200 overflow-x-hidden pb-24">
          {children}
        </div>
      </body>
    </html>
  );
}
