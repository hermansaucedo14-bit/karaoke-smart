'use client'
import { useState, use } from 'react' // Importamos 'use' para manejar los params
import { supabase } from '@/lib/supabase'

export default function PedidoCliente({ params }: { params: Promise<{ id: string }> }) {
  // Desatamos (unwrap) los params usando la función 'use'
  const resolvedParams = use(params)
  const mesaId = resolvedParams.id

  const [enviado, setEnviado] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)
    const formData = new FormData(e.currentTarget)

    const { error } = await supabase.from('pedidos').insert([{
      mesa_id: parseInt(mesaId), // Usamos la variable resuelta
      nombre_persona: formData.get('nombre'),
      cancion: formData.get('cancion'),
      artista: formData.get('artista'),
      genero: formData.get('genero'),
      comentario: formData.get('comentario')
    }])

    setLoading(false)
    if (!error) setEnviado(true)
    else alert("Error: " + error.message)
  }

  if (enviado) return (
    <div className="min-h-screen bg-black flex flex-col items-center justify-center p-6 text-center">
      <h1 className="text-5xl mb-4">🎤</h1>
      <h2 className="text-2xl font-bold text-green-500 uppercase">¡Pedido Enviado!</h2>
      <p className="text-zinc-400 mt-2">Espera tu turno, el DJ ya tiene tu canción.</p>
      <button onClick={() => setEnviado(false)} className="mt-6 text-zinc-500 underline">Pedir otra</button>
    </div>
  )

  return (
    <main className="min-h-screen bg-black text-white p-6">
      <div className="max-w-md mx-auto">
        <header className="py-10 text-center">
          <span className="bg-yellow-500 text-black px-3 py-1 rounded-full font-bold text-sm">
            MESA {mesaId}
          </span>
          <h1 className="text-3xl font-black mt-4 uppercase italic text-yellow-500">Karaoke Request</h1>
        </header>

        <form onSubmit={handleSubmit} className="space-y-4">
          <input name="nombre" required placeholder="Tu nombre" className="w-full p-4 rounded-xl bg-zinc-900 border border-zinc-800" />
          <input name="cancion" required placeholder="Nombre de la canción" className="w-full p-4 rounded-xl bg-zinc-900 border border-zinc-800" />
          <input name="artista" required placeholder="Artista" className="w-full p-4 rounded-xl bg-zinc-900 border border-zinc-800" />
          
          <select name="genero" className="w-full p-4 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-400">
            <option>Salsa</option>
            <option>Rock</option>
            <option>Pop</option>
            <option>Reggaeton</option>
            <option>Balada</option>
          </select>

          <textarea name="comentario" placeholder="Dedicatoria (Opcional)" className="w-full p-4 rounded-xl bg-zinc-900 border border-zinc-800 h-24" />
          
          <button type="submit" disabled={loading} className="w-full bg-yellow-500 text-black font-black py-4 rounded-xl shadow-lg shadow-yellow-500/20 active:scale-95 transition-all">
            {loading ? 'ENVIANDO...' : 'ENVIAR AL DJ'}
          </button>
        </form>
      </div>
    </main>
  )
}