'use client'

import { AnimatePresence, motion } from 'framer-motion'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { toast } from 'react-toastify'
import Petals from '@/components/Petals'
import { EVENT, EVENT_MONTH_NAME } from '@/lib/event'
import { addGuest, isDemo, sendConfirmationEmail, type NewGuest } from '@/lib/rsvp'

type Errors = Partial<Record<'nombre' | 'email' | 'asistira' | 'restricciones', string>>

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const inputClass =
    'w-full rounded-xl border border-rose-gold/30 bg-white/80 px-4 py-3 text-ink placeholder:text-ink-soft/50 outline-none transition focus:border-rose-gold focus:bg-white focus:ring-4 focus:ring-rose-gold/15'

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
    return (
        <div className="space-y-2">
            <span className="block text-[11px] font-semibold uppercase tracking-[0.22em] text-ink-soft">{label}</span>
            {children}
            <AnimatePresence>
                {error && (
                    <motion.p
                        className="text-xs font-medium text-rose-deep"
                        initial={{ opacity: 0, y: -4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        role="alert"
                    >
                        {error}
                    </motion.p>
                )}
            </AnimatePresence>
        </div>
    )
}

function Choice<T extends string | boolean>({
    name,
    value,
    options,
    onChange,
}: {
    name: string
    value: T | null
    options: { value: T; label: string; icon: string }[]
    onChange: (value: T) => void
}) {
    return (
        <div role="radiogroup" className="grid grid-cols-2 gap-3">
            {options.map((opt) => {
                const selected = value === opt.value
                return (
                    <button
                        key={String(opt.value)}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        name={name}
                        onClick={() => onChange(opt.value)}
                        className={`relative flex items-center justify-center gap-2 overflow-hidden rounded-xl border px-3 py-3 text-sm font-medium transition outline-none focus-visible:ring-4 focus-visible:ring-rose-gold/25 ${
                            selected ? 'border-rose-gold text-white' : 'border-rose-gold/30 bg-white/70 text-ink hover:border-rose-gold/60 hover:bg-white'
                        }`}
                    >
                        {selected && (
                            <motion.span
                                layoutId={`${name}-pill`}
                                className="absolute inset-0 bg-gradient-to-br from-rose-gold to-rose-deep"
                                transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                            />
                        )}
                        <span className="relative">{opt.icon}</span>
                        <span className="relative">{opt.label}</span>
                    </button>
                )
            })}
        </div>
    )
}

export default function Formulario() {
    const router = useRouter()
    const [nombre, setNombre] = useState('')
    const [email, setEmail] = useState('')
    const [asistira, setAsistira] = useState<boolean | null>(null)
    const [tieneRestricciones, setTieneRestricciones] = useState<'no' | 'si'>('no')
    const [restricciones, setRestricciones] = useState('')
    // Los errores aparecen tras el primer intento de envío y se recalculan en vivo
    const [submitted, setSubmitted] = useState(false)
    const [loading, setLoading] = useState(false)

    const validate = (): Errors => {
        const e: Errors = {}
        if (nombre.trim().split(/\s+/).length < 2) e.nombre = 'Ingresá tu nombre y apellido.'
        if (!EMAIL_RE.test(email.trim())) e.email = 'Ingresá un email válido.'
        if (asistira === null) e.asistira = 'Contanos si vas a poder venir.'
        if (asistira && tieneRestricciones === 'si' && !restricciones.trim()) e.restricciones = 'Contanos qué restricción tenés.'
        return e
    }
    const errors: Errors = submitted ? validate() : {}

    const handleSubmit = async (event: React.FormEvent) => {
        event.preventDefault()
        setSubmitted(true)
        if (Object.keys(validate()).length > 0) return

        const guest: NewGuest = {
            nombre_apellido: nombre.trim(),
            email: email.trim().toLowerCase(),
            asistira: asistira!,
            restricciones: asistira && tieneRestricciones === 'si' ? restricciones.trim() : null,
        }

        setLoading(true)
        try {
            await addGuest(guest)
        } catch (err) {
            console.error('Error al guardar la respuesta:', err)
            toast.error('No pudimos guardar tu respuesta. Probá de nuevo.')
            setLoading(false)
            return
        }

        try {
            await sendConfirmationEmail(guest)
        } catch (err) {
            // La respuesta ya quedó guardada: el email es un extra
            console.error('Error al enviar el email:', err)
            toast.info('Tu respuesta quedó registrada, pero no pudimos enviarte el email.')
        }

        const params = new URLSearchParams({ nombre: guest.nombre_apellido.split(' ')[0], asiste: guest.asistira ? '1' : '0' })
        router.push(`/enviado?${params}`)
    }

    return (
        <main className="ambient-bg relative flex min-h-svh items-center justify-center overflow-hidden px-4 py-10">
            <Petals count={12} />

            <motion.form
                onSubmit={handleSubmit}
                noValidate
                className="relative z-10 w-full max-w-lg overflow-hidden rounded-[28px] border border-white/70 bg-white/70 p-7 shadow-[0_40px_80px_-35px_rgba(120,70,60,0.55)] backdrop-blur-md sm:p-10"
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            >
                <div aria-hidden className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-rose-gold/15 blur-2xl" />

                <Link href="/" className="mb-6 inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-ink-soft transition hover:text-rose-deep">
                    <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                        <path d="M19 12H5M11 18l-6-6 6-6" />
                    </svg>
                    Volver a la invitación
                </Link>

                <header className="mb-8 text-center">
                    <p className="font-serif text-sm uppercase tracking-[0.35em] text-rose-deep">Mis XV · {EVENT.quinceanera.split(' ')[0]}</p>
                    <h1 className="mt-1 font-script text-5xl leading-tight text-ink sm:text-6xl">Confirmá tu asistencia</h1>
                    <p className="mt-2 text-sm text-ink-soft">
                        {EVENT.day} de {EVENT_MONTH_NAME} · {EVENT.hour} hs · {EVENT.venue}
                    </p>
                </header>

                <div className="space-y-6">
                    <Field label="Nombre y apellido" error={errors.nombre}>
                        <input
                            type="text"
                            autoComplete="name"
                            placeholder="Ej: Sofía Martínez"
                            value={nombre}
                            onChange={(e) => setNombre(e.target.value)}
                            aria-invalid={!!errors.nombre}
                            className={inputClass}
                        />
                    </Field>

                    <Field label="Email" error={errors.email}>
                        <input
                            type="email"
                            autoComplete="email"
                            placeholder="tu@email.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            aria-invalid={!!errors.email}
                            className={inputClass}
                        />
                    </Field>

                    <Field label="¿Vas a venir?" error={errors.asistira}>
                        <Choice
                            name="asistira"
                            value={asistira}
                            onChange={setAsistira}
                            options={[
                                { value: true, label: '¡Ahí estaré!', icon: '🥂' },
                                { value: false, label: 'No podré ir', icon: '💌' },
                            ]}
                        />
                    </Field>

                    <AnimatePresence initial={false}>
                        {asistira && (
                            <motion.div
                                key="restricciones"
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                exit={{ opacity: 0, height: 0 }}
                                transition={{ duration: 0.35, ease: 'easeInOut' }}
                                className="overflow-hidden"
                            >
                                <div className="space-y-3 pt-1">
                                    <Field label="¿Alguna restricción alimentaria?" error={errors.restricciones}>
                                        <Choice
                                            name="dieta"
                                            value={tieneRestricciones}
                                            onChange={setTieneRestricciones}
                                            options={[
                                                { value: 'no', label: 'Ninguna', icon: '🍽️' },
                                                { value: 'si', label: 'Sí, tengo', icon: '🌿' },
                                            ]}
                                        />
                                    </Field>
                                    <AnimatePresence initial={false}>
                                        {tieneRestricciones === 'si' && (
                                            <motion.textarea
                                                key="detalle"
                                                rows={2}
                                                placeholder="Ej: vegetariana, celíaca, alergia a frutos secos…"
                                                value={restricciones}
                                                onChange={(e) => setRestricciones(e.target.value)}
                                                className={`${inputClass} resize-none`}
                                                initial={{ opacity: 0, height: 0 }}
                                                animate={{ opacity: 1, height: 'auto' }}
                                                exit={{ opacity: 0, height: 0 }}
                                            />
                                        )}
                                    </AnimatePresence>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>

                <motion.button
                    type="submit"
                    disabled={loading}
                    whileHover={loading ? undefined : { scale: 1.015 }}
                    whileTap={loading ? undefined : { scale: 0.985 }}
                    className="btn-rose mt-9 flex w-full items-center justify-center gap-3 rounded-full py-4 text-sm font-semibold uppercase tracking-[0.25em] text-white shadow-[0_14px_30px_-12px_rgba(168,112,95,0.9)] outline-none transition focus-visible:ring-4 focus-visible:ring-rose-gold/30 disabled:cursor-wait disabled:opacity-80"
                >
                    {loading ? (
                        <>
                            <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                            Enviando…
                        </>
                    ) : (
                        'Enviar respuesta'
                    )}
                </motion.button>

                {isDemo && (
                    <p className="mt-4 text-center text-[11px] text-ink-soft/70">Modo demo: las respuestas se guardan en este navegador.</p>
                )}
            </motion.form>
        </main>
    )
}
