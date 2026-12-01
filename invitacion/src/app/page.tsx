'use client'

import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import Envelope from '@/components/Envelope'
import InvitationCard from '@/components/InvitationCard'
import Petals from '@/components/Petals'

const OPENED_KEY = 'xv-invitacion:sobre-abierto'

export default function Home() {
    // null = todavía no sabemos si mostrar el sobre (evita parpadeos)
    const [opened, setOpened] = useState<boolean | null>(null)

    useEffect(() => {
        try {
            setOpened(sessionStorage.getItem(OPENED_KEY) === '1')
        } catch {
            setOpened(false)
        }
    }, [])

    const handleOpened = () => {
        try {
            sessionStorage.setItem(OPENED_KEY, '1')
        } catch {
            // ignorar
        }
        setOpened(true)
    }

    const replay = () => {
        try {
            sessionStorage.removeItem(OPENED_KEY)
        } catch {
            // ignorar
        }
        setOpened(false)
    }

    return (
        <main className="ambient-bg relative flex min-h-svh items-center justify-center overflow-hidden px-4 py-5">
            <Petals />

            <AnimatePresence>{opened === false && <Envelope key="envelope" onOpened={handleOpened} />}</AnimatePresence>

            {opened && (
                <>
                    <InvitationCard />
                    <motion.button
                        type="button"
                        onClick={replay}
                        className="fixed bottom-4 left-4 z-40 flex items-center gap-2 rounded-full border border-rose-gold/30 bg-white/70 px-3 py-2 text-[11px] font-medium uppercase tracking-[0.2em] text-ink-soft shadow-sm backdrop-blur transition hover:bg-white hover:text-rose-deep"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 3 }}
                        title="Ver la apertura del sobre otra vez"
                    >
                        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                            <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
                            <path d="M3 3v5h5" />
                        </svg>
                        <span className="hidden sm:inline">Ver apertura</span>
                    </motion.button>
                </>
            )}
        </main>
    )
}
