import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { CartIcon } from '../icons';

interface FloatingBasketProps {
  isBasketPulse: boolean;
}

const controlStyle: React.CSSProperties = {
  backgroundColor: '#1f2028',
  color: '#f3f4f6',
  border: '1px solid #2e303a',
  borderRadius: '6px',
  padding: '6px 12px',
  cursor: 'pointer'
};

export const FloatingBasket: React.FC<FloatingBasketProps> = ({ isBasketPulse }) => {
  const { cart, removeFromCart, getCartTotal } = useCart();
  const [isBasketOpen, setIsBasketOpen] = useState(false);

  const totalItems = cart.reduce((total, item) => total + item.quantity, 0);

  return (
    <>
      {/* Floating Quick Basket Toggle Pill Button */}
      <button
        type="button"
        onClick={() => setIsBasketOpen((isOpen) => !isOpen)}
        style={{
          position: 'fixed',
          right: '20px',
          bottom: '20px',
          zIndex: 1000,
          backgroundColor: isBasketPulse ? '#1f7a45' : '#1f2028',
          color: '#f3f4f6',
          border: isBasketPulse ? '1px solid #2ec27e' : '1px solid #2e303a',
          borderRadius: '999px',
          padding: '12px 18px',
          cursor: 'pointer',
          fontSize: '15px',
          fontWeight: '700',
          whiteSpace: 'nowrap',
          boxShadow: isBasketPulse
            ? '0 12px 35px rgba(31, 122, 69, 0.7)'
            : '0 12px 30px rgba(0,0,0,0.4)',
          animation: isBasketPulse ? 'basketShake 0.45s ease-in-out' : 'none',
          transition: 'all 0.2s ease',
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}
      >
        <CartIcon size={18} />
        <span>Basket ({totalItems})</span>
      </button>

      {/* Floating Quick Basket Drawer Overlay */}
      {isBasketOpen && (
        <aside
          style={{
            position: 'fixed',
            right: '20px',
            bottom: '90px',
            width: '340px',
            maxWidth: 'calc(100vw - 32px)',
            zIndex: 999,
            backgroundColor: '#18191d',
            border: '1px solid #2e303a',
            borderRadius: '16px',
            boxShadow: '0 24px 50px rgba(0,0,0,0.45)',
            padding: '20px',
            color: '#f3f4f6'
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={{ marginTop: 0 }}>Your Basket</h2>
            <button
              type="button"
              onClick={() => setIsBasketOpen(false)}
              style={controlStyle}
            >
              Hide
            </button>
          </div>

          {cart.length === 0 ? (
            <p style={{ color: '#aaa', marginTop: '20px' }}>Your cart is empty.</p>
          ) : (
            <div style={{ marginTop: '20px' }}>
              {cart.map((item) => (
                <div
                  key={item.product.id}
                  style={{
                    borderBottom: '1px solid #222',
                    paddingBottom: '15px',
                    marginBottom: '15px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                  }}
                >
                  <div>
                    <h4 style={{ margin: '0 0 5px 0' }}>{item.product.name}</h4>
                    <span style={{ color: '#aaa', fontSize: '14px' }}>
                      {item.quantity} x ${item.product.price.toFixed(2)}
                    </span>
                  </div>
                  <button
                    onClick={() => removeFromCart(item.product.id)}
                    style={{
                      backgroundColor: '#d32f2f',
                      color: 'white',
                      border: 'none',
                      padding: '4px 8px',
                      borderRadius: '4px',
                      cursor: 'pointer',
                      fontSize: '12px'
                    }}
                  >
                    Remove
                  </button>
                </div>
              ))}

              <div style={{ borderTop: '2px solid #333', paddingTop: '20px', marginTop: '20px' }}>
                <h3 style={{ display: 'flex', justifyContent: 'space-between', margin: 0 }}>
                  <span>Total:</span>
                  <span style={{ color: '#4caf50' }}>${getCartTotal().toFixed(2)}</span>
                </h3>

                <Link
                  to="/cart"
                  style={{ textDecoration: 'none', width: '100%', display: 'block' }}
                >
                  <button
                    style={{
                      width: '100%',
                      marginTop: '20px',
                      backgroundColor: '#4caf50',
                      color: 'white',
                      border: 'none',
                      padding: '12px',
                      borderRadius: '4px',
                      cursor: 'pointer',
                      fontWeight: 'bold',
                      fontSize: '16px'
                    }}
                  >
                    Proceed to Checkout
                  </button>
                </Link>
              </div>
            </div>
          )}
        </aside>
      )}
    </>
  );
};

export default FloatingBasket;

