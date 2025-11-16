import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'AdGen - AI Ad Image Generator',
  description: 'Create high-quality promotional images for Facebook & Instagram',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <nav className="bg-gradient-to-r from-primary to-secondary text-white shadow-lg">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between h-16 items-center">
              <div className="flex items-center">
                <h1 className="text-2xl font-bold">AdGen</h1>
                <span className="ml-2 text-sm opacity-90">AI Ad Generator</span>
              </div>
              <div className="flex space-x-4">
                <a href="/" className="hover:bg-white/20 px-3 py-2 rounded-md">
                  Create Ad
                </a>
              </div>
            </div>
          </div>
        </nav>
        <main className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
          {children}
        </main>
      </body>
    </html>
  )
}
