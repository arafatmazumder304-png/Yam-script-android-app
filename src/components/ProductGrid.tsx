import React, { useState, useMemo } from 'react';
import { useStore } from '../context/StoreContext';
import { ProductCard } from './ProductCard';

type TabType = 'all' | 'featured' | 'bestsellers' | 'discounted' | 'latest';

export const ProductGrid: React.FC = () => {
  const { 
    products, 
    settings,
    selectedCategoryFilter, 
    setSelectedCategoryFilter 
  } = useStore();

  const [activeTab, setActiveTab] = useState<TabType>('all');
  const [visibleCount, setVisibleCount] = useState<number>(8);

  // Extract unique categories from published products
  const categories = useMemo(() => {
    const list = Array.from(new Set(products.map(p => p.category)));
    return ['All', ...list];
  }, [products]);

  // Filter products
  const filteredProducts = useMemo(() => {
    return products.filter(p => {
      if (!p.published) return false;
      if (activeTab === 'featured' && !p.featured) return false;
      if (activeTab === 'bestsellers' && !p.bestSeller) return false;
      if (activeTab === 'discounted' && p.regularPrice <= p.discountedPrice) return false;
      if (selectedCategoryFilter !== 'All' && p.category !== selectedCategoryFilter) return false;
      return true;
    }).sort((a, b) => {
      if (activeTab === 'latest') {
        return new Date(b.lastUpdated).getTime() - new Date(a.lastUpdated).getTime();
      }
      return (b.featured ? 1 : 0) - (a.featured ? 1 : 0);
    });
  }, [products, activeTab, selectedCategoryFilter]);

  const displayedProducts = filteredProducts.slice(0, visibleCount);

  const primary = settings.primaryColor || '#4f46e5';
  const accent = settings.accentColor || '#06b6d4';
  const surface = settings.surfaceColor || '#0f172a';
  const gridColsClass =
    settings.gridColumns === 2
      ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-2'
      : settings.gridColumns === 3
      ? 'grid-cols-2 md:grid-cols-3 lg:grid-cols-3'
      : 'grid-cols-2 md:grid-cols-3 lg:grid-cols-4';

  return (
    <section id="products" className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
      
      {/* Section Header + Tab Controls */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-5">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
            {settings.featuredSectionTitle || 'Trending Fashion & Curated Apparel'}
          </h2>
          {settings.featuredSectionSubtitle && (
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              {settings.featuredSectionSubtitle}
            </p>
          )}
        </div>

        <div
          className="flex items-center p-1 border border-white/10 rounded-xl overflow-x-auto max-w-full"
          style={{ backgroundColor: surface }}
        >
          {(
            [
              { id: 'all', label: 'All Products' },
              { id: 'featured', label: 'Featured' },
              { id: 'bestsellers', label: 'Best Sellers' },
              { id: 'discounted', label: 'Discounts' },
              { id: 'latest', label: 'Latest' },
            ] as const
          ).map(tab => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              style={activeTab === tab.id ? { backgroundColor: primary } : undefined}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap transition-colors ${
                activeTab === tab.id
                  ? 'text-white shadow-xs'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Category Chips */}
      <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-4 scrollbar-none">
        {categories.map(cat => {
          const isSelected = selectedCategoryFilter === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategoryFilter(cat)}
              style={
                isSelected
                  ? {
                      backgroundColor: `${primary}25`,
                      color: accent,
                      borderColor: `${primary}60`,
                    }
                  : { backgroundColor: surface }
              }
              className={`px-3 py-1.5 text-xs font-medium rounded-xl whitespace-nowrap transition-colors border ${
                isSelected
                  ? 'font-semibold'
                  : 'text-slate-400 border-white/10 hover:text-white hover:border-white/25'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Responsive Products Grid */}
      {displayedProducts.length > 0 ? (
        <div className={`grid ${gridColsClass} gap-3 sm:gap-5 lg:gap-6`}>
          {displayedProducts.map(product => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <div
          className="text-center py-16 px-4 rounded-2xl border border-white/10"
          style={{ backgroundColor: surface }}
        >
          <p className="text-base font-semibold text-slate-300">No products found</p>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            Try selecting a different category or tab to browse more items.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategoryFilter('All');
              setActiveTab('all');
            }}
            className="mt-4 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold rounded-xl"
          >
            Show All Products
          </button>
        </div>
      )}

      {/* Load More Button */}
      {displayedProducts.length < filteredProducts.length && (
        <div className="mt-10 flex justify-center">
          <button
            type="button"
            onClick={() => setVisibleCount(prev => prev + 4)}
            style={{ backgroundColor: surface }}
            className="px-8 py-3 hover:brightness-110 border border-white/10 text-slate-200 hover:text-white text-xs sm:text-sm font-semibold rounded-xl transition-all shadow-md active:scale-95"
          >
            Load More Products ({filteredProducts.length - displayedProducts.length} remaining)
          </button>
        </div>
      )}

    </section>
  );
};
