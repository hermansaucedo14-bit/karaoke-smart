'use client'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { QRCodeSVG } from 'qrcode.react'

export default function AdminPage() {
  const [mesas, setMesas] = useState<any[]>([])
  const [pedidos, setPedidos] = useState<any[]>([])
  const [baseUrl, setBaseUrl] = useState('')

  useEffect(() => {
    setBaseUrl(window.location.origin)

    const getMesas = async () => {
      const { data } = await supabase
        .from('mesas')
        .select('*')
        .order('numero_mesa', { ascending: true })
      if (data) setMesas(data)
    }

    const getPedidos = async () => {
      const { data } = await supabase
        .from('pedidos')
        .select('*')
        .neq('estado', 'completado')
      if (data) setPedidos(data)
    }

    getMesas()
    getPedidos()

    // Suscripción live para pedidos
    const channel = supabase.channel('admin-live')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'pedidos' }, () => {
        getPedidos()
      }).subscribe()

    return () => { supabase.removeChannel(channel) }
  }, [])

  const limpiarNoche = async () => {
    if (confirm('¿Borrar todos los pedidos de esta noche?')) {
      await supabase.from('pedidos').delete().neq('estado', 'finalizado')
      window.location.reload()
    }
  }

  const imprimirMesa = (numero: number) => {
    const url = `${baseUrl}/mesa/${numero}`
    const win = window.open('', '_blank')
    if (!win) return
    win.document.write(`
      <html><head><title>QR Mesa ${numero}</title>
      <style>body{display:flex;flex-direction:column;align-items:center;justify-content:center;height:100vh;font-family:sans-serif;background:#fff}
      h2{font-size:32px;font-weight:900;margin-bottom:16px}
      p{color:#888;font-size:13px;margin-top:12px}</style></head>
      <body><h2>MESA ${numero}</h2>
      <div id="qr"></div>
      <p>${url}</p>
      <script src="https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js"><\/script>
      <script>new QRCode(document.getElementById("qr"),{text:"${url}",width:256,height:256}); setTimeout(()=>window.print(),800)<\/script>
      </body></html>
    `)
    win.document.close()
  }

  const mesasActivas = new Set(pedidos.map(p => p.mesa_id)).size

  return (
    <div style={{
      minHeight: '100vh',
      backgroundColor: '#09090b',
      padding: '24px 20px 48px',
      fontFamily: "'Segoe UI', system-ui, sans-serif",
    }}>
      <div style={{ maxWidth: '900px', margin: '0 auto' }}>

        {/* Header */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '24px',
          paddingBottom: '20px',
          borderBottom: '1px solid #27272a',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{
              width: '42px', height: '42px',
              background: 'linear-gradient(135deg, #7e22ce, #4c1d95)',
              borderRadius: '12px',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '20px',
            }}>⚙️</div>
            <div>
              <div style={{ fontSize: '11px', fontWeight: 800, color: '#a855f7', letterSpacing: '0.18em', textTransform: 'uppercase' }}>
                Panel Admin
              </div>
              <div style={{ fontSize: '11px', color: '#52525b', marginTop: '2px', fontWeight: 500, letterSpacing: '0.05em' }}>
                Karaoke Smart
              </div>
            </div>
          </div>

          <button
            onClick={limpiarNoche}
            style={{
              display: 'flex', alignItems: 'center', gap: '7px',
              background: '#1c0a0a',
              border: '1px solid #7f1d1d',
              borderRadius: '10px',
              padding: '8px 14px',
              color: '#ef4444',
              fontSize: '12px', fontWeight: 700,
              cursor: 'pointer',
              letterSpacing: '0.05em',
              fontFamily: 'inherit',
            }}
          >
            🗑 Reiniciar Noche
          </button>
        </div>

        {/* Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px', marginBottom: '28px' }}>
          {[
            { num: mesas.length, label: 'Total Mesas', color: '#f4f4f5' },
            { num: mesasActivas, label: 'Mesas Activas', color: '#22c55e' },
            { num: pedidos.length, label: 'Pedidos Pendientes', color: '#eab308' },
          ].map(s => (
            <div key={s.label} style={{
              background: '#18181b',
              border: '1px solid #27272a',
              borderRadius: '12px',
              padding: '14px 12px',
              textAlign: 'center',
            }}>
              <div style={{ fontSize: '24px', fontWeight: 900, color: s.color, lineHeight: 1 }}>{s.num}</div>
              <div style={{ fontSize: '10px', color: '#52525b', fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase', marginTop: '4px' }}>
                {s.label}
              </div>
            </div>
          ))}
        </div>

        {/* Section label */}
        <div style={{ fontSize: '10px', fontWeight: 800, color: '#52525b', letterSpacing: '0.18em', textTransform: 'uppercase', marginBottom: '14px' }}>
          Mesas & códigos QR
        </div>

        {/* Grid de mesas */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
          gap: '12px',
        }}>
          {mesas.map(m => {
            const tieneActividad = pedidos.some(p => p.mesa_id === m.numero_mesa)
            const url = `${baseUrl}/mesa/${m.numero_mesa}`

            return (
              <div key={m.id} style={{
                background: tieneActividad ? '#130d1a' : '#18181b',
                border: `1px solid ${tieneActividad ? '#a855f740' : '#27272a'}`,
                borderRadius: '16px',
                padding: '18px 14px 14px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                transition: 'border-color 0.2s',
              }}>
                {/* Número */}
                <div style={{
                  fontSize: '11px', fontWeight: 900,
                  color: tieneActividad ? '#a855f7' : '#52525b',
                  letterSpacing: '0.12em',
                  marginBottom: '12px',
                  display: 'flex', alignItems: 'center', gap: '6px',
                }}>
                  {tieneActividad && (
                    <span style={{
                      width: '6px', height: '6px',
                      background: '#a855f7',
                      borderRadius: '50%',
                      display: 'inline-block',
                      animation: 'blink 1.5s infinite',
                    }} />
                  )}
                  MESA {m.numero_mesa}
                </div>

                {/* QR */}
                <div style={{
                  background: '#fff',
                  borderRadius: '10px',
                  padding: '10px',
                  marginBottom: '10px',
                }}>
                  <QRCodeSVG value={url} size={140} />
                </div>

                {/* URL */}
                <p style={{
                  fontSize: '9px',
                  color: '#3f3f46',
                  fontFamily: 'monospace',
                  marginBottom: '12px',
                  textAlign: 'center',
                  wordBreak: 'break-all',
                }}>
                  {url}
                </p>

                {/* Botón imprimir */}
                <button
                  onClick={() => imprimirMesa(m.numero_mesa)}
                  style={{
                    width: '100%',
                    background: '#27272a',
                    border: 'none',
                    borderRadius: '8px',
                    padding: '9px 0',
                    color: '#a1a1aa',
                    fontSize: '11px', fontWeight: 700,
                    cursor: 'pointer',
                    fontFamily: 'inherit',
                    letterSpacing: '0.05em',
                    transition: 'all 0.15s',
                  }}
                  onMouseEnter={e => {
                    e.currentTarget.style.background = '#7e22ce'
                    e.currentTarget.style.color = '#fff'
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.background = '#27272a'
                    e.currentTarget.style.color = '#a1a1aa'
                  }}
                >
                  🖨 Imprimir QR
                </button>
              </div>
            )
          })}
        </div>
      </div>

      <style>{`
        @keyframes blink { 0%,100%{opacity:1} 50%{opacity:0.3} }
      `}</style>
    </div>
  )
}