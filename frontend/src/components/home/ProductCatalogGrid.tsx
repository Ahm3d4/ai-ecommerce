import React from 'react';
import { ProductCard } from '../ProductCard';
import type { Product } from '../../services/api';

interface ProductCatalogGridProps {
  selectedCategory: string;
  selectedSubcategory?: string;
  filteredProducts: Product[];
  searchQuery: string;
  sortBy: string;
  setSortBy: (val: string) => void;
  maxPrice: string;
  setMaxPrice: (val: string) => void;
  inStockOnly: boolean;
  setInStockOnly: (val: boolean) => void;
  onClearFilters: () => void;
  onBackToAllCategories: () => void;
  onAddToCart: (product: Product) => void;
}

const controlStyle: React.CSSProperties = {
  backgroundColor: '#1f2028',
  color: '#f3f4f6',
  border: '1px solid #2e303a',
  borderRadius: '6px',
  padding: '9px 12px'
};

export const ProductCatalogGrid: React.FC<ProductCatalogGridProps> = ({
  selectedCategory,
  selectedSubcategory = 'All',
  filteredProducts,
  searchQuery,
  sortBy,
  setSortBy,
  maxPrice,
  setMaxPrice,
  inStockOnly,
  setInStockOnly,
  onClearFilters,
  onBackToAllCategories,
  onAddToCart
}) => {
  return (
    <>
      {/* Category Header Banner */}
      <div
        style={{
          backgroundColor: '#1e1e1e',
          border: 'none',
          outline: 'none',
          borderRadius: '12px',
          padding: '20px',
          marginBottom: '24px'
        }}
      >
        <h2 style={{ margin: 0 }}>
          {selectedCategory}
          {selectedSubcategory && selectedSubcategory !== 'All' ? ` • ${selectedSubcategory}` : ''}
        </h2>
        <p style={{ margin: '8px 0 0', color: '#aaa' }}>
          {selectedCategory === 'All'
            ? 'Showing every available product.'
            : `Filtered to ${selectedCategory}${selectedSubcategory !== 'All' ? ` (${selectedSubcategory})` : ''}.`}
        </p>
      </div>

      {/* Filter and Navigation Toolbar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '16px',
          flexWrap: 'wrap',
          marginBottom: '20px'
        }}
      >
        <button
          type="button"
          onClick={onBackToAllCategories}
          style={{
            backgroundColor: '#2e303a',
            color: '#f3f4f6',
            border: 'none',
            outline: 'none',
            borderRadius: '6px',
            padding: '8px 12px',
            cursor: 'pointer'
          }}
        >
          ← All Categories
        </button>

        <div
          style={{
            display: 'flex',
            gap: '12px',
            flexWrap: 'wrap',
            justifyContent: 'flex-end',
            marginBottom: 0,
            flex: '1 1 auto',
            alignItems: 'center'
          }}
        >
          <select
            style={controlStyle}
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="featured">Featured</option>
            <option value="price-low">Price: Low to High</option>
            <option value="price-high">Price: High to Low</option>
            <option value="newest">Newest</option>
          </select>

          <input
            style={controlStyle}
            type="number"
            placeholder="Maximum price"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
          />

          <label style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: '#cbd5e1', fontSize: '14px', cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={inStockOnly}
              onChange={(e) => setInStockOnly(e.target.checked)}
            />
            In stock only
          </label>

          <button
            style={controlStyle}
            type="button"
            onClick={onClearFilters}
          >
            Clear filters
          </button>
        </div>
      </div>

      {/* Products Grid or Empty State */}
      {filteredProducts.length === 0 ? (
        <div
          style={{
            padding: '40px 0',
            color: '#94a3b8',
            textAlign: 'center',
            fontSize: '16px'
          }}
        >
          No hardware components match your search term "{searchQuery}" in the {selectedCategory} category.
        </div>
      ) : (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))',
            gap: '20px',
            marginTop: '20px'
          }}
        >
          {filteredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onAddToCart={onAddToCart}
            />
          ))}
        </div>
      )}
    </>
  );
};

export default ProductCatalogGrid;

