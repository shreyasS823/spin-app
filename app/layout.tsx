import './globals.css'

export const metadata = {
  title: 'SPIN - Smart Pickup Ironing Network',
  description: 'Book ironing services near you in Chennai',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <div className="min-h-screen max-w-md mx-auto relative">
          {children}
        </div>
      </body>
    </html>
  )
}