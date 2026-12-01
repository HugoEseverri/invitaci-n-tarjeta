'use client'

import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import GuestList from '@/components/GuestList'
import { hasAdminSession, isDemo, signIn, signOut } from '@/lib/rsvp'

function LoginForm({ onSuccess }: { onSuccess: () => void }) {
    const [email, setEmail] = useState(isDemo ? 'admin@demo.com' : '')
    const [password, setPassword] = useState(isDemo ? 'demo1234' : '')
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setError('')
        setLoading(true)
        try {
            await signIn(email, password)
            onSuccess()
        } catch (err) {
            setError(err instanceof Error ? err.message : 'No se pudo iniciar sesión')
            setLoading(false)
        }
    }

    const input =
        'w-full rounded-xl border border-rose-gold/30 bg-white/80 px-4 py-3 text-ink outline-none transition focus:border-rose-gold focus:ring-4 focus:ring-rose-gold/15'

    return (
        <main className="ambient-bg flex min-h-svh items-center justify-center px-4">
            <motion.form
                onSubmit={handleSubmit}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                className="w-full max-w-sm rounded-[28px] border border-white/70 bg-white/75 p-8 shadow-[0_40px_80px_-35px_rgba(120,70,60,0.55)] backdrop-blur-md"
            >
                <p className="text-center font-serif text-sm uppercase tracking-[0.35em] text-rose-deep">Panel</p>
                <h1 className="mb-7 text-center font-script text-5xl text-ink">Lista de invitados</h1>

                <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.22em] text-ink-soft" htmlFor="email">
                    Email
                </label>
                <input id="email" type="email" autoComplete="username" className={`${input} mb-4`} value={email} onChange={(e) => setEmail(e.target.value)} />

                <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.22em] text-ink-soft" htmlFor="password">
                    Contraseña
                </label>
                <input id="password" type="password" autoComplete="current-password" className={input} value={password} onChange={(e) => setPassword(e.target.value)} />

                <AnimatePresence>
                    {error && (
                        <motion.p className="mt-3 text-sm text-rose-deep" initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} role="alert">
                            {error}
                        </motion.p>
                    )}
                </AnimatePresence>

                <button
                    type="submit"
                    disabled={loading}
                    className="btn-rose mt-7 flex w-full items-center justify-center gap-3 rounded-full py-3.5 text-xs font-semibold uppercase tracking-[0.25em] text-white shadow-[0_14px_30px_-12px_rgba(168,112,95,0.9)] disabled:opacity-80"
                >
                    {loading && <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />}
                    Ingresar
                </button>

                {isDemo && <p className="mt-4 text-center text-[11px] text-ink-soft/70">Modo demo: cualquier credencial funciona.</p>}
            </motion.form>
        </main>
    )
}

export default function AdminPage() {
    const [authed, setAuthed] = useState<boolean | null>(null)

    useEffect(() => {
        hasAdminSession().then(setAuthed)
    }, [])

    if (authed === null) {
        return (
            <main className="ambient-bg grid min-h-svh place-items-center">
                <span className="h-8 w-8 animate-spin rounded-full border-2 border-rose-gold/30 border-t-rose-gold" />
            </main>
        )
    }

    if (!authed) return <LoginForm onSuccess={() => setAuthed(true)} />

    return (
        <GuestList
            onSignOut={async () => {
                await signOut()
                setAuthed(false)
            }}
        />
    )
}
