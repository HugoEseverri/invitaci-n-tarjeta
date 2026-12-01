'use client'

import { motion, type Variants } from 'framer-motion'
import Image from 'next/image'
import Link from 'next/link'
import { useState } from 'react'
import Countdown from './Countdown'
import { EVENT, EVENT_MONTH_NAME, getEventDate } from '@/lib/event'

const fadeUp: Variants = {
    hidden: { opacity: 0, y: 14 },
    show: (delay: number) => ({ opacity: 1, y: 0, transition: { delay, duration: 0.7, ease: [0.22, 1, 0.36, 1] } }),
}

/**
 * Tarjeta de invitación. El fondo (mármol, flores y el "15") es una imagen;
 * todo el texto es HTML real posicionado en % y dimensionado en cqw,
 * así escala igual en cualquier pantalla.
 */
export default function InvitationCard() {
    const [eventDate] = useState(() => getEventDate())

    return (
        <motion.article
            className="invitation-card relative overflow-hidden rounded-[2.2cqw] bg-white shadow-[0_40px_80px_-30px_rgba(120,70,60,0.55),0_0_0_1px_rgba(205,156,144,0.25)]"
            initial={{ opacity: 0, scale: 0.92, y: 30 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        >
            <Image src="/prototipo.png" alt="" fill priority sizes="(max-width: 640px) 92vw, 560px" className="object-cover" />
            <div aria-hidden className="shine pointer-events-none absolute inset-0 z-20" />

            {/* Nombre escrito "a mano" */}
            <motion.h1
                className="cq-name absolute inset-x-0 top-[31%] z-10 whitespace-nowrap px-[4cqw] pb-[3cqw] pt-[1cqw] text-center font-script text-ink"
                initial={{ clipPath: 'inset(0 100% 0 0)' }}
                animate={{ clipPath: 'inset(0 0% 0 0)' }}
                transition={{ delay: 0.5, duration: 1.8, ease: 'easeInOut' }}
            >
                {EVENT.quinceanera}
            </motion.h1>

            <motion.p
                className="cq-caption absolute inset-x-0 top-[46.5%] z-10 text-center font-medium uppercase text-ink-soft"
                variants={fadeUp}
                initial="hidden"
                animate="show"
                custom={1.6}
            >
                Te invito a celebrar mis XV
            </motion.p>

            <motion.div className="absolute inset-x-0 top-[51.5%] z-10" variants={fadeUp} initial="hidden" animate="show" custom={1.85}>
                <Countdown target={eventDate} />
            </motion.div>

            {/* Fecha y hora a ambos lados de la línea vertical del fondo */}
            <motion.div
                className="absolute inset-x-0 top-[70.2%] z-10 grid grid-cols-2 font-serif lining-nums"
                variants={fadeUp}
                initial="hidden"
                animate="show"
                custom={2.1}
            >
                <div className="flex flex-col items-end pr-[5.5cqw]">
                    <span className="cq-date-num font-semibold text-rose-gold">{EVENT.day}</span>
                    <span className="cq-date-word mt-[3cqw] font-medium uppercase text-ink">{EVENT_MONTH_NAME}</span>
                </div>
                <div className="flex flex-col items-start pl-[5.5cqw]">
                    <span className="cq-date-num font-semibold text-rose-gold">{EVENT.hour}</span>
                    <span className="cq-date-word mt-[3cqw] font-medium uppercase text-ink">Horas</span>
                </div>
            </motion.div>

            <motion.div className="absolute inset-x-0 top-[86%] z-30 flex justify-center" variants={fadeUp} initial="hidden" animate="show" custom={2.35}>
                <motion.div whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}>
                    <Link
                        href="/formulario"
                        className="btn-rose cq-button inline-flex items-center gap-[1.5cqw] rounded-full px-[6cqw] py-[2.4cqw] font-semibold uppercase text-white shadow-[0_10px_24px_-10px_rgba(168,112,95,0.9)] outline-none ring-white/60 focus-visible:ring-4"
                    >
                        Confirmar asistencia
                        <svg viewBox="0 0 24 24" className="h-[1.3em] w-[1.3em]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                            <path d="M5 12h14M13 6l6 6-6 6" />
                        </svg>
                    </Link>
                </motion.div>
            </motion.div>

            <motion.p
                className="cq-venue absolute inset-x-0 top-[95%] z-10 text-center font-serif font-semibold uppercase text-ink"
                variants={fadeUp}
                initial="hidden"
                animate="show"
                custom={2.5}
            >
                {EVENT.venue}
            </motion.p>
        </motion.article>
    )
}
