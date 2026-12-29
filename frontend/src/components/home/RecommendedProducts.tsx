import React from 'react';
import { Link } from 'react-router-dom';
import { ProductCard } from '../ProductCard';
import type { Product } from '../../services/api';

interface RecommendedProductsProps {
  recommendations: Product[];
  hasCartItems: boolean;
  onAddToCart: (product: Product) => void;
  onExploreMore: () => void;
}

export const RecommendedProducts: React.FC<RecommendedProductsProps> = ({
  recommendations,
  hasCartItems,
  onAddToCart,
  onExploreMore
}) => {
  if (recommendations.length === 0) return null;

  return (
    <div
      style={{
        marginTop: '0',
        backgroundColor: '#1a1b22',
        border: 'none',
        outline: 'none',
        borderRadius: '10px',
        padding: '14px'
      }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '10px',
          marginBottom: '12px',
          flexWrap: 'wrap'
        }}
      >
        <div>
          <h2 style={{ margin: 0, fontSize: '20px' }}>Recommended for you</h2>
          <p style={{ margin: '5px 0 0', color: '#aaa', fontSize: '13px' }}>
            {hasCartItems
              ? 'Based on your basket and browsing.'
              : 'Popular picks from the most active category.'}
          </p>
        </div>
        <Link
          to="/"
          onClick={onExploreMore}
          style={{
            color: '#0284c7',
            textDecoration: 'none',
            fontWeight: 600,
            fontSize: '13px'
          }}
        >
          Explore more
        </Link>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 160px))',
          justifyContent: 'start',
          gap: '10px'
        }}
      >
        {recommendations.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            onAddToCart={onAddToCart}
            compact
          />
        ))}
      </div>
    </div>
  );
};

export default RecommendedProducts;

