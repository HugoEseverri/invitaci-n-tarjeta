import type { Metadata, Viewport } from 'next'
import { Cormorant_Garamond, Great_Vibes, Montserrat } from 'next/font/google'
import { ToastContainer } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'
import './globals.css'
import { EVENT } from '@/lib/event'

const montserrat = Montserrat({ variable: '--font-montserrat', subsets: ['latin'] })
const cormorant = Cormorant_Garamond({ variable: '--font-cormorant', subsets: ['latin'], weight: ['400', '500', '600', '700'] })
const greatVibes = Great_Vibes({ variable: '--font-great-vibes', subsets: ['latin'], weight: '400' })

export const metadata: Metadata = {
    title: `Mis XV · ${EVENT.quinceanera}`,
    description: `Invitación digital a los 15 años de ${EVENT.quinceanera}. Confirmá tu asistencia.`,
    icons: { icon: '/vector.jpg' },
}

export const viewport: Viewport = {
    themeColor: '#f6e7e2',
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
    return (
        <html lang="es">
            <body className={`${montserrat.variable} ${cormorant.variable} ${greatVibes.variable} antialiased`}>
                {children}
                <ToastContainer position="top-center" autoClose={3000} closeOnClick pauseOnHover theme="light" />
            </body>
        </html>
    )
}
