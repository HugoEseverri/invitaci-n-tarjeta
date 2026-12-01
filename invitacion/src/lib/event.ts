export const EVENT = {
    quinceanera: 'Elena Arcumano',
    venue: 'Predio La Rural',
    city: 'Buenos Aires',
    month: 7, // agosto (0-based)
    day: 22,
    hour: 22,
} as const

const MONTHS = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre']

export const EVENT_MONTH_NAME = MONTHS[EVENT.month]

/**
 * Fecha del evento. Se puede fijar con NEXT_PUBLIC_EVENT_DATE (ISO);
 * si no, usa la próxima ocurrencia del día/hora configurados para que la
 * cuenta regresiva siempre tenga sentido en la demo.
 */
export function getEventDate(now: Date = new Date()): Date {
    const fixed = process.env.NEXT_PUBLIC_EVENT_DATE
    if (fixed) return new Date(fixed)

    const date = new Date(now.getFullYear(), EVENT.month, EVENT.day, EVENT.hour)
    if (date.getTime() < now.getTime()) date.setFullYear(date.getFullYear() + 1)
    return date
}
