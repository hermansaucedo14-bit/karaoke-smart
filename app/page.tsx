import Link from 'next/link';

export default function Home() {
  return (
    <main style={{
      minHeight: '100vh',
      backgroundColor: '#000000',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '32px',
      textAlign: 'center',
    }}>
      
      <h1 className="animate-neon" style={{
        fontSize: 'clamp(48px, 8vw, 80px)',
        fontWeight: 900,
        color: '#ffffff',
        fontStyle: 'italic',
        letterSpacing: '-0.02em',
        marginBottom: '80px',
        lineHeight: 1,
      }}>
        KARAOKE SMART <span style={{ fontStyle: 'normal', marginLeft: '12px' }}>🎤</span>
      </h1>

      <div style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '48px',
        width: '100%',
        maxWidth: '440px',
      }}>
        
        {/* Botón DJ */}
        <Link 
          href="/dj" 
          className="btn-3d animate-glow"
          style={{
            width: '100%',
            maxWidth: '400px',
            background: 'linear-gradient(180deg, #a855f7 0%, #7e22ce 100%)',
            color: '#ffffff',
            padding: '28px 0',
            fontSize: '28px',
            fontWeight: 900,
            letterSpacing: '0.1em',
            border: '4px solid #d8b4fe',
            borderRadius: '9999px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            textDecoration: 'none',
          }}
        >
          ENTRAR COMO DJ
        </Link>

        {/* Separador */}
        <div style={{
          width: '60px',
          height: '1px',
          background: 'rgba(168, 85, 247, 0.3)',
        }} />

        {/* Botón ADMIN */}
        <Link 
          href="/admin"
          className="btn-3d animate-glow"
          style={{
            width: '100%',
            maxWidth: '360px',
            background: 'linear-gradient(180deg, #581c87 0%, #3b0764 100%)',
            color: '#d8b4fe',
            padding: '22px 0',
            fontSize: '22px',
            fontWeight: 900,
            letterSpacing: '0.1em',
            border: '4px solid #7e22ce',
            borderRadius: '9999px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            textDecoration: 'none',
          }}
        >
          ENTRAR COMO ADMIN
        </Link>
      </div>

      <p style={{
        marginTop: '80px',
        color: 'rgba(168, 85, 247, 0.25)',
        fontWeight: 500,
        letterSpacing: '0.5em',
        fontSize: '11px',
        textTransform: 'uppercase',
      }}>
        PREMIUM KARAOKE EXPERIENCE
      </p>
    </main>
  );
}