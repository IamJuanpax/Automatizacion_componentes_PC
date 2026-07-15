"use client";

import React, { useState } from 'react';

interface Store {
  id: string;
  name: string;
  baseUrl: string;
}

interface PriceHistory {
  id: string;
  productId: string;
  price: number;
  createdAt: Date | string;
}

interface Product {
  id: string;
  name: string;
  storeId: string;
  store: Store;
  url: string;
  isActive: boolean;
  priceHistory: PriceHistory[];
}

interface ProductsViewProps {
  initialProducts: Product[];
}

export default function ProductsView({ initialProducts }: ProductsViewProps) {
  const [search, setSearch] = useState('');
  const [storeFilter, setStoreFilter] = useState('all'); // 'all', 'compragamer-uuid-placeholder', 'fullh4rd-uuid-placeholder'
  const [sortBy, setSortBy] = useState('default'); // 'default', 'price-asc', 'price-desc', 'discount-desc'
  const [openTimelines, setOpenTimelines] = useState<Record<string, boolean>>({});

  const toggleTimeline = (productId: string) => {
    setOpenTimelines(prev => ({
      ...prev,
      [productId]: !prev[productId]
    }));
  };

  // Helper para calcular descuento
  const getProductDiscount = (product: Product) => {
    const history = product.priceHistory;
    const currentPrice = history[0]?.price;
    const previousPrice = history[1]?.price;
    if (currentPrice && previousPrice && currentPrice < previousPrice) {
      return ((previousPrice - currentPrice) / previousPrice) * 100;
    }
    return 0;
  };

  // 1. Filtrar productos completos por búsqueda y tienda
  const matchedProducts = initialProducts.filter((product) => {
    const matchesSearch = product.name.toLowerCase().includes(search.toLowerCase());
    const matchesStore = storeFilter === 'all' || product.storeId === storeFilter;
    return matchesSearch && matchesStore;
  });

  // 2. Obtener Top Ofertas basadas en los productos filtrados (más del 0% de descuento, ordenado de mayor a menor, máx 3)
  const topOffers = [...matchedProducts]
    .map(p => ({ product: p, discount: getProductDiscount(p) }))
    .filter(item => item.discount > 0)
    .sort((a, b) => b.discount - a.discount)
    .slice(0, 3);

  // 3. Ordenar productos para la grilla principal
  const filteredProducts = [...matchedProducts].sort((a, b) => {
    const aPrice = a.priceHistory[0]?.price || 0;
    const bPrice = b.priceHistory[0]?.price || 0;

    if (sortBy === 'price-asc') {
      return aPrice - bPrice;
    }
    if (sortBy === 'price-desc') {
      return bPrice - aPrice;
    }
    if (sortBy === 'discount-desc') {
      return getProductDiscount(b) - getProductDiscount(a);
    }
    return 0; // default
  });

  return (
    <div>
      {/* 🚀 Sección de Top Ofertas */}
      {topOffers.length > 0 && (
        <section className="top-offers-section">
          <h2>
            <span>🔥</span> MEJORES OFERTAS ENCONTRADAS
          </h2>
          <div className="top-offers-grid">
            {topOffers.map(({ product, discount }) => {
              const currentPrice = product.priceHistory[0]?.price || 0;
              const previousPrice = product.priceHistory[1]?.price || 0;
              return (
                <article key={`top-${product.id}`} className="product-card offer-card-glow">
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span className={`store-badge ${product.store.name.toLowerCase().replace(/\s+/g, '')}`}>
                        {product.store.name}
                      </span>
                      <span className="discount-badge">
                        OFERTA -{discount.toFixed(0)}%
                      </span>
                    </div>
                    <h3 className="product-title" style={{ fontSize: '1.1rem', height: '3.2rem', lineHeight: '1.45' }}>
                      {product.name}
                    </h3>
                  </div>
                  <div>
                    <div className="price-container">
                      <div className="price-current">${currentPrice.toLocaleString('es-AR')}</div>
                      <div className="price-old">${previousPrice.toLocaleString('es-AR')}</div>
                    </div>
                    <a
                      href={product.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-gamer"
                      style={{ background: 'linear-gradient(135deg, #00ff88 0%, #00b3ff 100%)', boxShadow: '0 4px 15px rgba(0, 255, 136, 0.3)', color: '#060709' }}
                    >
                      Aprovechar Oferta
                    </a>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* 🛠️ Barra de Controles / Filtros */}
      <div className="filters-bar">
        <div className="search-input-wrapper">
          <input
            type="text"
            placeholder="🔎 Buscar componente... (ej: RTX 4060, MSI, Asus)"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="filter-selects">
          <select
            value={storeFilter}
            onChange={(e) => setStoreFilter(e.target.value)}
          >
            <option value="all">Todas las Tiendas</option>
            <option value="compragamer-uuid-placeholder">Compra Gamer</option>
            <option value="fullh4rd-uuid-placeholder">FullH4rd</option>
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="default">Ordenar por: Relevancia</option>
            <option value="price-asc">Precio: Menor a Mayor</option>
            <option value="price-desc">Precio: Mayor a Menor</option>
            <option value="discount-desc">Descuento: Mayor a Menor</option>
          </select>
        </div>
      </div>

      {/* 📦 Grilla Completa de Componentes */}
      <div className="products-grid">
        {filteredProducts.length === 0 ? (
          <p style={{ gridColumn: '1 / -1', textAlign: 'center', color: 'var(--text-muted)', padding: '4rem 1rem' }}>
            No se encontraron componentes que coincidan con la búsqueda.
          </p>
        ) : (
          filteredProducts.map((product) => {
            const history = product.priceHistory;
            const currentPrice = history[0]?.price;
            const previousPrice = history[1]?.price;
            const discount = getProductDiscount(product);
            const isTimelineOpen = !!openTimelines[product.id];

            return (
              <article className="product-card" key={product.id}>
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem' }}>
                    <span className={`store-badge ${product.store.name.toLowerCase().replace(/\s+/g, '')}`}>
                      {product.store.name}
                    </span>
                    {discount > 0 && (
                      <span className="discount-badge" style={{ fontSize: '0.7rem', padding: '0.15rem 0.4rem' }}>
                        -{discount.toFixed(0)}%
                      </span>
                    )}
                  </div>
                  <h2 className="product-title" title={product.name}>
                    {product.name}
                  </h2>
                </div>

                <div>
                  {/* Historial Timeline Desplegable */}
                  {history.length > 1 && (
                    <div>
                      <button
                        className="timeline-toggle"
                        onClick={() => toggleTimeline(product.id)}
                      >
                        {isTimelineOpen ? '▲ Ocultar Historial' : '▼ Ver Historial de Precios'}
                      </button>

                      {isTimelineOpen && (
                        <div className="price-timeline">
                          {history.slice(0, 4).map((record, index) => {
                            const date = new Date(record.createdAt);
                            const formattedDate = date.toLocaleDateString('es-AR', {
                              day: '2-digit',
                              month: '2-digit',
                              hour: '2-digit',
                              minute: '2-digit'
                            });
                            return (
                              <div key={record.id} className={`timeline-item ${index === 0 ? 'active' : ''}`}>
                                <div className="timeline-price">${record.price.toLocaleString('es-AR')}</div>
                                <div className="timeline-date">{formattedDate} hs</div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  )}

                  <div className="price-container">
                    <div className="price-current">
                      {currentPrice ? `$${currentPrice.toLocaleString('es-AR')}` : 'Sin precio'}
                    </div>
                    {previousPrice && previousPrice !== currentPrice && (
                      <div className="price-old">${previousPrice.toLocaleString('es-AR')}</div>
                    )}
                  </div>

                  <a href={product.url} target="_blank" rel="noopener noreferrer" className="btn-gamer">
                    Ver en Tienda
                  </a>
                </div>
              </article>
            );
          })
        )}
      </div>
    </div>
  );
}
