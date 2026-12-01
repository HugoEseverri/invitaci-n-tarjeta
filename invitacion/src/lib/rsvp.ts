import emailjs from '@emailjs/browser'
import { supabase } from './supabaseClient'

export type Guest = {
    id: number
    nombre_apellido: string
    email: string
    asistira: boolean
    restricciones: string | null
    created_at?: string
}

export type NewGuest = Omit<Guest, 'id' | 'created_at'>

/** Sin backend configurado (o con NEXT_PUBLIC_DEMO_MODE=true) todo vive en localStorage. */
export const isDemo = process.env.NEXT_PUBLIC_DEMO_MODE === 'true' || !supabase

const STORAGE_KEY = 'xv-invitacion:respuestas'
const SESSION_KEY = 'xv-invitacion:admin'

const SEED: NewGuest[] = [
    { nombre_apellido: 'Sofía Martínez', email: 'sofia.martinez@example.com', asistira: true, restricciones: null },
    { nombre_apellido: 'Mateo Fernández', email: 'mateo.f@example.com', asistira: true, restricciones: 'Vegetariano' },
    { nombre_apellido: 'Valentina Gómez', email: 'valen.gomez@example.com', asistira: true, restricciones: null },
    { nombre_apellido: 'Lucas Rodríguez', email: 'lucas.r@example.com', asistira: false, restricciones: null },
    { nombre_apellido: 'Camila López', email: 'cami.lopez@example.com', asistira: true, restricciones: 'Celíaca (sin TACC)' },
    { nombre_apellido: 'Benjamín Díaz', email: 'benja.diaz@example.com', asistira: true, restricciones: null },
    { nombre_apellido: 'Martina Pérez', email: 'martu.perez@example.com', asistira: true, restricciones: null },
    { nombre_apellido: 'Joaquín Sánchez', email: 'joaco.s@example.com', asistira: false, restricciones: null },
    { nombre_apellido: 'Isabella Romero', email: 'isa.romero@example.com', asistira: true, restricciones: 'Vegana' },
    { nombre_apellido: 'Thiago Álvarez', email: 'thiago.alvarez@example.com', asistira: true, restricciones: null },
    { nombre_apellido: 'Emilia Torres', email: 'emi.torres@example.com', asistira: true, restricciones: null },
    { nombre_apellido: 'Santino Ruiz', email: 'santi.ruiz@example.com', asistira: false, restricciones: null },
]

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

function readLocal(): Guest[] {
    try {
        const raw = localStorage.getItem(STORAGE_KEY)
        if (raw) return JSON.parse(raw) as Guest[]
    } catch {
        // storage no disponible: se usa la semilla
    }
    const seeded = SEED.map((g, i) => ({ ...g, id: i + 1, created_at: new Date(Date.now() - (SEED.length - i) * 36e5).toISOString() }))
    writeLocal(seeded)
    return seeded
}

function writeLocal(guests: Guest[]) {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(guests))
    } catch {
        // ignorar
    }
}

export function hasDietaryRestriction(guest: Pick<Guest, 'restricciones'>) {
    const value = guest.restricciones?.trim().toLowerCase()
    return !!value && value !== 'no'
}

export async function listGuests(): Promise<Guest[]> {
    if (isDemo) {
        await wait(350)
        return readLocal().sort((a, b) => a.nombre_apellido.localeCompare(b.nombre_apellido, 'es'))
    }
    const { data, error } = await supabase!.from('respuestas').select('*').order('nombre_apellido', { ascending: true })
    if (error) throw error
    return data as Guest[]
}

export async function addGuest(guest: NewGuest): Promise<void> {
    if (isDemo) {
        await wait(900)
        const guests = readLocal()
        const id = guests.reduce((max, g) => Math.max(max, g.id), 0) + 1
        writeLocal([...guests, { ...guest, id, created_at: new Date().toISOString() }])
        return
    }
    const { error } = await supabase!.from('respuestas').insert([guest])
    if (error) throw error
}

export async function deleteGuest(id: number): Promise<void> {
    if (isDemo) {
        await wait(250)
        writeLocal(readLocal().filter((g) => g.id !== id))
        return
    }
    const { error } = await supabase!.from('respuestas').delete().eq('id', id)
    if (error) throw error
}

export function resetDemoData() {
    try {
        localStorage.removeItem(STORAGE_KEY)
    } catch {
        // ignorar
    }
}

export async function sendConfirmationEmail(guest: NewGuest): Promise<void> {
    const serviceId = process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID
    const publicKey = process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY
    const templateId = guest.asistira
        ? process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID
        : process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_NO_ASISTENCIA_ID

    if (isDemo || !serviceId || !publicKey || !templateId) return

    await emailjs.send(
        serviceId,
        templateId,
        { to_email: guest.email, from_name: 'Confirmación de asistencia', user_name: guest.nombre_apellido },
        publicKey,
    )
}

// --- Autenticación del panel ---

export async function hasAdminSession(): Promise<boolean> {
    if (isDemo) {
        try {
            return sessionStorage.getItem(SESSION_KEY) === '1'
        } catch {
            return false
        }
    }
    const { data } = await supabase!.auth.getSession()
    return !!data.session
}

export async function signIn(email: string, password: string): Promise<void> {
    if (isDemo) {
        await wait(600)
        if (!email || !password) throw new Error('Completá email y contraseña')
        try {
            sessionStorage.setItem(SESSION_KEY, '1')
        } catch {
            // ignorar
        }
        return
    }
    const { error } = await supabase!.auth.signInWithPassword({ email, password })
    if (error) throw new Error('Credenciales incorrectas')
}

export async function signOut(): Promise<void> {
    if (isDemo) {
        try {
            sessionStorage.removeItem(SESSION_KEY)
        } catch {
            // ignorar
        }
        return
    }
    await supabase!.auth.signOut()
}
