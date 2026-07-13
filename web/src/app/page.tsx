import React from 'react';
import { PrismaClient } from '@prisma/client';
import ProductsView from './components/ProductsView';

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
      {/* Header Gamer */}
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div className="logo">HARDDROP</div>
        <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontFamily: 'var(--font-gamer)', letterSpacing: '1px' }}>
          LIVE TRACKER v1.0
        </span>
      </header>

      {/* Banner Gamer Memorable */}
      <section className="hero">
        <h1>TRACKING DE HARDWARE</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', maxWidth: '650px', margin: '0.5rem auto 0 auto' }}>
          Monitoreo automático de catálogo de Compra Gamer y FullH4rd. Detección instantánea de variaciones de precios y alertas de ofertas de alto calibre.
        </p>
      </section>

      {/* Renderizado de la vista de interacción del catálogo */}
      <ProductsView initialProducts={products} />
    </main>
  );
}
