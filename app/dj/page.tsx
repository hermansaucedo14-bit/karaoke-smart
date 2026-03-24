'use client'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'

export default function PanelDJ() {
  const [pedidos, setPedidos] = useState<any[]>([])
  const [completados, setCompletados] = useState(0)

  useEffect(() => {
    const cargarPedidos = async () => {
      const { data } = await supabase
        .from('pedidos')
        .select('*')
        .neq('estado', 'completado')
        .order('created_at', { ascending: true })
      if (data) setPedidos(data)
    }
    cargarPedidos()

    const channel = supabase.channel('dj-live')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'pedidos' }, (payload) => {
        if (payload.eventType === 'INSERT') {
          setPedidos((prev) => [...prev, payload.new])
          new Audio('https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3').play().catch(() => {})
        } else if (payload.eventType === 'UPDATE' && payload.new.estado === 'completado') {
          setPedidos((prev) => prev.filter(p => p.id !== payload.new.id))
          setCompletados(c => c + 1)
        }
      }).subscribe()

    return () => { supabase.removeChannel(channel) }
  }, [])

  const completar = async (id: string) => {
    await supabase.from('pedidos').update({ estado: 'completado' }).eq('id', id)
  }

  const mesasActivas = new Set(pedidos.map(p => p.mesa_id)).size

  return (
    <div style={{
      minHeight: '100vh',
      backgroundColor: '#09090b',
      padding: '20px 16px 40px',
      fontFamily: "'Segoe UI', system-ui, sans-serif",
    }}>
      {/* Header */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        borderBottom: '1px solid #27272a',
        paddingBottom: '16px',
        marginBottom: '20px',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{
            width: '40px', height: '40px',
            background: 'linear-gradient(135deg, #eab308, #ca8a04)',
            borderRadius: '10px',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '20px',
          }}>🎧</div>
          <div>
            <div style={{ fontSize: '11px', fontWeight: 800, letterSpacing: '0.18em', color: '#eab308', textTransform: 'uppercase' }}>
              DJ Control
            </div>
            <div style={{ fontSize: '11px', color: '#52525b', fontWeight: 500, letterSpacing: '0.05em', marginTop: '1px' }}>
              PEDIDOS EN VIVO
            </div>
          </div>
        </div>
        <div style={{
          display: 'flex', alignItems: 'center', gap: '6px',
          background: '#1c1c1e',
          border: '1px solid #ef4444',
          borderRadius: '20px',
          padding: '4px 12px',
          fontSize: '11px',
          fontWeight: 700,
          color: '#ef4444',
          letterSpacing: '0.1em',
        }}>
          <div style={{
            width: '7px', height: '7px',
            background: '#ef4444',
            borderRadius: '50%',
            animation: 'blink 1.2s infinite',
          }} />
          LIVE
        </div>
      </div>

      {/* Queue label */}
      {pedidos.length > 0 && (
        <div style={{ fontSize: '10px', fontWeight: 700, color: '#52525b', letterSpacing: '0.18em', textTransform: 'uppercase', marginBottom: '12px' }}>
          Cola de canciones — {pedidos.length} {pedidos.length === 1 ? 'pedido' : 'pedidos'}
        </div>
      )}

      {/* Lista */}
      {pedidos.length === 0 ? (
        <div style={{ textAlign: 'center', marginTop: '80px', color: '#3f3f46' }}>
          <div style={{ fontSize: '40px', marginBottom: '12px' }}>🎵</div>
          <p style={{ fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', fontSize: '13px' }}>
            Sin pedidos aún...
          </p>
        </div>
      ) : (
        pedidos.map((p, i) => (
          <div key={p.id} style={{
            background: i === 0 ? '#1a1800' : '#18181b',
            border: `1px solid ${i === 0 ? '#eab30844' : '#27272a'}`,
            borderRadius: '16px',
            padding: '14px 16px',
            marginBottom: '10px',
            display: 'flex',
            alignItems: 'center',
            gap: '14px',
            position: 'relative',
            overflow: 'hidden',
          }}>
            {/* Acento izquierdo para el primero */}
            {i === 0 && (
              <div style={{
                position: 'absolute', left: 0, top: 0, bottom: 0,
                width: '3px',
                background: '#eab308',
                borderRadius: '3px 0 0 3px',
              }} />
            )}

            {/* Número */}
            <div style={{
              width: '28px', height: '28px',
              borderRadius: '50%',
              background: i === 0 ? '#eab30820' : '#27272a',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '12px', fontWeight: 800,
              color: i === 0 ? '#eab308' : '#71717a',
              flexShrink: 0,
            }}>
              {i + 1}
            </div>

            {/* Info */}
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{
                display: 'inline-block',
                background: '#eab30820',
                color: '#eab308',
                fontSize: '10px', fontWeight: 800,
                letterSpacing: '0.12em',
                padding: '2px 8px',
                borderRadius: '20px',
                marginBottom: '5px',
              }}>
                MESA {p.mesa_id}
              </div>
              <div style={{
                fontSize: '15px', fontWeight: 800,
                color: '#f4f4f5',
                textTransform: 'uppercase',
                letterSpacing: '0.03em',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                lineHeight: 1.2,
              }}>
                {p.cancion}
              </div>
              <div style={{ fontSize: '12px', color: '#71717a', marginTop: '3px' }}>
                {p.artista} &nbsp;•&nbsp;{' '}
                <span style={{ color: '#a16207', fontWeight: 600 }}>{p.nombre_persona}</span>
              </div>
            </div>

            {/* Botón OK */}
            <button
              onClick={() => completar(p.id)}
              style={{
                width: '44px', height: '44px',
                borderRadius: '50%',
                border: '1.5px solid #3f3f46',
                background: '#18181b',
                color: '#71717a',
                fontSize: '18px',
                cursor: 'pointer',
                flexShrink: 0,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                transition: 'all 0.18s',
              }}
              onMouseEnter={e => {
                const b = e.currentTarget
                b.style.background = '#16a34a'
                b.style.borderColor = '#16a34a'
                b.style.color = '#fff'
                b.style.transform = 'scale(1.08)'
              }}
              onMouseLeave={e => {
                const b = e.currentTarget
                b.style.background = '#18181b'
                b.style.borderColor = '#3f3f46'
                b.style.color = '#71717a'
                b.style.transform = 'scale(1)'
              }}
              onMouseDown={e => { e.currentTarget.style.transform = 'scale(0.92)' }}
              onMouseUp={e => { e.currentTarget.style.transform = 'scale(1.08)' }}
            >
              ✓
            </button>
          </div>
        ))
      )}

      {/* Stats */}
      <div style={{ display: 'flex', gap: '10px', marginTop: '24px' }}>
        {[
          { num: pedidos.length, label: 'En Cola', color: '#f4f4f5' },
          { num: completados, label: 'Completados', color: '#16a34a' },
          { num: mesasActivas, label: 'Mesas Activas', color: '#eab308' },
        ].map(s => (
          <div key={s.label} style={{
            flex: 1,
            background: '#18181b',
            border: '1px solid #27272a',
            borderRadius: '12px',
            padding: '12px',
            textAlign: 'center',
          }}>
            <div style={{ fontSize: '22px', fontWeight: 900, color: s.color, lineHeight: 1 }}>{s.num}</div>
            <div style={{ fontSize: '10px', color: '#52525b', fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase', marginTop: '4px' }}>{s.label}</div>
          </div>
        ))}
      </div>

      <style>{`
        @keyframes blink { 0%,100%{opacity:1} 50%{opacity:0.2} }
      `}</style>
    </div>
  )
}