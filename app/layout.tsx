// @ts-ignore: side-effect import of CSS without type declarations
import './globals.css'
import React from 'react'
export const metadata = { title: 'Test - Shortener' }
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        {children}
      </body>
    </html>
  )
}
