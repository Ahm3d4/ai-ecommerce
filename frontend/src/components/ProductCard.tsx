// 📁 src/components/ProductCard.tsx
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchProductReviews, type Product } from '../services/api';

interface ProductCardProps {
  product: Product;
  onAddToCart: (product: Product) => void;
  compact?: boolean;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, onAddToCart, compact = false }) => {
  const [isAdded, setIsAdded] = useState(false);
  const [averageRating, setAverageRating] = useState(0);
  const [reviewCount, setReviewCount] = useState(0);

  useEffect(() => {
    fetchProductReviews(product.id)
      .then((reviews) => {
        if (!reviews.length) {
          setAverageRating(0);
          setReviewCount(0);
          return;
        }

        const total = reviews.reduce((sum, review) => sum + review.rating, 0);
        setAverageRating(total / reviews.length);
        setReviewCount(reviews.length);
      })
      .catch(() => {
        setAverageRating(0);
        setReviewCount(0);
      });
  }, [product.id]);

  const handleAddToCart = () => {
    onAddToCart(product);
    setIsAdded(true);
    window.setTimeout(() => setIsAdded(false), 1200);
  };

  const stars = averageRating > 0
    ? `${'★'.repeat(Math.round(averageRating))}${'☆'.repeat(5 - Math.round(averageRating))}`
    : '☆☆☆☆☆';

  return (
    <div style={{ border: 'none', outline: 'none', borderRadius: '8px', padding: compact ? '10px' : '20px', backgroundColor: '#1e1e1e', display: 'flex', flexDirection: 'column', justifyContent: 'between' }}>
      <Link to={`/product/${product.id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
        <img 
          src={product.imageUrl || 'https://via.placeholder.com/150'} 
          alt={product.name} 
          style={{ width: '100%', height: compact ? '110px' : '180px', objectFit: 'cover', borderRadius: '4px', cursor: 'pointer' }} 
        />
        <h3 style={{ margin: compact ? '8px 0 6px' : '15px 0 10px', fontSize: compact ? '15px' : undefined, cursor: 'pointer' }}>{product.name}</h3>
      </Link>

      {!compact && (
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px', minHeight: '20px' }}>
          <span style={{ color: '#f5b942', letterSpacing: '1px', fontSize: '13px' }}>{stars}</span>
          <span style={{ color: '#9ca3af', fontSize: '12px' }}>
            {reviewCount > 0 ? `${averageRating.toFixed(1)} • ${reviewCount} reviews` : 'No reviews yet'}
          </span>
        </div>
      )}

      <p style={{ color: '#aaa', fontSize: compact ? '12px' : '14px', height: compact ? '32px' : '40px', overflow: 'hidden', margin: compact ? '0 0 8px' : '0 0 15px' }}>
        {product.description}
      </p>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'auto', marginBottom: '8px' }}>
        <span style={{ fontSize: compact ? '15px' : '18px', fontWeight: 'bold', color: '#4caf50' }}>
          ${product.price.toFixed(2)}
        </span>
        <span style={{ fontSize: '12px', color: product.stockQuantity > 0 ? '#8de4a2' : '#ff8a8a' }}>
          {product.stockQuantity > 0 ? (product.stockQuantity <= 3 ? `Only ${product.stockQuantity} left` : 'In stock') : 'Out of stock'}
        </span>
      </div>
      
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'auto' }}>
        <button 
          onClick={handleAddToCart}
          style={{
            backgroundColor: isAdded ? '#1f7a45' : '#06b6d4',
            color: 'white',
            border: 'none',
            padding: compact ? '6px 10px' : '8px 16px',
            borderRadius: '4px',
            cursor: 'pointer',
            fontWeight: 'bold',
            transform: isAdded ? 'scale(1.02)' : 'scale(1)',
            transition: 'all 0.2s ease'
          }}
        >
          {isAdded ? 'Added ✓' : 'Add to Cart'}
        </button>
      </div>
    </div>
  );
};