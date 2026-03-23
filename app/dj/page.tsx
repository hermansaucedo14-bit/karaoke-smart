'use client'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'

export default function PanelDJ() {
  const [pedidos, setPedidos] = useState<any[]>([])

  useEffect(() => {
    const cargarPedidos = async () => {
      const { data } = await supabase.from('pedidos').select('*').neq('estado', 'completado').order('created_at', { ascending: true })
      if (data) setPedidos(data)
    }
    cargarPedidos()

    const channel = supabase.channel('dj-live').on('postgres_changes', { event: '*', schema: 'public', table: 'pedidos' }, (payload) => {
      if (payload.eventType === 'INSERT') {
        setPedidos((prev) => [...prev, payload.new])
        new Audio('https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3').play().catch(() => {})
      } else if (payload.eventType === 'UPDATE' && payload.new.estado === 'completado') {
        setPedidos((prev) => prev.filter(p => p.id !== payload.new.id))
      }
    }).subscribe()

    return () => { supabase.removeChannel(channel) }
  }, [])

  const completar = async (id: string) => {
    await supabase.from('pedidos').update({ estado: 'completado' }).eq('id', id)
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-white p-4">
      <h1 className="text-xl font-black text-yellow-500 border-b border-zinc-800 pb-4 mb-6">DJ CONTROL - PEDIDOS LIVE</h1>
      <div className="grid gap-3">
        {pedidos.length === 0 ? <p className="text-zinc-700 text-center mt-20 font-bold uppercase">Sin pedidos aún...</p> : 
          pedidos.map(p => (
            <div key={p.id} className="bg-zinc-900 p-4 rounded-2xl flex justify-between items-center border border-zinc-800">
              <div>
                <span className="bg-yellow-500 text-black text-xs font-black px-2 py-0.5 rounded">MESA {p.mesa_id}</span>
                <h2 className="text-lg font-bold mt-1 uppercase leading-tight">{p.cancion}</h2>
                <p className="text-zinc-400 text-sm font-medium">{p.artista} • <span className="text-yellow-500/50">{p.nombre_persona}</span></p>
              </div>
              <button onClick={() => completar(p.id)} className="bg-zinc-800 hover:bg-green-600 w-12 h-12 rounded-full font-bold transition-all active:scale-90">OK</button>
            </div>
          ))
        }
      </div>
    </div>
  )
}