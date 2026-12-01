'use client'

import { motion, useReducedMotion } from 'framer-motion'

const COLORS = ['#e8bfb3', '#cd9c90', '#f2d4cb', '#dcae9f', '#efd9b8']

// Generador pseudoaleatorio con semilla: mismo resultado en servidor y cliente
function seeded(seed: number) {
    return () => {
        seed = (seed * 16807) % 2147483647
        return (seed - 1) / 2147483646
    }
}

const rand = seeded(15)
const PETALS = Array.from({ length: 22 }, (_, i) => ({
    id: i,
    left: rand() * 100,
    size: 10 + rand() * 14,
    duration: 11 + rand() * 10,
    delay: -rand() * 20,
    sway: 30 + rand() * 60,
    spin: (rand() > 0.5 ? 1 : -1) * (180 + rand() * 360),
    color: COLORS[Math.floor(rand() * COLORS.length)],
    opacity: 0.45 + rand() * 0.45,
}))

export default function Petals({ count = PETALS.length }: { count?: number }) {
    const reduceMotion = useReducedMotion()
    if (reduceMotion) return null

    return (
        <div aria-hidden className="pointer-events-none fixed inset-0 overflow-hidden">
            {PETALS.slice(0, count).map((p) => (
                <motion.svg
                    key={p.id}
                    viewBox="0 0 20 24"
                    width={p.size}
                    height={p.size * 1.2}
                    className="absolute -top-10"
                    style={{ left: `${p.left}%`, opacity: p.opacity }}
                    initial={{ y: '-10vh' }}
                    animate={{ y: '115vh', x: [0, p.sway, -p.sway / 2, p.sway / 3, 0], rotate: p.spin }}
                    transition={{ duration: p.duration, delay: p.delay, repeat: Infinity, ease: 'linear' }}
                >
                    <path d="M10 0 C17 6 20 13 10 24 C0 13 3 6 10 0 Z" fill={p.color} />
                    <path d="M10 3 C11 10 11 16 10 22" stroke="#fff" strokeOpacity="0.45" strokeWidth="0.8" fill="none" />
                </motion.svg>
            ))}
        </div>
    )
}
