// 📁 src/components/OrderHistory.tsx
import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { API_BASE_URL } from '../config';

interface OrderItem {
  id: number;
  quantity: number;
  priceAtPurchase: number;
  product?: {
    name: string;
    imageUrl: string;
  };
}

interface Order {
  id: number;
  totalAmount: number;
  orderDate: string;
  status: string;
  orderItems: OrderItem[];
}

export const OrderHistory = () => {
  const { token } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const ordersPerPage = 3;

  useEffect(() => {
    if (!token) return;

    fetch(`${API_BASE_URL}/checkout/history`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    })
      .then(res => {
        if (!res.ok) {
          throw new Error(`Order history request failed with status ${res.status}`);
        }

        return res.json();
      })
      .then(data => {
        if (!Array.isArray(data)) {
          throw new Error('Order history response was not an array');
        }

        setOrders(data.map(order => ({
          ...order,
          orderItems: Array.isArray(order.orderItems) ? order.orderItems : []
        })));
        setLoading(false);
      })
      .catch(err => {
        console.error("Failed to load invoice history ledger:", err);
        setLoading(false);
      });
  }, [token]);

  if (loading) return <div style={{ color: '#9ca3af' }}>Loading invoice records...</div>;

  if (orders.length === 0) {
    return (
      <div style={{ padding: '20px', backgroundColor: '#1f2028', borderRadius: '8px', border: '1px solid #2e303a', color: '#9ca3af', textAlign: 'center' }}>
        No past purchase transactions found on this account.
      </div>
    );
  }

  const totalPages = Math.ceil(orders.length / ordersPerPage);
  const page = Math.min(currentPage, totalPages);
  const visibleOrders = orders.slice((page - 1) * ordersPerPage, page * ordersPerPage);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', marginTop: '20px' }}>
      <h3 style={{ margin: '0 0 10px 0', color: '#fff' }}>📋 Your Purchase Records</h3>
      
      {visibleOrders.map(order => (
        <div key={order.id} style={{ backgroundColor: '#1f2028', border: '1px solid #2e303a', borderRadius: '8px', overflow: 'hidden' }}>
          
          {/* INVOICE HEADER STRIP */}
          <div style={{ backgroundColor: '#16171d', padding: '15px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #2e303a' }}>
            <div>
              <span style={{ color: '#9ca3af', fontSize: '12px', display: 'block', textTransform: 'uppercase' }}>Order Placed</span>
              <span style={{ color: '#fff', fontSize: '14px', fontWeight: 'bold' }}>{new Date(order.orderDate).toLocaleDateString()}</span>
            </div>
            <div>
              <span style={{ color: '#9ca3af', fontSize: '12px', display: 'block', textTransform: 'uppercase', textAlign: 'right' }}>Invoice ID</span>
              <span style={{ color: '#06b6d4', fontSize: '14px', fontWeight: 'bold' }}>#NXG-{order.id}</span>
            </div>
            <div>
              <span style={{ color: '#9ca3af', fontSize: '12px', display: 'block', textTransform: 'uppercase', textAlign: 'right' }}>Status</span>
              <span style={{
                color: order.status === 'Delivered' ? '#4caf50' : order.status === 'Cancelled' ? '#ef4444' : order.status === 'Shipped' ? '#60a5fa' : order.status === 'Processing' ? '#fbbf24' : '#06b6d4',
                fontSize: '14px',
                fontWeight: 'bold',
                backgroundColor: 'rgba(255,255,255,0.04)',
                borderRadius: '999px',
                padding: '6px 10px',
                display: 'inline-block'
              }}>{order.status || 'Pending'}</span>
            </div>
            <div>
              <span style={{ color: '#9ca3af', fontSize: '12px', display: 'block', textTransform: 'uppercase', textAlign: 'right' }}>Total Amount Paid</span>
              <span style={{ color: '#4caf50', fontSize: '16px', fontWeight: 'bold' }}>${order.totalAmount.toFixed(2)}</span>
            </div>
          </div>

          {/* BOUGHT ITEMS SUB-LIST */}
          <div style={{ padding: '20px' }}>
            {order.orderItems.map(item => (
              <div key={item.id} style={{ display: 'flex', alignItems: 'center', gap: '15px', padding: '10px 0', borderBottom: '1px solid #16171d' }}>
                <img 
                  src={item.product?.imageUrl || 'https://via.placeholder.com/50'} 
                  alt={item.product?.name} 
                  style={{ width: '50px', height: '50px', objectFit: 'cover', borderRadius: '4px', backgroundColor: '#121212' }} 
                />
                <div style={{ flexGrow: 1 }}>
                  <h4 style={{ margin: '0 0 4px 0', color: '#fff', fontSize: '15px' }}>{item.product?.name || "Discontinued Component"}</h4>
                  <span style={{ color: '#9ca3af', fontSize: '13px' }}>
                    Quantity: {item.quantity} × <strong style={{ color: '#fff' }}>${item.priceAtPurchase.toFixed(2)}</strong>
                  </span>
                </div>
              </div>
            ))}
          </div>

        </div>
      ))}

      {totalPages > 1 && (
        <nav aria-label="Purchase history pages" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', flexWrap: 'wrap', paddingTop: '4px' }}>
          <button
            type="button"
            aria-label="Previous purchase history page"
            disabled={page === 1}
            onClick={() => setCurrentPage(page - 1)}
            style={{ backgroundColor: '#1f2028', color: page === 1 ? '#59616d' : '#f3f4f6', border: '1px solid #2e303a', borderRadius: '6px', padding: '8px 12px', cursor: page === 1 ? 'not-allowed' : 'pointer' }}
          >
            ←
          </button>

          {Array.from({ length: totalPages }, (_, index) => index + 1).map(pageNumber => (
            <button
              key={pageNumber}
              type="button"
              aria-label={`Go to purchase history page ${pageNumber}`}
              aria-current={pageNumber === page ? 'page' : undefined}
              onClick={() => setCurrentPage(pageNumber)}
              style={{ backgroundColor: pageNumber === page ? '#06b6d4' : '#1f2028', color: '#f3f4f6', border: `1px solid ${pageNumber === page ? '#0891b2' : '#2e303a'}`, borderRadius: '6px', minWidth: '34px', padding: '8px 10px', cursor: 'pointer', fontWeight: pageNumber === page ? 'bold' : 'normal' }}
            >
              {pageNumber}
            </button>
          ))}

          <button
            type="button"
            aria-label="Next purchase history page"
            disabled={page === totalPages}
            onClick={() => setCurrentPage(page + 1)}
            style={{ backgroundColor: '#1f2028', color: page === totalPages ? '#59616d' : '#f3f4f6', border: '1px solid #2e303a', borderRadius: '6px', padding: '8px 12px', cursor: page === totalPages ? 'not-allowed' : 'pointer' }}
          >
            →
          </button>
        </nav>
      )}
    </div>
  );
};