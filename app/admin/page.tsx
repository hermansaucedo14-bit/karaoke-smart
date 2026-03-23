'use client'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { QRCodeSVG } from 'qrcode.react'

export default function AdminPage() {
  const [mesas, setMesas] = useState<any[]>([])
  const [baseUrl, setBaseUrl] = useState('')

  useEffect(() => {
    setBaseUrl(window.location.origin)
    const getMesas = async () => {
      const { data } = await supabase.from('mesas').select('*').order('numero_mesa', { ascending: true })
      if (data) setMesas(data)
    }
    getMesas()
  }, [])

  const limpiarNoche = async () => {
    if (confirm("¿Borrar todos los pedidos?")) {
      await supabase.from('pedidos').delete().neq('estado', 'finalizado')
      window.location.reload()
    }
  }

  return (
    <div className="min-h-screen bg-zinc-100 p-6">
      <div className="max-w-5xl mx-auto">
        <header className="flex justify-between items-center mb-10">
          <h1 className="text-3xl font-black text-zinc-900">ADMINISTRACIÓN ⚙️</h1>
          <button onClick={limpiarNoche} className="bg-red-500 text-white px-4 py-2 rounded-lg font-bold">Reiniciar Noche</button>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {mesas.map(m => (
            <div key={m.id} className="bg-white p-6 rounded-3xl shadow-xl flex flex-col items-center border border-zinc-200">
              <span className="text-zinc-300 text-4xl font-black mb-2">#{m.numero_mesa}</span>
              <div className="bg-white p-3 border-4 border-zinc-50 rounded-2xl mb-4">
                <QRCodeSVG value={`${baseUrl}/mesa/${m.numero_mesa}`} size={160} />
              </div>
              <p className="text-zinc-400 text-[10px] mb-4 font-mono">{baseUrl}/mesa/{m.numero_mesa}</p>
              <button className="w-full bg-zinc-900 text-white py-3 rounded-xl font-bold">Imprimir QR</button>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}