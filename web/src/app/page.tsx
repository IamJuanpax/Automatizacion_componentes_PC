import React from 'react';

export default function Home() {
  return (
    <main className="container">
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h1>Radar de Hardware 🚀</h1>
        <button className="btn">Agregar Producto</button>
      </header>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
        <article className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
            <span style={{ fontSize: '0.875rem', color: 'var(--primary)' }}>Compra Gamer</span>
            <span style={{ fontSize: '0.875rem', color: 'var(--accent)' }}>▼ 5%</span>
          </div>
          <h2 style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>RTX 4060 Ti 8GB</h2>
          <p style={{ fontSize: '2rem', fontWeight: 'bold', color: 'var(--primary)' }}>
            $450,000
          </p>
          <p style={{ fontSize: '0.875rem', color: '#8b949e', textDecoration: 'line-through' }}>
            $475,000
          </p>
          <div style={{ marginTop: '1.5rem', display: 'flex', gap: '0.5rem' }}>
            <a href="#" className="btn" style={{ flex: 1, textAlign: 'center' }}>Ver Historial</a>
            <a href="#" className="btn" style={{ flex: 1, textAlign: 'center', background: 'transparent', color: 'var(--foreground)' }}>Ir a Tienda</a>
          </div>
        </article>

        <article className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
            <span style={{ fontSize: '0.875rem', color: 'var(--primary)' }}>FullH4rd</span>
            <span style={{ fontSize: '0.875rem', color: 'var(--error)' }}>▲ 2%</span>
          </div>
          <h2 style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>Ryzen 5 7600X</h2>
          <p style={{ fontSize: '2rem', fontWeight: 'bold', color: 'var(--primary)' }}>
            $280,000
          </p>
          <p style={{ fontSize: '0.875rem', color: '#8b949e', textDecoration: 'line-through' }}>
            $274,500
          </p>
          <div style={{ marginTop: '1.5rem', display: 'flex', gap: '0.5rem' }}>
            <a href="#" className="btn" style={{ flex: 1, textAlign: 'center' }}>Ver Historial</a>
            <a href="#" className="btn" style={{ flex: 1, textAlign: 'center', background: 'transparent', color: 'var(--foreground)' }}>Ir a Tienda</a>
          </div>
        </article>
      </div>
    </main>
  );
}
