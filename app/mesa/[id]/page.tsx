'use client'
import { useState, use } from 'react'
import { supabase } from '@/lib/supabase'

const GENEROS = [
  { emoji: '🎷', label: 'Salsa' },
  { emoji: '🎸', label: 'Rock' },
  { emoji: '🎵', label: 'Pop' },
  { emoji: '🔥', label: 'Reggaeton' },
  { emoji: '💔', label: 'Balada' },
  { emoji: '✨', label: 'K-Pop' },
]

export default function PedidoCliente({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params)
  const mesaId = resolvedParams.id

  const [enviado, setEnviado] = useState(false)
  const [loading, setLoading] = useState(false)
  const [genero, setGenero] = useState('Salsa')

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)
    const formData = new FormData(e.currentTarget)

    const { error } = await supabase.from('pedidos').insert([{
      mesa_id: parseInt(mesaId),
      nombre_persona: formData.get('nombre'),
      cancion: formData.get('cancion'),
      artista: formData.get('artista'),
      genero,
      comentario: formData.get('comentario'),
    }])

    setLoading(false)
    if (!error) setEnviado(true)
    else alert('Error: ' + error.message)
  }

  if (enviado) return (
    <div style={{
      minHeight: '100vh',
      backgroundColor: '#000',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '24px',
      textAlign: 'center',
    }}>
      <div style={{ fontSize: '72px', marginBottom: '16px' }}>🎤</div>
      <h2 style={{ fontSize: '26px', fontWeight: 900, color: '#22c55e', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
        ¡Pedido Enviado!
      </h2>
      <p style={{ color: '#52525b', marginTop: '10px', fontSize: '15px' }}>
        Espera tu turno, el DJ ya tiene tu canción.
      </p>
      <div style={{
        marginTop: '24px',
        background: '#111',
        border: '1px solid #27272a',
        borderRadius: '14px',
        padding: '16px 24px',
      }}>
        <p style={{ color: '#52525b', fontSize: '12px', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
          Mientras tanto...
        </p>
        <p style={{ color: '#eab308', fontSize: '14px', fontWeight: 700, marginTop: '6px' }}>
          🍹 Pide algo en la barra
        </p>
      </div>
      <button
        onClick={() => setEnviado(false)}
        style={{ marginTop: '28px', color: '#52525b', background: 'none', border: 'none', cursor: 'pointer', fontSize: '14px', textDecoration: 'underline' }}
      >
        Pedir otra canción
      </button>
    </div>
  )

  return (
    <main style={{ minHeight: '100vh', backgroundColor: '#000', color: '#fff', fontFamily: "'Segoe UI', system-ui, sans-serif" }}>
      <div style={{ maxWidth: '480px', margin: '0 auto' }}>

        {/* Hero */}
        <div style={{
          background: 'linear-gradient(180deg, #1a1200 0%, #000 100%)',
          padding: '40px 24px 28px',
          textAlign: 'center',
          borderBottom: '1px solid #1c1a00',
        }}>
          <div style={{ fontSize: '52px', marginBottom: '12px' }}>🎤</div>
          <div style={{
            display: 'inline-block',
            background: '#eab308',
            color: '#000',
            fontSize: '11px',
            fontWeight: 900,
            letterSpacing: '0.2em',
            padding: '4px 16px',
            borderRadius: '99px',
            marginBottom: '14px',
          }}>
            MESA {mesaId}
          </div>
          <h1 style={{
            fontSize: '30px', fontWeight: 900,
            color: '#fef9c3', fontStyle: 'italic',
            letterSpacing: '0.04em', textTransform: 'uppercase',
            lineHeight: 1,
          }}>
            Karaoke Request
          </h1>
          <p style={{ fontSize: '12px', color: '#71600a', marginTop: '8px', letterSpacing: '0.08em', textTransform: 'uppercase', fontWeight: 600 }}>
            ¡Elige tu canción y canta!
          </p>
        </div>

        {/* Formulario */}
        <form onSubmit={handleSubmit} style={{ padding: '24px 20px 40px' }}>

          {/* Nombre */}
          <Field label="Tu nombre">
            <input name="nombre" required placeholder="¿Cómo te llamás?" style={inputStyle} />
          </Field>

          {/* Canción */}
          <Field label="Canción">
            <input name="cancion" required placeholder="Nombre de la canción" style={inputStyle} />
          </Field>

          {/* Artista */}
          <Field label="Artista">
            <input name="artista" required placeholder="¿Quién la canta?" style={inputStyle} />
          </Field>

          {/* Género */}
          <Field label="Género">
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px' }}>
              {GENEROS.map(g => (
                <button
                  key={g.label}
                  type="button"
                  onClick={() => setGenero(g.label)}
                  style={{
                    background: genero === g.label ? '#1a1200' : '#111',
                    border: `1px solid ${genero === g.label ? '#eab308' : '#27272a'}`,
                    borderRadius: '10px',
                    padding: '10px 4px',
                    color: genero === g.label ? '#eab308' : '#71717a',
                    fontSize: '12px',
                    fontWeight: 700,
                    cursor: 'pointer',
                    transition: 'all 0.15s',
                    fontFamily: 'inherit',
                  }}
                >
                  {g.emoji} {g.label}
                </button>
              ))}
            </div>
          </Field>

          {/* Divider */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', margin: '20px 0 16px' }}>
            <div style={{ flex: 1, height: '1px', background: '#1c1c1e' }} />
            <span style={{ fontSize: '10px', color: '#3f3f46', fontWeight: 700, letterSpacing: '0.1em' }}>OPCIONAL</span>
            <div style={{ flex: 1, height: '1px', background: '#1c1c1e' }} />
          </div>

          {/* Dedicatoria */}
          <Field label="Dedicatoria">
            <textarea
              name="comentario"
              placeholder="Para alguien especial... 💛"
              style={{ ...inputStyle, height: '80px', resize: 'none' }}
            />
          </Field>

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            style={{
              width: '100%',
              background: loading ? '#52525b' : 'linear-gradient(180deg, #eab308 0%, #ca8a04 100%)',
              color: '#000',
              fontSize: '16px',
              fontWeight: 900,
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
              padding: '18px',
              border: 'none',
              borderRadius: '16px',
              cursor: loading ? 'not-allowed' : 'pointer',
              marginTop: '8px',
              fontFamily: 'inherit',
              boxShadow: '0 8px 28px rgba(234,179,8,0.25)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '10px',
            }}
          >
            <span style={{ fontSize: '18px' }}>🎵</span>
            {loading ? 'ENVIANDO...' : 'ENVIAR AL DJ'}
          </button>

          <p style={{ textAlign: 'center', fontSize: '11px', color: '#27272a', marginTop: '16px', letterSpacing: '0.06em' }}>
            Tu pedido llegará directo a la cabina
          </p>
        </form>
      </div>
    </main>
  )
}

// Helpers
const inputStyle: React.CSSProperties = {
  width: '100%',
  background: '#111',
  border: '1px solid #27272a',
  borderRadius: '14px',
  padding: '14px 16px',
  color: '#f4f4f5',
  fontSize: '15px',
  fontFamily: 'inherit',
  outline: 'none',
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div style={{ marginBottom: '14px' }}>
      <label style={{
        display: 'block',
        fontSize: '10px',
        fontWeight: 800,
        color: '#52525b',
        letterSpacing: '0.15em',
        textTransform: 'uppercase',
        marginBottom: '6px',
      }}>
        {label}
      </label>
      {children}
    </div>
  )
}