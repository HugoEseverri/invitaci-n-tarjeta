'use client'

import { motion, useReducedMotion } from 'framer-motion'
import Link from 'next/link'
import Petals from '@/components/Petals'
import { EVENT, EVENT_MONTH_NAME } from '@/lib/event'

const CONFETTI_COLORS = ['#cd9c90', '#e8bfb3', '#d8b98a', '#a8705f', '#f2d4cb']

const CONFETTI = Array.from({ length: 36 }, (_, i) => {
    const angle = (i / 36) * Math.PI * 2
    const distance = 140 + ((i * 37) % 90)
    return {
        id: i,
        x: Math.cos(angle) * distance,
        y: Math.sin(angle) * distance * 0.8 - 40,
        rotate: (i * 47) % 360,
        color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
        round: i % 3 === 0,
    }
})

function Burst() {
    const reduceMotion = useReducedMotion()
    if (reduceMotion) return null
    return (
        <div aria-hidden className="pointer-events-none absolute left-1/2 top-24">
            {CONFETTI.map((c) => (
                <motion.span
                    key={c.id}
                    className={`absolute block ${c.round ? 'h-2 w-2 rounded-full' : 'h-3 w-1.5 rounded-sm'}`}
                    style={{ backgroundColor: c.color }}
                    initial={{ x: 0, y: 0, opacity: 1, scale: 0.4 }}
                    animate={{ x: c.x, y: [0, c.y, c.y + 160], opacity: [1, 1, 0], rotate: c.rotate + 360, scale: 1 }}
                    transition={{ duration: 2.2, delay: 0.35, ease: [0.16, 1, 0.3, 1], times: [0, 0.45, 1] }}
                />
            ))}
        </div>
    )
}

export default function Thanks({ nombre, asiste }: { nombre?: string; asiste: boolean }) {
    return (
        <main className="ambient-bg relative flex min-h-svh items-center justify-center overflow-hidden px-4 py-10">
            <Petals count={14} />

            <motion.section
                className="relative z-10 w-full max-w-md rounded-[28px] border border-white/70 bg-white/75 px-8 pb-10 pt-12 text-center shadow-[0_40px_80px_-35px_rgba(120,70,60,0.55)] backdrop-blur-md"
                initial={{ opacity: 0, scale: 0.94, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            >
                {asiste && <Burst />}

                <motion.div
                    className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-gradient-to-br from-rose-gold to-rose-deep shadow-[0_14px_30px_-10px_rgba(168,112,95,0.9)]"
                    initial={{ scale: 0, rotate: -90 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ type: 'spring', stiffness: 220, damping: 14, delay: 0.2 }}
                >
                    <svg viewBox="0 0 24 24" className="h-9 w-9 text-white" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                        {asiste ? (
                            <motion.path d="M5 12.5l4.5 4.5L19 7.5" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 0.55, duration: 0.5 }} />
                        ) : (
                            <motion.path
                                d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"
                                initial={{ pathLength: 0 }}
                                animate={{ pathLength: 1 }}
                                transition={{ delay: 0.55, duration: 0.8 }}
                            />
                        )}
                    </svg>
                </motion.div>

                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6, duration: 0.6 }}>
                    <h1 className="mt-6 font-script text-5xl text-ink">{asiste ? '¡Gracias' : 'Gracias'}{nombre ? `, ${nombre}` : ''}{asiste ? '!' : ''}</h1>
                    <p className="mt-4 text-sm leading-relaxed text-ink-soft">
                        {asiste ? (
                            <>
                                Tu lugar ya está reservado. Te esperamos el <strong className="font-semibold text-rose-deep">{EVENT.day} de {EVENT_MONTH_NAME}</strong> a las{' '}
                                <strong className="font-semibold text-rose-deep">{EVENT.hour} hs</strong> en {EVENT.venue}.
                            </>
                        ) : (
                            <>Lamentamos que no puedas acompañarnos. ¡Gracias por avisar y por tu cariño!</>
                        )}
                    </p>
                    <p className="mt-3 text-xs text-ink-soft/70">Te enviamos un email con la confirmación.</p>

                    <div className="mx-auto my-7 h-px w-24 bg-gradient-to-r from-transparent via-rose-gold to-transparent" />

                    <Link
                        href="/"
                        className="inline-flex items-center gap-2 rounded-full border border-rose-gold/40 px-6 py-3 text-xs font-semibold uppercase tracking-[0.22em] text-rose-deep transition hover:bg-rose-gold hover:text-white"
                    >
                        Volver a la invitación
                    </Link>
                </motion.div>
            </motion.section>
        </main>
    )
}
