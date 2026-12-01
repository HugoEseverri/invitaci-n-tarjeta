'use client'

import { motion } from 'framer-motion'
import { useState } from 'react'

type Stage = 'closed' | 'opening' | 'letter' | 'leaving'

const PAPER = 'linear-gradient(160deg, #fbeee9 0%, #f3d9d0 100%)'

/** Sobre cerrado con sello de lacre: al tocarlo se abre y deja salir la invitación. */
export default function Envelope({ onOpened }: { onOpened: () => void }) {
    const [stage, setStage] = useState<Stage>('closed')

    const open = () => {
        if (stage !== 'closed') return
        setStage('opening')
        setTimeout(() => setStage('letter'), 750)
        setTimeout(() => setStage('leaving'), 1900)
        setTimeout(onOpened, 2500)
    }

    const flapOpen = stage !== 'closed'
    const letterOut = stage === 'letter' || stage === 'leaving'

    return (
        <motion.div
            className="fixed inset-0 z-40 flex flex-col items-center justify-center px-4"
            animate={{ opacity: stage === 'leaving' ? 0 : 1 }}
            transition={{ duration: 0.6, delay: stage === 'leaving' ? 0.15 : 0 }}
        >
            <motion.p
                className="mb-10 text-center font-script text-5xl text-rose-deep sm:text-6xl"
                initial={{ opacity: 0, y: -12 }}
                animate={{ opacity: flapOpen ? 0 : 1, y: 0 }}
                transition={{ duration: 0.8 }}
            >
                Tenés una invitación
            </motion.p>

            <motion.button
                type="button"
                onClick={open}
                aria-label="Abrir invitación"
                className="relative aspect-[1.45] w-[min(88vw,500px)] cursor-pointer outline-none [perspective:1400px] focus-visible:ring-4 focus-visible:ring-rose-gold/40"
                initial={{ opacity: 0, y: 40, scale: 0.94 }}
                animate={
                    stage === 'leaving'
                        ? { opacity: 1, y: '60vh', scale: 0.9 }
                        : { opacity: 1, y: 0, scale: 1 }
                }
                transition={{ duration: stage === 'leaving' ? 0.7 : 0.9, ease: [0.22, 1, 0.36, 1] }}
                whileHover={stage === 'closed' ? { y: -6, rotate: -0.6 } : undefined}
            >
                {/* Interior del sobre */}
                <div className="absolute inset-0 rounded-md shadow-[0_30px_60px_-20px_rgba(120,70,60,0.45)]" style={{ background: 'linear-gradient(180deg, #e9c3b8, #f1d6cd)' }} />

                {/* Carta que asoma */}
                <motion.div
                    className="absolute inset-x-[6%] top-[6%] bottom-[6%] overflow-hidden rounded-sm bg-cover bg-top shadow-md"
                    style={{ backgroundImage: "url('/prototipo.png')", zIndex: letterOut ? 30 : 10 }}
                    animate={{ y: letterOut ? '-62%' : '0%' }}
                    transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                />

                {/* Bolsillo frontal */}
                <div className="absolute inset-0 z-20 rounded-md" style={{ background: PAPER, clipPath: 'polygon(0 0, 50% 55%, 100% 0, 100% 100%, 0 100%)' }} />
                <div className="absolute inset-0 z-20 rounded-md opacity-60" style={{ background: 'linear-gradient(20deg, transparent 49.6%, #e2bcb0 50%, transparent 50.4%), linear-gradient(-20deg, transparent 49.6%, #e2bcb0 50%, transparent 50.4%)' }} />

                {/* Solapa */}
                <motion.div
                    className="absolute inset-x-0 top-0 h-[58%] origin-top"
                    style={{
                        background: 'linear-gradient(180deg, #f7e2db 0%, #ecc9bf 100%)',
                        clipPath: 'polygon(0 0, 100% 0, 50% 100%)',
                        zIndex: flapOpen ? 5 : 25,
                        filter: 'drop-shadow(0 4px 6px rgba(120,70,60,0.18))',
                    }}
                    animate={{ rotateX: flapOpen ? 180 : 0 }}
                    transition={{ duration: 0.7, ease: 'easeInOut' }}
                />

                {/* Sello de lacre */}
                <motion.div
                    className="absolute left-1/2 top-[58%] z-30 grid h-[22%] aspect-square place-items-center rounded-full"
                    style={{
                        x: '-50%',
                        y: '-50%',
                        background: 'radial-gradient(circle at 35% 30%, #e7b9ad 0%, #c58b7c 45%, #9d5f50 100%)',
                        boxShadow: '0 6px 14px -4px rgba(90,40,30,0.55), inset 0 2px 4px rgba(255,255,255,0.35), inset 0 -3px 6px rgba(90,40,30,0.35)',
                    }}
                    animate={flapOpen ? { scale: 0, opacity: 0, rotate: -40 } : { scale: [1, 1.06, 1] }}
                    transition={flapOpen ? { duration: 0.35 } : { duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
                >
                    <span className="font-serif text-[clamp(1.2rem,5vw,2rem)] font-semibold italic text-[#fbe9e3] drop-shadow">XV</span>
                </motion.div>
            </motion.button>

            <motion.p
                className="mt-10 text-xs font-medium uppercase tracking-[0.4em] text-ink-soft"
                animate={{ opacity: flapOpen ? 0 : [0.35, 1, 0.35] }}
                transition={flapOpen ? { duration: 0.3 } : { duration: 2.4, repeat: Infinity }}
            >
                Tocá el sello para abrir
            </motion.p>
        </motion.div>
    )
}
