// 📁 src/components/ProductDetails.tsx
import { useEffect, useMemo, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { fetchProducts, fetchProductReviews, type Product, type ProductReview } from '../services/api';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { API_BASE_URL } from '../config';

export const ProductDetails = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { token, isAuthenticated } = useAuth();
  
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isAdded, setIsAdded] = useState(false);
  const [reviews, setReviews] = useState<ProductReview[]>([]);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [reviewMessage, setReviewMessage] = useState('');
  const [allProducts, setAllProducts] = useState<Product[]>([]);

  useEffect(() => {
    fetch(`${API_BASE_URL}/products/${id}`)
      .then((res) => {
        if (!res.ok) throw new Error("Hardware component not found.");
        return res.json();
      })
      .then((data) => {
        setProduct(data);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });

    fetchProductReviews(Number(id))
      .then((data) => setReviews(data))
      .catch(() => setReviews([]));

    fetchProducts()
      .then((data) => setAllProducts(data))
      .catch(() => setAllProducts([]));
  }, [id]);

  const handleReviewSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setReviewMessage('');

    if (!token || !comment.trim()) return;

    const response = await fetch(`${API_BASE_URL}/products/${id}/reviews`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ rating, comment })
    });

    if (!response.ok) {
      setReviewMessage('Could not submit your review.');
      return;
    }

    const savedReview = await response.json();
    setReviews((currentReviews) => [savedReview, ...currentReviews]);
    setComment('');
    setRating(5);
    setReviewMessage('Review submitted.');
  };

  const averageRating = useMemo(() => {
    if (!reviews.length) return 0;
    return reviews.reduce((total, review) => total + review.rating, 0) / reviews.length;
  }, [reviews]);

  const recommendedProducts = useMemo(() => {
    if (!product) return [];

    const candidates = allProducts.filter((item) =>
      item.id !== product.id &&
      item.stockQuantity > 0 &&
      (item.category === product.category || item.subcategory === product.subcategory)
    );

    if (candidates.length >= 4) {
      return candidates.slice(0, 4);
    }

    return allProducts
      .filter((item) => item.id !== product.id && item.stockQuantity > 0)
      .slice(0, 4);
  }, [allProducts, product]);

  if (loading) return <div style={{ color: '#fff', padding: '40px' }}>Loading specifications...</div>;
  if (error || !product) return <div style={{ color: 'red', padding: '40px' }}>Error: {error || 'Product missing'}</div>;

  return (
    <div style={{ padding: '20px', color: '#fff' }}>
      <style>{`
        .reviews-section {
          margin-top: 30px;
          padding: 28px;
          border: 1px solid #333;
          border-radius: 8px;
          background: #1e1e1e;
        }
        .reviews-header {
          display: flex;
          justify-content: space-between;
          align-items: end;
          gap: 16px;
          padding-bottom: 20px;
          border-bottom: 1px solid #333;
        }
        .reviews-header h2 {
          margin: 0;
          color: #fff;
        }
        .reviews-header p {
          margin: 0;
          color: #9ca3af;
          font-size: 14px;
        }
        .review-layout {
          display: grid;
          grid-template-columns: minmax(240px, 0.8fr) minmax(0, 1.5fr);
          gap: 32px;
          margin-top: 24px;
        }
        .review-form {
          display: grid;
          align-content: start;
          gap: 14px;
          padding: 20px;
          border: 1px solid #333;
          border-radius: 6px;
          background: #171717;
        }
        .review-form h3 {
          margin: 0 0 4px;
          font-size: 17px;
        }
        .review-field {
          display: grid;
          gap: 7px;
          color: #d1d5db;
          font-size: 13px;
          font-weight: 600;
        }
        .review-field select,
        .review-field textarea {
          width: 100%;
          box-sizing: border-box;
          border: 1px solid #444;
          border-radius: 4px;
          background: #242424;
          color: #f3f4f6;
          padding: 10px 11px;
          font: inherit;
        }
        .review-field textarea {
          resize: vertical;
          min-height: 110px;
          line-height: 1.5;
        }
        .review-field select:focus,
        .review-field textarea:focus {
          outline: 2px solid #06b6d4;
          outline-offset: 1px;
          border-color: #06b6d4;
        }
        .review-submit {
          width: fit-content;
          border: 0;
          border-radius: 4px;
          background: #06b6d4;
          color: #fff;
          padding: 10px 16px;
          cursor: pointer;
          font-weight: 700;
        }
        .review-submit:hover {
          background: #0891b2;
        }
        .review-message {
          color: #6ee7a0;
          font-size: 13px;
        }
        .review-list {
          min-width: 0;
        }
        .review-list h3 {
          margin: 0 0 12px;
          font-size: 17px;
        }
        .review-empty,
        .review-login {
          margin: 0;
          color: #9ca3af;
        }
        .review-card {
          padding: 16px 0;
          border-top: 1px solid #333;
        }
        .review-card:first-of-type {
          border-top: 0;
          padding-top: 4px;
        }
        .review-stars {
          color: #f5b942;
          letter-spacing: 1px;
        }
        .review-comment {
          margin: 8px 0;
          color: #e5e7eb;
          line-height: 1.5;
          overflow-wrap: anywhere;
        }
        .review-author {
          color: #9ca3af;
          font-size: 12px;
        }
        @media (max-width: 700px) {
          .reviews-section {
            padding: 20px;
          }
          .reviews-header {
            display: block;
          }
          .reviews-header p {
            margin-top: 6px;
          }
          .review-layout {
            grid-template-columns: 1fr;
            gap: 24px;
          }
        }
      `}</style>
      <button 
        onClick={() => navigate('/')} 
        style={{ backgroundColor: '#333', color: '#fff', border: 'none', padding: '10px 20px', borderRadius: '4px', cursor: 'pointer', marginBottom: '30px', fontWeight: 'bold' }}
      >
        ← Back to Catalog
      </button>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 420px) minmax(0, 1fr)', gap: '28px', maxWidth: '1000px', backgroundColor: '#1e1e1e', padding: '24px', borderRadius: '8px', border: '1px solid #333' }}>
        <div>
          <img 
            src={product.imageUrl || 'https://via.placeholder.com/400'} 
            alt={product.name} 
            style={{ width: '100%', maxHeight: '300px', objectFit: 'cover', borderRadius: '8px' }} 
          />
        </div>
        
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          <h1 style={{ margin: '0 0 10px 0', color: '#06b6d4', fontSize: '30px' }}>{product.name}</h1>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px', flexWrap: 'wrap' }}>
            <span style={{ color: '#f5b942', letterSpacing: '1px' }}>
              {averageRating > 0 ? `${'★'.repeat(Math.round(averageRating))}${'☆'.repeat(5 - Math.round(averageRating))}` : '☆☆☆☆☆'}
            </span>
            <span style={{ color: '#9ca3af', fontSize: '14px' }}>
              {reviews.length > 0 ? `${averageRating.toFixed(1)} average • ${reviews.length} reviews` : 'No reviews yet'}
            </span>
          </div>
          <p style={{ color: '#4caf50', fontSize: '24px', fontWeight: 'bold', margin: '10px 0' }}>${product.price.toFixed(2)}</p>
          <hr style={{ border: '0', borderTop: '1px solid #333', margin: '20px 0' }} />
          <h3>Specifications & Details</h3>
          <p style={{ color: '#aaa', lineHeight: '1.6', fontSize: '16px' }}>{product.description}</p>
          <p style={{ color: product.stockQuantity > 0 ? '#4caf50' : '#d32f2f', fontWeight: 'bold' }}>
            {product.stockQuantity > 0 ? `${product.stockQuantity} in stock` : 'Out of stock'}
          </p>
          
          <button 
            onClick={() => {
              addToCart(product);
              setIsAdded(true);
              window.setTimeout(() => setIsAdded(false), 1200);
            }}
            style={{
              backgroundColor: isAdded ? '#1f7a45' : '#06b6d4',
              color: 'white',
              border: 'none',
              padding: '15px',
              borderRadius: '4px',
              cursor: 'pointer',
              fontWeight: 'bold',
              fontSize: '16px',
              marginTop: '20px',
              width: '180px',
              transition: 'all 0.2s ease'
            }}
          >
            {isAdded ? 'Added ✓' : 'Add to Basket'}
          </button>
        </div>
      </div>

      <section className="reviews-section">
        <div className="reviews-header">
          <h2>Ratings and Reviews</h2>
          <p>{reviews.length} {reviews.length === 1 ? 'review' : 'reviews'}</p>
        </div>

        <div className="review-layout">
          {isAuthenticated ? (
            <form className="review-form" onSubmit={handleReviewSubmit}>
              <h3>Share your experience</h3>
              <label className="review-field">
                Rating
                <select value={rating} onChange={(event) => setRating(Number(event.target.value))}>
                  <option value={5}>5 - Excellent</option>
                  <option value={4}>4 - Good</option>
                  <option value={3}>3 - Average</option>
                  <option value={2}>2 - Poor</option>
                  <option value={1}>1 - Terrible</option>
                </select>
              </label>
              <label className="review-field">
                Comment
                <textarea
                  value={comment}
                  onChange={(event) => setComment(event.target.value)}
                  placeholder="What did you think of this product?"
                  maxLength={1000}
                  required
                  rows={4}
                />
              </label>
              <button className="review-submit" type="submit">Submit Review</button>
              {reviewMessage && <span className="review-message">{reviewMessage}</span>}
            </form>
          ) : (
            <div className="review-form">
              <h3>Want to leave a review?</h3>
              <p className="review-login">Sign in to rate and comment on this product.</p>
            </div>
          )}

          <div className="review-list">
            <h3>Customer feedback</h3>
            {reviews.length === 0 ? <p className="review-empty">No reviews yet. Be the first to share your thoughts.</p> : reviews.map((review) => (
              <article className="review-card" key={review.id}>
                <strong className="review-stars" aria-label={`${review.rating} out of 5 stars`}>
                  {'★'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)}
                </strong>
                <p className="review-comment">{review.comment}</p>
                <small className="review-author">By {review.userName}</small>
              </article>
            ))}
          </div>
        </div>
      </section>

      {recommendedProducts.length > 0 && (
        <section style={{ marginTop: '32px', backgroundColor: '#1e1e1e', border: '1px solid #333', borderRadius: '8px', padding: '26px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', marginBottom: '20px', flexWrap: 'wrap' }}>
            <h2 style={{ margin: 0, color: '#fff' }}>Recommended for you</h2>
            <span style={{ color: '#9ca3af', fontSize: '14px' }}>Picked for this {product.category} setup</span>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px' }}>
            {recommendedProducts.map((item) => (
              <div key={item.id} style={{ backgroundColor: '#171717', border: '1px solid #2e303a', borderRadius: '8px', padding: '16px' }}>
                <Link to={`/product/${item.id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                  <img src={item.imageUrl || 'https://via.placeholder.com/150'} alt={item.name} style={{ width: '100%', height: '160px', objectFit: 'cover', borderRadius: '6px' }} />
                  <h3 style={{ margin: '12px 0 6px', color: '#fff' }}>{item.name}</h3>
                </Link>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px' }}>
                  <span style={{ color: '#4caf50', fontSize: '18px', fontWeight: 'bold' }}>${item.price.toFixed(2)}</span>
                  <span style={{ color: '#f5b942', fontSize: '12px' }}>
                    {item.stockQuantity > 0 ? 'In stock' : 'Sold out'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};