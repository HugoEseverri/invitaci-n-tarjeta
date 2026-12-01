import Thanks from './Thanks'

export default async function Enviado({ searchParams }: { searchParams: Promise<{ nombre?: string; asiste?: string }> }) {
    const { nombre, asiste } = await searchParams
    return <Thanks nombre={nombre?.slice(0, 40)} asiste={asiste !== '0'} />
}
