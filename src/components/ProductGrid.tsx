import React, { useState, useMemo } from 'react';
import { useStore } from '../context/StoreContext';
import { ProductCard } from './ProductCard';

type TabType = 'all' | 'featured' | 'bestsellers' | 'discounted' | 'latest';

export const ProductGrid: React.FC = () => {
  const { 
    products, 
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
      // Must be published
      if (!p.published) return false;

      // Tab filter
      if (activeTab === 'featured' && !p.featured) return false;
      if (activeTab === 'bestsellers' && !p.bestSeller) return false;
      if (activeTab === 'discounted' && p.regularPrice <= p.discountedPrice) return false;

      // Category filter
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

  return (
    <section id="products" className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
      
      {/* Tab Controls */}
      <div className="flex items-center justify-end mb-5">
        <div className="flex items-center p-1 bg-slate-900 border border-slate-800 rounded-xl overflow-x-auto max-w-full">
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
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap transition-colors ${
                activeTab === tab.id
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Category Pills/Chips for Quick Clicking */}
      <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-4 scrollbar-none">
        {categories.map(cat => (
          <button
            key={cat}
            type="button"
            onClick={() => setSelectedCategoryFilter(cat)}
            className={`px-3 py-1.5 text-xs font-medium rounded-xl whitespace-nowrap transition-colors ${
              selectedCategoryFilter === cat 
                ? 'bg-blue-600/20 text-blue-400 border border-blue-500/40' 
                : 'bg-slate-900/60 text-slate-400 border border-slate-800/80 hover:text-white hover:border-slate-700'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Responsive Products Grid (2 columns on mobile, 3 on tablet, 4 on desktop) */}
      {displayedProducts.length > 0 ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5 lg:gap-6">
          {displayedProducts.map(product => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <div className="text-center py-16 px-4 bg-slate-900/40 rounded-2xl border border-slate-800/80">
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
            className="px-8 py-3 bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 text-slate-200 hover:text-white text-xs sm:text-sm font-semibold rounded-xl transition-all shadow-md active:scale-95"
          >
            Load More Products ({filteredProducts.length - displayedProducts.length} remaining)
          </button>
        </div>
      )}

    </section>
  );
};
