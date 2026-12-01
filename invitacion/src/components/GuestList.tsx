'use client'

import { animate, AnimatePresence, motion } from 'framer-motion'
import Link from 'next/link'
import { useEffect, useMemo, useRef, useState } from 'react'
import { FiCheck, FiDownload, FiLogOut, FiRefreshCw, FiSearch, FiTrash2, FiX } from 'react-icons/fi'
import { toast } from 'react-toastify'
import { EVENT } from '@/lib/event'
import { deleteGuest, hasDietaryRestriction, isDemo, listGuests, resetDemoData, type Guest } from '@/lib/rsvp'

type Filter = 'todos' | 'confirmados' | 'noConfirmados' | 'conRestricciones'

const FILTERS: { key: Filter; label: string }[] = [
    { key: 'todos', label: 'Todos' },
    { key: 'confirmados', label: 'Asisten' },
    { key: 'noConfirmados', label: 'No asisten' },
    { key: 'conRestricciones', label: 'Con restricciones' },
]

const MATCHES: Record<Filter, (g: Guest) => boolean> = {
    todos: () => true,
    confirmados: (g) => g.asistira,
    noConfirmados: (g) => !g.asistira,
    conRestricciones: hasDietaryRestriction,
}

const normalize = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

function AnimatedNumber({ value }: { value: number }) {
    const ref = useRef<HTMLSpanElement>(null)
    const from = useRef(0)
    useEffect(() => {
        const controls = animate(from.current, value, {
            duration: 0.9,
            ease: 'easeOut',
            onUpdate: (v) => {
                if (ref.current) ref.current.textContent = Math.round(v).toString()
            },
        })
        from.current = value
        return () => controls.stop()
    }, [value])
    return <span ref={ref}>0</span>
}

function StatCard({ label, value, accent, delay }: { label: string; value: number; accent: string; delay: number }) {
    return (
        <motion.div
            className="rounded-2xl border border-white/70 bg-white/75 p-5 shadow-[0_20px_40px_-30px_rgba(120,70,60,0.6)] backdrop-blur"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        >
            <span className={`block font-serif text-4xl font-semibold lining-nums ${accent}`}>
                <AnimatedNumber value={value} />
            </span>
            <span className="mt-1 block text-[11px] font-semibold uppercase tracking-[0.2em] text-ink-soft">{label}</span>
        </motion.div>
    )
}

function ProgressRing({ ratio }: { ratio: number }) {
    const r = 42
    const c = 2 * Math.PI * r
    return (
        <div className="relative h-28 w-28 shrink-0">
            <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
                <circle cx="50" cy="50" r={r} fill="none" stroke="#f1dcd5" strokeWidth="9" />
                <motion.circle
                    cx="50"
                    cy="50"
                    r={r}
                    fill="none"
                    stroke="url(#ring)"
                    strokeWidth="9"
                    strokeLinecap="round"
                    strokeDasharray={c}
                    initial={{ strokeDashoffset: c }}
                    animate={{ strokeDashoffset: c * (1 - ratio) }}
                    transition={{ duration: 1.2, ease: 'easeOut', delay: 0.2 }}
                />
                <defs>
                    <linearGradient id="ring" x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0%" stopColor="#e3bcb0" />
                        <stop offset="100%" stopColor="#a8705f" />
                    </linearGradient>
                </defs>
            </svg>
            <span className="absolute inset-0 grid place-items-center font-serif text-2xl font-semibold lining-nums text-rose-deep">
                <span>
                    <AnimatedNumber value={Math.round(ratio * 100)} />%
                </span>
            </span>
        </div>
    )
}

function ConfirmDelete({ guest, onCancel, onConfirm }: { guest: Guest; onCancel: () => void; onConfirm: () => void }) {
    return (
        <motion.div className="fixed inset-0 z-50 grid place-items-center bg-ink/30 px-4 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onCancel}>
            <motion.div
                role="dialog"
                aria-modal
                aria-labelledby="confirm-title"
                className="w-full max-w-sm rounded-3xl bg-white p-7 text-center shadow-2xl"
                initial={{ scale: 0.9, y: 10 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.95, opacity: 0 }}
                onClick={(e) => e.stopPropagation()}
            >
                <div className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-rose-gold/15 text-rose-deep">
                    <FiTrash2 size={20} />
                </div>
                <h2 id="confirm-title" className="mt-4 font-serif text-2xl font-semibold text-ink">
                    ¿Eliminar respuesta?
                </h2>
                <p className="mt-2 text-sm text-ink-soft">
                    Se va a borrar la confirmación de <strong className="text-ink">{guest.nombre_apellido}</strong>.
                </p>
                <div className="mt-6 grid grid-cols-2 gap-3">
                    <button onClick={onCancel} className="rounded-full border border-rose-gold/30 py-2.5 text-sm font-medium text-ink transition hover:bg-blush-soft" autoFocus>
                        Cancelar
                    </button>
                    <button onClick={onConfirm} className="rounded-full bg-rose-deep py-2.5 text-sm font-semibold text-white transition hover:bg-[#8f5a4b]">
                        Eliminar
                    </button>
                </div>
            </motion.div>
        </motion.div>
    )
}

function AttendanceBadge({ asistira }: { asistira: boolean }) {
    return asistira ? (
        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
            <FiCheck size={12} /> Asiste
        </span>
    ) : (
        <span className="inline-flex items-center gap-1 rounded-full bg-stone-100 px-2.5 py-1 text-xs font-semibold text-stone-500">
            <FiX size={12} /> No asiste
        </span>
    )
}

function exportCsv(guests: Guest[]) {
    const escape = (v: string) => `"${v.replace(/"/g, '""')}"`
    const rows = [
        ['Nombre y apellido', 'Email', 'Asiste', 'Restricciones'],
        ...guests.map((g) => [g.nombre_apellido, g.email, g.asistira ? 'Sí' : 'No', hasDietaryRestriction(g) ? g.restricciones! : '']),
    ]
    const csv = '﻿' + rows.map((r) => r.map(escape).join(',')).join('\n')
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
    const a = Object.assign(document.createElement('a'), { href: url, download: 'invitados-xv.csv' })
    a.click()
    URL.revokeObjectURL(url)
}

export default function GuestList({ onSignOut }: { onSignOut: () => void }) {
    const [guests, setGuests] = useState<Guest[] | null>(null)
    const [search, setSearch] = useState('')
    const [filter, setFilter] = useState<Filter>('todos')
    const [toDelete, setToDelete] = useState<Guest | null>(null)

    const load = async () => {
        try {
            setGuests(await listGuests())
        } catch (err) {
            console.error('Error al obtener los invitados:', err)
            toast.error('No se pudieron cargar los invitados')
            setGuests([])
        }
    }

    useEffect(() => {
        load()
    }, [])

    const list = useMemo(() => guests ?? [], [guests])

    const stats = useMemo(() => {
        const confirmados = list.filter(MATCHES.confirmados).length
        return {
            total: list.length,
            confirmados,
            noConfirmados: list.length - confirmados,
            conRestricciones: list.filter(hasDietaryRestriction).length,
        }
    }, [list])

    const filtered = useMemo(() => {
        const q = normalize(search.trim())
        return list.filter(MATCHES[filter]).filter((g) => !q || normalize(g.nombre_apellido).includes(q) || g.email.includes(q))
    }, [list, filter, search])

    const confirmDelete = async () => {
        const guest = toDelete!
        setToDelete(null)
        try {
            await deleteGuest(guest.id)
            setGuests((prev) => prev?.filter((g) => g.id !== guest.id) ?? null)
            toast.success('Respuesta eliminada')
        } catch {
            toast.error('Ocurrió un error al eliminar')
        }
    }

    const resetDemo = async () => {
        resetDemoData()
        setGuests(null)
        await load()
        toast.info('Datos de demo restaurados')
    }

    return (
        <main className="ambient-bg min-h-svh px-4 py-8 sm:px-8 sm:py-12">
            <div className="mx-auto max-w-5xl">
                <motion.header
                    className="mb-8 flex flex-wrap items-end justify-between gap-4"
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                >
                    <div>
                        <p className="font-serif text-sm uppercase tracking-[0.35em] text-rose-deep">Mis XV · {EVENT.quinceanera}</p>
                        <h1 className="font-script text-5xl text-ink sm:text-6xl">Lista de invitados</h1>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        <Link href="/" className="rounded-full border border-rose-gold/30 bg-white/70 px-4 py-2 text-xs font-semibold uppercase tracking-[0.15em] text-ink-soft transition hover:text-rose-deep">
                            Ver invitación
                        </Link>
                        {isDemo && (
                            <button onClick={resetDemo} className="flex items-center gap-2 rounded-full border border-rose-gold/30 bg-white/70 px-4 py-2 text-xs font-semibold uppercase tracking-[0.15em] text-ink-soft transition hover:text-rose-deep">
                                <FiRefreshCw size={13} /> Reiniciar demo
                            </button>
                        )}
                        <button onClick={onSignOut} className="flex items-center gap-2 rounded-full bg-ink px-4 py-2 text-xs font-semibold uppercase tracking-[0.15em] text-white transition hover:bg-rose-deep">
                            <FiLogOut size={13} /> Salir
                        </button>
                    </div>
                </motion.header>

                <section className="grid gap-4 lg:grid-cols-[auto_1fr]">
                    <motion.div
                        className="flex items-center gap-5 rounded-2xl border border-white/70 bg-white/75 p-5 shadow-[0_20px_40px_-30px_rgba(120,70,60,0.6)] backdrop-blur"
                        initial={{ opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5 }}
                    >
                        <ProgressRing ratio={stats.total ? stats.confirmados / stats.total : 0} />
                        <div>
                            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-ink-soft">Tasa de asistencia</p>
                            <p className="mt-1 font-serif text-lg lining-nums text-ink">
                                {stats.confirmados} de {stats.total} respuestas
                            </p>
                        </div>
                    </motion.div>
                    <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
                        <StatCard label="Respuestas" value={stats.total} accent="text-ink" delay={0.05} />
                        <StatCard label="Asisten" value={stats.confirmados} accent="text-emerald-600" delay={0.1} />
                        <StatCard label="No asisten" value={stats.noConfirmados} accent="text-stone-400" delay={0.15} />
                        <StatCard label="Restricciones" value={stats.conRestricciones} accent="text-champagne" delay={0.2} />
                    </div>
                </section>

                <section className="mt-8 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                    <div className="relative w-full md:max-w-xs">
                        <FiSearch className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-soft/60" />
                        <input
                            type="search"
                            placeholder="Buscar invitado…"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full rounded-full border border-rose-gold/30 bg-white/80 py-2.5 pl-10 pr-4 text-sm text-ink outline-none transition focus:border-rose-gold focus:ring-4 focus:ring-rose-gold/15"
                        />
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                        <div className="flex flex-wrap gap-1 rounded-full border border-rose-gold/20 bg-white/60 p-1">
                            {FILTERS.map(({ key, label }) => (
                                <button
                                    key={key}
                                    onClick={() => setFilter(key)}
                                    className={`relative rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${filter === key ? 'text-white' : 'text-ink-soft hover:text-ink'}`}
                                >
                                    {filter === key && (
                                        <motion.span layoutId="filter-pill" className="absolute inset-0 rounded-full bg-gradient-to-br from-rose-gold to-rose-deep" transition={{ type: 'spring', stiffness: 400, damping: 32 }} />
                                    )}
                                    <span className="relative">{label}</span>
                                </button>
                            ))}
                        </div>
                        <button
                            onClick={() => exportCsv(filtered)}
                            disabled={!filtered.length}
                            className="flex items-center gap-2 rounded-full border border-rose-gold/30 bg-white/80 px-4 py-2 text-xs font-semibold text-rose-deep transition hover:bg-rose-gold hover:text-white disabled:opacity-40"
                        >
                            <FiDownload size={13} /> CSV
                        </button>
                    </div>
                </section>

                <section className="mt-5 overflow-hidden rounded-2xl border border-white/70 bg-white/75 shadow-[0_30px_60px_-40px_rgba(120,70,60,0.7)] backdrop-blur">
                    <div className="hidden grid-cols-[1.3fr_1.5fr_0.8fr_1.2fr_auto] gap-4 border-b border-rose-gold/15 px-6 py-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-ink-soft md:grid">
                        <span>Invitado</span>
                        <span>Email</span>
                        <span>Asistencia</span>
                        <span>Restricciones</span>
                        <span className="w-8" />
                    </div>

                    {guests === null ? (
                        <div className="space-y-3 p-6">
                            {Array.from({ length: 5 }, (_, i) => (
                                <div key={i} className="h-10 animate-pulse rounded-lg bg-blush/70" />
                            ))}
                        </div>
                    ) : filtered.length === 0 ? (
                        <p className="px-6 py-14 text-center font-serif text-lg text-ink-soft">No hay invitados que coincidan.</p>
                    ) : (
                        <ul>
                            <AnimatePresence initial={false}>
                                {filtered.map((g, i) => (
                                    <motion.li
                                        key={g.id}
                                        layout
                                        initial={{ opacity: 0, x: -12 }}
                                        animate={{ opacity: 1, x: 0, transition: { delay: Math.min(i * 0.03, 0.3) } }}
                                        exit={{ opacity: 0, x: 24, transition: { duration: 0.25 } }}
                                        className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1 border-b border-rose-gold/10 px-6 py-4 last:border-b-0 hover:bg-blush-soft/70 md:grid-cols-[1.3fr_1.5fr_0.8fr_1.2fr_auto]"
                                    >
                                        <span className="flex items-center gap-3 font-medium text-ink">
                                            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-gradient-to-br from-blush to-rose-gold/40 font-serif text-sm font-semibold text-rose-deep">
                                                {g.nombre_apellido
                                                    .split(' ')
                                                    .slice(0, 2)
                                                    .map((w) => w[0])
                                                    .join('')}
                                            </span>
                                            {g.nombre_apellido}
                                        </span>
                                        <span className="col-start-1 truncate pl-12 text-sm text-ink-soft md:col-start-auto md:pl-0">{g.email}</span>
                                        <span className="col-start-1 pl-12 md:col-start-auto md:pl-0">
                                            <AttendanceBadge asistira={g.asistira} />
                                        </span>
                                        <span className="col-start-1 pl-12 text-sm text-ink-soft md:col-start-auto md:pl-0">
                                            {hasDietaryRestriction(g) ? <span className="rounded-full bg-champagne/20 px-2.5 py-1 text-xs font-medium text-[#8a6a3a]">{g.restricciones}</span> : <span className="hidden md:inline">—</span>}
                                        </span>
                                        <button
                                            onClick={() => setToDelete(g)}
                                            className="col-start-2 row-start-1 grid h-8 w-8 place-items-center rounded-full text-ink-soft/60 transition hover:bg-rose-gold/15 hover:text-rose-deep md:col-start-auto md:row-start-auto"
                                            title="Eliminar"
                                            aria-label={`Eliminar a ${g.nombre_apellido}`}
                                        >
                                            <FiTrash2 size={16} />
                                        </button>
                                    </motion.li>
                                ))}
                            </AnimatePresence>
                        </ul>
                    )}
                </section>
            </div>

            <AnimatePresence>{toDelete && <ConfirmDelete guest={toDelete} onCancel={() => setToDelete(null)} onConfirm={confirmDelete} />}</AnimatePresence>
        </main>
    )
}
