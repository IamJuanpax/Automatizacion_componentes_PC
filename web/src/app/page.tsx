import React from 'react';
import { PrismaClient } from '@prisma/client';

// Forzar a Next.js a no cachear la página para ver cambios en tiempo real
export const revalidate = 0;

const prisma = new PrismaClient();

export default async function Home() {
  // Consultar todos los productos activos, su tienda de origen y todo el historial de precios ordenado por fecha
  const products = await prisma.product.findMany({
    where: { isActive: true },
    include: {
      store: true,
      priceHistory: {
        orderBy: { createdAt: 'desc' }
      }
    }
  });

  return (
    <main className="container">
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h1>HardDrop 🚀</h1>
        <span style={{ fontSize: '0.875rem', color: '#8b949e' }}>
          Monitoreando {products.length} productos en tiempo real
        </span>
      </header>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
        {products.length === 0 ? (
          <p style={{ gridColumn: '1 / -1', textAlign: 'center', color: '#8b949e', padding: '3rem' }}>
            No hay productos monitoreados en este momento. Ejecuta el scraper para comenzar a registrar componentes.
          </p>
        ) : (
          products.map((product) => {
            const history = product.priceHistory;
            const currentPrice = history[0]?.price;
            const previousPrice = history[1]?.price;
            
            let variationText = '';
            let variationColor = '#8b949e';
            
            if (currentPrice && previousPrice) {
              const diffPct = ((previousPrice - currentPrice) / previousPrice) * 100;
              if (diffPct > 0) {
                variationText = `▼ ${diffPct.toFixed(1)}%`;
                variationColor = 'var(--accent)'; // Verde / Oferta
              } else if (diffPct < 0) {
                variationText = `▲ ${Math.abs(diffPct).toFixed(1)}%`;
                variationColor = 'var(--error)'; // Rojo / Subida
              }
            }

            return (
              <article className="card" key={product.id}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                  <span style={{ fontSize: '0.75rem', fontWeight: 'bold', color: '#8b949e', textTransform: 'uppercase' }}>
                    Tienda: {product.store.name}
                  </span>
                  {variationText && (
                    <span style={{ fontSize: '0.875rem', fontWeight: 'bold', color: variationColor }}>
                      {variationText}
                    </span>
                  )}
                </div>
                <h2 style={{ fontSize: '1.1rem', marginBottom: '0.5rem', minHeight: '2.5rem', lineBreak: 'anywhere' }}>
                  {product.name}
                </h2>
                <p style={{ fontSize: '1.75rem', fontWeight: 'bold', color: 'var(--primary)', margin: '0.5rem 0' }}>
                  {currentPrice ? `$${currentPrice.toLocaleString('es-AR')}` : 'Sin precio'}
                </p>
                {previousPrice && previousPrice !== currentPrice && (
                  <p style={{ fontSize: '0.875rem', color: '#8b949e', textDecoration: 'line-through' }}>
                    ${previousPrice.toLocaleString('es-AR')}
                  </p>
                )}
                <div style={{ marginTop: '1.5rem', display: 'flex', gap: '0.5rem' }}>
                  <a href={product.url} target="_blank" rel="noopener noreferrer" className="btn" style={{ flex: 1, textAlign: 'center' }}>
                    Ir a Tienda
                  </a>
                </div>
              </article>
            );
          })
        )}
      </div>
    </main>
  );
}
