'use client'

import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useState } from 'react'

type TimeLeft = { days: number; hours: number; minutes: number; seconds: number }

function diff(target: Date): TimeLeft | null {
    const ms = target.getTime() - Date.now()
    if (ms <= 0) return null
    return {
        days: Math.floor(ms / 864e5),
        hours: Math.floor((ms / 36e5) % 24),
        minutes: Math.floor((ms / 6e4) % 60),
        seconds: Math.floor((ms / 1e3) % 60),
    }
}

function useCountdown(target: Date) {
    // undefined = aún no montado (evita desajustes de hidratación)
    const [left, setLeft] = useState<TimeLeft | null | undefined>(undefined)

    useEffect(() => {
        const tick = () => setLeft(diff(target))
        tick()
        const id = setInterval(tick, 1000)
        return () => clearInterval(id)
    }, [target])

    return left
}

const UNITS: { key: keyof TimeLeft; label: string }[] = [
    { key: 'days', label: 'Días' },
    { key: 'hours', label: 'Horas' },
    { key: 'minutes', label: 'Min' },
    { key: 'seconds', label: 'Seg' },
]

export default function Countdown({ target }: { target: Date }) {
    const left = useCountdown(target)

    if (left === null) {
        return <p className="cq-caption font-serif uppercase text-rose-deep">¡Llegó el gran día!</p>
    }

    return (
        <div className="flex items-start justify-center gap-[2.2cqw]" role="timer" aria-label="Tiempo restante para el evento">
            {UNITS.map(({ key, label }, i) => {
                const value = left ? String(left[key]).padStart(2, '0') : '--'
                return (
                    <div key={key} className="flex items-start gap-[2.2cqw]">
                        <div className="flex w-[13cqw] flex-col items-center rounded-[2cqw] border border-rose-gold/30 bg-white/55 px-[1cqw] py-[1.8cqw] shadow-[0_6px_18px_-10px_rgba(168,112,95,0.6)] backdrop-blur-[2px]">
                            <span className="cq-count-num relative block h-[1em] overflow-hidden font-serif font-semibold lining-nums tabular-nums text-rose-deep">
                                <AnimatePresence mode="popLayout" initial={false}>
                                    <motion.span
                                        key={value}
                                        className="block"
                                        initial={{ y: '-100%', opacity: 0 }}
                                        animate={{ y: 0, opacity: 1 }}
                                        exit={{ y: '100%', opacity: 0 }}
                                        transition={{ duration: 0.35, ease: 'easeOut' }}
                                    >
                                        {value}
                                    </motion.span>
                                </AnimatePresence>
                            </span>
                            <span className="cq-count-label mt-[1.2cqw] font-medium uppercase text-ink-soft">{label}</span>
                        </div>
                        {i < UNITS.length - 1 && <span className="cq-count-num pt-[1.6cqw] font-serif text-rose-gold/70">:</span>}
                    </div>
                )
            })}
        </div>
    )
}
