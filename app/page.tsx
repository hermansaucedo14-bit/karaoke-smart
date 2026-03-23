import Link from 'next/link'

export default function Home() {
  return (
    <main className="min-h-screen bg-black text-white flex flex-col items-center justify-center p-6">
      <h1 className="text-4xl font-black mb-8 text-yellow-500 italic">KARAOKE SMART 🎤</h1>
      <div className="flex flex-col gap-4 w-full max-w-xs">
        <Link href="/dj" className="bg-zinc-900 p-4 rounded-xl text-center font-bold border border-zinc-800">
          Entrar como DJ
        </Link>
        <Link href="/admin" className="bg-zinc-900 p-4 rounded-xl text-center font-bold border border-zinc-800">
          Entrar como Admin
        </Link>
      </div>
    </main>
  )
}