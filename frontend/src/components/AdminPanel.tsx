// 📁 src/components/AdminPanel.tsx
import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { fetchProducts, type Product } from '../services/api';
import { API_BASE_URL } from '../config';
import { categoryNames, categoryOptions } from '../categoryOptions';
import {
  BarChartIcon,
  ChatIcon,
  CpuIcon,
  PackageIcon,
  PlusIcon,
  RefreshIcon,
  ShieldIcon,
  UserIcon
} from './icons';
import './AdminPanel.css';

type OrderStatus = 'Pending' | 'Processing' | 'Shipped' | 'Delivered' | 'Cancelled';

type OrderItemSummary = {
  id: number;
  productId: number;
  productName: string;
  quantity: number;
  priceAtPurchase: number;
  productImageUrl?: string;
};

type OrderSummary = {
  id: number;
  userId?: number;
  userName: string;
  userEmail?: string;
  totalAmount: number;
  status: OrderStatus;
  orderDate?: string;
  orderItems: OrderItemSummary[];
};

type AdminFeature = 'overview' | 'orders' | 'inventory' | 'add-product' | 'restock';

const getStatusBadgeStyle = (status: string) => {
  switch (status?.toLowerCase()) {
    case 'delivered':
      return { bg: 'rgba(34, 197, 94, 0.15)', text: '#4ade80', border: 'rgba(34, 197, 94, 0.4)' };
    case 'shipped':
      return { bg: 'rgba(6, 182, 212, 0.15)', text: '#38bdf8', border: 'rgba(6, 182, 212, 0.4)' };
    case 'processing':
      return { bg: 'rgba(59, 130, 246, 0.15)', text: '#60a5fa', border: 'rgba(59, 130, 246, 0.4)' };
    case 'cancelled':
      return { bg: 'rgba(239, 68, 68, 0.15)', text: '#f87171', border: 'rgba(239, 68, 68, 0.4)' };
    case 'pending':
    default:
      return { bg: 'rgba(234, 179, 8, 0.15)', text: '#facc15', border: 'rgba(234, 179, 8, 0.4)' };
  }
};

export const AdminPanel = () => {
  const { token, user } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  // Active feature tab from URL query params (defaults to 'overview')
  const validTabs: AdminFeature[] = ['overview', 'orders', 'inventory', 'add-product', 'restock'];
  const tabParam = searchParams.get('tab') as AdminFeature;
  const activeFeature: AdminFeature = validTabs.includes(tabParam) ? tabParam : 'overview';

  const setActiveFeature = (tab: AdminFeature) => {
    setSearchParams({ tab });
  };

  const [products, setProducts] = useState<Product[]>([]);
  const [adminOrders, setAdminOrders] = useState<OrderSummary[]>([]);
  const [inventorySearch, setInventorySearch] = useState('');
  const [inventoryCategoryFilter, setInventoryCategoryFilter] = useState('All');

  // Form states for Add Product
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [stockQuantity, setStockQuantity] = useState('');
  const [category, setCategory] = useState('Devices');
  const [subcategory, setSubcategory] = useState(categoryOptions.Devices[0]);
  const [addProductMessage, setAddProductMessage] = useState({ text: '', isError: false });

  // Form states for Restock
  const [selectedProductId, setSelectedProductId] = useState<number | ''>('');
  const [restockQuantity, setRestockQuantity] = useState<number>(0);
  const [restockMessage, setRestockMessage] = useState({ text: '', isError: false });

  // Form states for Editing Product
  const [editingProductId, setEditingProductId] = useState<number | null>(null);
  const [editForm, setEditForm] = useState({
    name: '',
    description: '',
    price: '',
    imageUrl: '',
    stockQuantity: '',
    category: 'Devices',
    subcategory: categoryOptions.Devices[0]
  });

  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [globalMessage, setGlobalMessage] = useState({ text: '', isError: false });

  const loadAdminInventory = () => {
    fetchProducts()
      .then((data) => setProducts(data))
      .catch((err) => console.error('Error updating admin inventory matrix:', err));
  };

  const loadAdminOrders = async () => {
    if (!token) return;

    try {
      const response = await fetch(`${API_BASE_URL}/admin/orders`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (!response.ok) throw new Error('Failed to load order ledger');
      const data = await response.json();
      setAdminOrders(data || []);
    } catch (err) {
      console.error('Failed to load order ledger:', err);
    }
  };

  useEffect(() => {
    loadAdminInventory();
    loadAdminOrders();
  }, [token]);

  // Analytics Metrics
  const totalRevenue = useMemo(() => {
    return adminOrders
      .filter((o) => o.status !== 'Cancelled')
      .reduce((sum, o) => sum + Number(o.totalAmount || 0), 0);
  }, [adminOrders]);

  const undeliveredCount = useMemo(() => {
    return adminOrders.filter((o) => o.status !== 'Delivered' && o.status !== 'Cancelled').length;
  }, [adminOrders]);

  const lowStockCount = useMemo(() => {
    return products.filter((p) => (p.stockQuantity ?? 0) <= 5).length;
  }, [products]);

  // ================= PAGINATION & CUSTOMER LEDGER STATES =================
  const selectedUserIdParam = searchParams.get('userId');
  const [customerSearch, setCustomerSearch] = useState('');
  const [customerFilter, setCustomerFilter] = useState<'All' | 'Undelivered' | 'Fulfilled'>('All');
  const [customerPage, setCustomerPage] = useState(1);
  const CUSTOMER_PAGE_SIZE = 6;

  const [userOrdersPage, setUserOrdersPage] = useState(1);
  const [userOrderStatusFilter, setUserOrderStatusFilter] = useState('All');
  const USER_ORDERS_PAGE_SIZE = 5;

  const [inventoryPage, setInventoryPage] = useState(1);
  const INVENTORY_PAGE_SIZE = 8;
  const [stockDrafts, setStockDrafts] = useState<Record<number, number>>({});
  const [savingStockId, setSavingStockId] = useState<number | null>(null);
  const [stockSavedId, setStockSavedId] = useState<number | null>(null);

  // Reset pagination on filter adjustments
  useEffect(() => {
    setInventoryPage(1);
  }, [inventorySearch, inventoryCategoryFilter]);

  useEffect(() => {
    setCustomerPage(1);
  }, [customerSearch, customerFilter]);

  useEffect(() => {
    setUserOrdersPage(1);
  }, [selectedUserIdParam, userOrderStatusFilter]);

  // Direct Inline Stock Update Handler
  const handleDirectStockUpdate = async (productId: number, newStock: number) => {
    if (newStock < 0) return;
    setSavingStockId(productId);

    try {
      const response = await fetch(`${API_BASE_URL}/admin/products/${productId}/stock`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ stockQuantity: newStock })
      });

      if (!response.ok) {
        // Fallback to PUT /api/admin/{id}
        const targetProd = products.find((p) => p.id === productId);
        if (targetProd) {
          await fetch(`${API_BASE_URL}/admin/${productId}`, {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${token}`
            },
            body: JSON.stringify({ ...targetProd, stockQuantity: newStock })
          });
        }
      }

      setProducts((prev) =>
        prev.map((p) => (p.id === productId ? { ...p, stockQuantity: newStock } : p))
      );

      setStockDrafts((prev) => {
        const next = { ...prev };
        delete next[productId];
        return next;
      });

      setStockSavedId(productId);
      setTimeout(() => setStockSavedId((curr) => (curr === productId ? null : curr)), 2000);
    } catch (err: any) {
      setGlobalMessage({ text: err.message || 'Failed to update stock quantity.', isError: true });
    } finally {
      setSavingStockId(null);
    }
  };



  // Filtered products
  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const matchesCategory =
        inventoryCategoryFilter === 'All' || p.category === inventoryCategoryFilter;
      const q = inventorySearch.trim().toLowerCase();
      const matchesQuery =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.id.toString().includes(q) ||
        p.subcategory?.toLowerCase().includes(q);
      return matchesCategory && matchesQuery;
    });
  }, [products, inventoryCategoryFilter, inventorySearch]);

  // "sort the items by the least available in the inventory"
  const sortedProducts = useMemo(() => {
    return [...filteredProducts].sort((a, b) => {
      const stockA = a.stockQuantity ?? 0;
      const stockB = b.stockQuantity ?? 0;
      if (stockA !== stockB) {
        return stockA - stockB; // Least available first!
      }
      return a.name.localeCompare(b.name);
    });
  }, [filteredProducts]);

  const totalInventoryPages = Math.max(1, Math.ceil(sortedProducts.length / INVENTORY_PAGE_SIZE));
  const paginatedProducts = useMemo(() => {
    const start = (inventoryPage - 1) * INVENTORY_PAGE_SIZE;
    return sortedProducts.slice(start, start + INVENTORY_PAGE_SIZE);
  }, [sortedProducts, inventoryPage, INVENTORY_PAGE_SIZE]);

  // Group orders by User for Customer Status Control
  const customerGroups = useMemo(() => {
    const map = new Map<string, {
      userId: number;
      userName: string;
      userEmail: string;
      key: string;
      totalOrders: number;
      undeliveredCount: number;
      deliveredCount: number;
      totalSpent: number;
      latestOrderDate: string;
      orders: OrderSummary[];
    }>();

    adminOrders.forEach((order) => {
      const key = order.userId ? String(order.userId) : `user_${order.userName || 'unknown'}`;
      if (!map.has(key)) {
        map.set(key, {
          userId: order.userId || 0,
          userName: order.userName || 'Customer',
          userEmail: order.userEmail || '',
          key,
          totalOrders: 0,
          undeliveredCount: 0,
          deliveredCount: 0,
          totalSpent: 0,
          latestOrderDate: order.orderDate || '',
          orders: []
        });
      }

      const group = map.get(key)!;
      group.totalOrders += 1;
      group.totalSpent += Number(order.totalAmount || 0);

      const statusLower = order.status?.toLowerCase();
      const isDelivered = statusLower === 'delivered';
      const isCancelled = statusLower === 'cancelled';

      if (!isDelivered && !isCancelled) {
        group.undeliveredCount += 1;
      } else if (isDelivered) {
        group.deliveredCount += 1;
      }

      if (order.orderDate && (!group.latestOrderDate || new Date(order.orderDate) > new Date(group.latestOrderDate))) {
        group.latestOrderDate = order.orderDate;
      }

      group.orders.push(order);
    });

    // Sort customers: highest undelivered count first, then by total spend
    return Array.from(map.values()).sort((a, b) => {
      if (b.undeliveredCount !== a.undeliveredCount) {
        return b.undeliveredCount - a.undeliveredCount;
      }
      return b.totalSpent - a.totalSpent;
    });
  }, [adminOrders]);

  const filteredCustomers = useMemo(() => {
    return customerGroups.filter((c) => {
      if (customerFilter === 'Undelivered' && c.undeliveredCount === 0) return false;
      if (customerFilter === 'Fulfilled' && c.undeliveredCount > 0) return false;

      const q = customerSearch.trim().toLowerCase();
      if (!q) return true;
      return (
        c.userName.toLowerCase().includes(q) ||
        c.userEmail.toLowerCase().includes(q) ||
        String(c.userId).includes(q)
      );
    });
  }, [customerGroups, customerFilter, customerSearch]);

  const totalCustomerPages = Math.max(1, Math.ceil(filteredCustomers.length / CUSTOMER_PAGE_SIZE));
  const paginatedCustomers = useMemo(() => {
    const start = (customerPage - 1) * CUSTOMER_PAGE_SIZE;
    return filteredCustomers.slice(start, start + CUSTOMER_PAGE_SIZE);
  }, [filteredCustomers, customerPage, CUSTOMER_PAGE_SIZE]);

  // Active customer for drilldown
  const activeCustomer = useMemo(() => {
    if (!selectedUserIdParam) return null;
    return customerGroups.find((c) => c.key === selectedUserIdParam || String(c.userId) === selectedUserIdParam) || null;
  }, [customerGroups, selectedUserIdParam]);

  // Active customer sorted orders:
  // "in the order list, sort them by the not delivered yet and the highest cost"
  const sortedCustomerOrders = useMemo(() => {
    if (!activeCustomer) return [];
    const isUndelivered = (s: string) => {
      const lower = s?.toLowerCase();
      return lower !== 'delivered' && lower !== 'cancelled';
    };

    const filtered = activeCustomer.orders.filter((o) => {
      if (userOrderStatusFilter === 'All') return true;
      return o.status?.toLowerCase() === userOrderStatusFilter.toLowerCase();
    });

    return [...filtered].sort((a, b) => {
      const aUnd = isUndelivered(a.status) ? 1 : 0;
      const bUnd = isUndelivered(b.status) ? 1 : 0;
      if (aUnd !== bUnd) {
        return bUnd - aUnd; // Undelivered (1) first
      }
      // Highest cost first
      return Number(b.totalAmount || 0) - Number(a.totalAmount || 0);
    });
  }, [activeCustomer, userOrderStatusFilter]);

  const totalCustomerOrderPages = Math.max(1, Math.ceil(sortedCustomerOrders.length / USER_ORDERS_PAGE_SIZE));
  const paginatedCustomerOrders = useMemo(() => {
    const start = (userOrdersPage - 1) * USER_ORDERS_PAGE_SIZE;
    return sortedCustomerOrders.slice(start, start + USER_ORDERS_PAGE_SIZE);
  }, [sortedCustomerOrders, userOrdersPage, USER_ORDERS_PAGE_SIZE]);

  // Reusable Pagination Renderer
  const renderPagination = (
    currentPage: number,
    totalPages: number,
    onPageChange: (p: number) => void,
    totalItems: number,
    pageSize: number,
    itemName: string = 'records'
  ) => {
    if (totalPages <= 1) return null;

    const startIdx = (currentPage - 1) * pageSize + 1;
    const endIdx = Math.min(currentPage * pageSize, totalItems);

    const pages: (number | string)[] = [];
    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      pages.push(1);
      if (currentPage > 3) pages.push('...');
      const start = Math.max(2, currentPage - 1);
      const end = Math.min(totalPages - 1, currentPage + 1);
      for (let i = start; i <= end; i++) {
        if (!pages.includes(i)) pages.push(i);
      }
      if (currentPage < totalPages - 2) pages.push('...');
      if (!pages.includes(totalPages)) pages.push(totalPages);
    }

    return (
      <div className="admin-pagination">
        <div className="admin-pagination-info">
          Showing <strong style={{ color: '#fff' }}>{startIdx}</strong> to{' '}
          <strong style={{ color: '#fff' }}>{endIdx}</strong> of{' '}
          <strong style={{ color: '#38bdf8' }}>{totalItems}</strong> {itemName}
        </div>

        <div className="admin-pagination-pages">
          <button
            type="button"
            disabled={currentPage <= 1}
            onClick={() => onPageChange(currentPage - 1)}
            className="admin-pagination-btn"
            title="Previous page"
          >
            &larr; Prev
          </button>

          {pages.map((p, idx) => {
            if (typeof p === 'string') {
              return (
                <span key={`ellipsis-${idx}`} style={{ color: '#64748b', padding: '0 4px' }}>
                  …
                </span>
              );
            }
            return (
              <button
                key={p}
                type="button"
                onClick={() => onPageChange(p)}
                className={`admin-pagination-btn ${p === currentPage ? 'active' : ''}`}
              >
                {p}
              </button>
            );
          })}

          <button
            type="button"
            disabled={currentPage >= totalPages}
            onClick={() => onPageChange(currentPage + 1)}
            className="admin-pagination-btn"
            title="Next page"
          >
            Next &rarr;
          </button>
        </div>
      </div>
    );
  };

  const handleAddProductSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAddProductMessage({ text: '', isError: false });
    if (!name || !price) return;

    try {
      const response = await fetch(`${API_BASE_URL}/admin`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          name,
          description,
          price: parseFloat(price),
          imageUrl: imageUrl || undefined,
          stockQuantity: parseInt(stockQuantity) || 0,
          category: category || 'Devices',
          subcategory: subcategory || null
        })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Failed to list new component.');

      setAddProductMessage({ text: '🚀 Component listed live in catalog!', isError: false });
      setName('');
      setDescription('');
      setPrice('');
      setImageUrl('');
      setStockQuantity('');
      setCategory('Devices');
      setSubcategory(categoryOptions.Devices[0]);
      loadAdminInventory();
    } catch (err: any) {
      setAddProductMessage({ text: err.message, isError: true });
    }
  };

  const handleEditClick = (product: Product) => {
    setEditingProductId(product.id);
    setEditForm({
      name: product.name,
      description: product.description,
      price: String(product.price),
      imageUrl: product.imageUrl || '',
      stockQuantity: String(product.stockQuantity ?? 0),
      category: product.category || 'Devices',
      subcategory: product.subcategory || ''
    });
  };

  const handleUpdateProduct = async () => {
    if (!editingProductId) return;

    try {
      const response = await fetch(`${API_BASE_URL}/admin/${editingProductId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          id: editingProductId,
          name: editForm.name,
          description: editForm.description,
          price: parseFloat(editForm.price),
          imageUrl: editForm.imageUrl || '',
          stockQuantity: parseInt(editForm.stockQuantity) || 0,
          category: editForm.category || 'Devices',
          subcategory: editForm.subcategory || null
        })
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Failed to update product.');

      setGlobalMessage({ text: `✅ ${data.message}`, isError: false });
      setEditingProductId(null);
      loadAdminInventory();
    } catch (err: any) {
      setGlobalMessage({ text: err.message, isError: true });
    }
  };

  const handleRestockSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setRestockMessage({ text: '', isError: false });
    if (!selectedProductId || restockQuantity <= 0) return;

    try {
      const response = await fetch(`${API_BASE_URL}/admin/restock`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          productId: Number(selectedProductId),
          quantityToAdd: restockQuantity
        })
      });
      const rawText = await response.text();
      if (!response.ok) throw new Error('Failed stock adjustment.');
      const data = rawText ? JSON.parse(rawText) : null;

      setRestockMessage({ text: `✅ ${data?.message || 'Stock units replenished successfully.'}`, isError: false });
      setRestockQuantity(0);
      loadAdminInventory();
    } catch (err: any) {
      setRestockMessage({ text: err.message, isError: true });
    }
  };

  const handleDeleteExecute = async (id: number) => {
    setGlobalMessage({ text: '', isError: false });

    if (!id) {
      setGlobalMessage({ text: 'Error: Invalid product selection.', isError: true });
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/admin/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });

      const data = await response.json();

      if (!response.ok) throw new Error(data.message || 'Deletion request rejected.');

      setGlobalMessage({ text: `🗑️ ${data.message}`, isError: false });
      setDeletingId(null);
      loadAdminInventory();
    } catch (err: any) {
      setGlobalMessage({ text: err.message, isError: true });
    }
  };

  const handleOrderStatusUpdate = async (orderId: number, nextStatus: string) => {
    if (!token) return;

    try {
      const response = await fetch(`${API_BASE_URL}/admin/orders/${orderId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ status: nextStatus })
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Order status update failed.');

      setAdminOrders((current) =>
        current.map((order) =>
          order.id === orderId ? { ...order, status: nextStatus as OrderStatus } : order
        )
      );
      setGlobalMessage({ text: `✅ ${data.message}`, isError: false });
    } catch (err: any) {
      setGlobalMessage({ text: err.message, isError: true });
    }
  };

  return (
    <div className="admin-console-wrapper">
      {/* Top Banner Header */}
      <div className="admin-header-bar">
        <div>
          <h2 className="admin-header-title">
            <ShieldIcon size={24} color="#06b6d4" />
            <span>NextGen Hardware Admin Console</span>
            <span className="admin-header-badge">Executive</span>
          </h2>
          <p style={{ color: '#94a3b8', margin: '4px 0 0', fontSize: '13.5px' }}>
            Comprehensive hardware catalog, fulfillment pipeline, and inventory management.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <button
            type="button"
            onClick={() => {
              loadAdminInventory();
              loadAdminOrders();
            }}
            className="nav-pill-btn"
            style={{ height: '36px', fontSize: '12.5px' }}
            title="Reload data"
          >
            <RefreshIcon size={14} />
            <span>Sync Ledger</span>
          </button>

          <Link
            to="/chat"
            className="nav-pill-btn"
            style={{ height: '36px', fontSize: '12.5px', color: '#38bdf8' }}
            title="Go to customer support chat"
          >
            <ChatIcon size={14} />
            <span>Live Chat</span>
          </Link>
        </div>
      </div>

      {globalMessage.text && (
        <div
          style={{
            padding: '12px 16px',
            borderRadius: '8px',
            fontSize: '13.5px',
            backgroundColor: globalMessage.isError ? 'rgba(239, 68, 68, 0.12)' : 'rgba(34, 197, 94, 0.12)',
            border: globalMessage.isError ? '1px solid #ef4444' : '1px solid #22c55e',
            color: globalMessage.isError ? '#f87171' : '#4ade80',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}
        >
          <span>{globalMessage.text}</span>
          <button
            onClick={() => setGlobalMessage({ text: '', isError: false })}
            style={{ background: 'none', border: 'none', color: 'inherit', cursor: 'pointer', fontSize: '14px' }}
          >
            ✕
          </button>
        </div>
      )}

      {/* Main Two-Column Admin Layout */}
      <div className="admin-layout-grid">
        {/* ================= LEFT SIDEBAR NAVIGATION ================= */}
        <aside className="admin-sidebar">
          <div className="sidebar-heading">Admin Capabilities</div>

          {/* 1. Overview */}
          <button
            type="button"
            className={`admin-nav-button ${activeFeature === 'overview' ? 'active' : ''}`}
            onClick={() => setActiveFeature('overview')}
          >
            <div className="admin-nav-left">
              <BarChartIcon size={16} />
              <span>Overview & Stats</span>
            </div>
          </button>

          {/* 2. Order Management */}
          <button
            type="button"
            className={`admin-nav-button ${activeFeature === 'orders' ? 'active' : ''}`}
            onClick={() => setActiveFeature('orders')}
          >
            <div className="admin-nav-left">
              <PackageIcon size={16} />
              <span>Orders Control</span>
            </div>
            {undeliveredCount > 0 ? (
              <span className="admin-nav-badge alert" title={`${undeliveredCount} active orders awaiting delivery`}>
                {undeliveredCount}
              </span>
            ) : (
              <span className="admin-nav-badge">{adminOrders.length}</span>
            )}
          </button>

          {/* 3. Warehouse Ledger */}
          <button
            type="button"
            className={`admin-nav-button ${activeFeature === 'inventory' ? 'active' : ''}`}
            onClick={() => setActiveFeature('inventory')}
          >
            <div className="admin-nav-left">
              <CpuIcon size={16} />
              <span>Warehouse Ledger</span>
            </div>
            <span className="admin-nav-badge">{products.length}</span>
          </button>

          {/* 4. Publish Product */}
          <button
            type="button"
            className={`admin-nav-button ${activeFeature === 'add-product' ? 'active' : ''}`}
            onClick={() => setActiveFeature('add-product')}
          >
            <div className="admin-nav-left">
              <PlusIcon size={16} />
              <span>Publish Component</span>
            </div>
          </button>

          {/* 5. Restock Hardware */}
          <button
            type="button"
            className={`admin-nav-button ${activeFeature === 'restock' ? 'active' : ''}`}
            onClick={() => setActiveFeature('restock')}
          >
            <div className="admin-nav-left">
              <RefreshIcon size={15} />
              <span>Replenish Stock</span>
            </div>
            {lowStockCount > 0 && (
              <span className="admin-nav-badge alert" title={`${lowStockCount} components critically low on stock`}>
                {lowStockCount} low
              </span>
            )}
          </button>

          <div className="sidebar-heading" style={{ marginTop: '10px' }}>Communications</div>

          {/* 6. Customer Support Chats */}
          <button
            type="button"
            className="admin-nav-button"
            onClick={() => navigate('/chat')}
            title="Open Customer Support Chatroom"
          >
            <div className="admin-nav-left">
              <ChatIcon size={16} color="#38bdf8" />
              <span style={{ color: '#38bdf8' }}>Support Chats</span>
            </div>
            <span style={{ fontSize: '11px', color: '#64748b' }}>&rarr;</span>
          </button>

          {/* Sidebar Status Pill */}
          <div className="sidebar-footer-card">
            <div className="admin-status-pill">
              <span style={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: '#4ade80' }} />
              <span>Admin: {user?.fullName || 'Verified'}</span>
            </div>
            <Link
              to="/"
              style={{
                fontSize: '12px',
                color: '#94a3b8',
                textDecoration: 'none',
                textAlign: 'center',
                padding: '6px',
                borderRadius: '6px',
                backgroundColor: 'rgba(255, 255, 255, 0.03)'
              }}
            >
              &larr; Return to Storefront
            </Link>
          </div>
        </aside>

        {/* ================= RIGHT FEATURE VIEW ================= */}
        <main className="admin-feature-content">
          {/* FEATURE 1: OVERVIEW & ANALYTICS */}
          {activeFeature === 'overview' && (
            <>
              <div className="feature-view-header">
                <div>
                  <h3 className="feature-view-title">
                    <BarChartIcon size={20} color="#38bdf8" />
                    <span>Executive Metrics & Overview</span>
                  </h3>
                  <p className="feature-view-subtitle">Real-time overview of orders, revenue, and active hardware inventory.</p>
                </div>
              </div>

              {/* KPI Cards */}
              <div className="admin-kpi-grid">
                <div className="kpi-card">
                  <div className="kpi-label">
                    <span>Gross Revenue</span>
                    <span style={{ color: '#4ade80' }}>●</span>
                  </div>
                  <div className="kpi-value green">${totalRevenue.toFixed(2)}</div>
                  <small style={{ color: '#94a3b8', fontSize: '11px' }}>Excludes cancelled purchases</small>
                </div>

                <div className="kpi-card">
                  <div className="kpi-label">
                    <span>Total Orders</span>
                    <span style={{ color: '#38bdf8' }}>●</span>
                  </div>
                  <div className="kpi-value cyan">{adminOrders.length}</div>
                  <small style={{ color: '#94a3b8', fontSize: '11px' }}>Lifetime placed customer orders</small>
                </div>

                <div className="kpi-card">
                  <div className="kpi-label">
                    <span>Undelivered Orders</span>
                    <span style={{ color: '#facc15' }}>●</span>
                  </div>
                  <div className="kpi-value amber">{undeliveredCount}</div>
                  <small style={{ color: '#94a3b8', fontSize: '11px' }}>Pending, processing, or in transit</small>
                </div>

                <div className="kpi-card">
                  <div className="kpi-label">
                    <span>Catalog Components</span>
                    <span style={{ color: '#38bdf8' }}>●</span>
                  </div>
                  <div className="kpi-value">{products.length}</div>
                  <small style={{ color: '#94a3b8', fontSize: '11px' }}>
                    {lowStockCount > 0 ? (
                      <span style={{ color: '#facc15' }}>{lowStockCount} items low on stock</span>
                    ) : (
                      'All items healthy'
                    )}
                  </small>
                </div>
              </div>

              {/* Quick Launch Cards */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '16px' }}>
                <div
                  className="admin-card"
                  onClick={() => setActiveFeature('orders')}
                  style={{ cursor: 'pointer', transition: 'all 0.2s ease' }}
                  onMouseEnter={(e) => (e.currentTarget.style.borderColor = '#06b6d4')}
                  onMouseLeave={(e) => (e.currentTarget.style.borderColor = '#2e303a')}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
                    <PackageIcon size={20} color="#38bdf8" />
                    <strong style={{ color: '#fff', fontSize: '15px' }}>Orders Control Center &rarr;</strong>
                  </div>
                  <p style={{ color: '#94a3b8', fontSize: '12.5px', margin: 0 }}>
                    Manage customer orders, inspect receipts, and update delivery statuses.
                  </p>
                </div>

                <div
                  className="admin-card"
                  onClick={() => setActiveFeature('add-product')}
                  style={{ cursor: 'pointer', transition: 'all 0.2s ease' }}
                  onMouseEnter={(e) => (e.currentTarget.style.borderColor = '#06b6d4')}
                  onMouseLeave={(e) => (e.currentTarget.style.borderColor = '#2e303a')}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
                    <PlusIcon size={20} color="#38bdf8" />
                    <strong style={{ color: '#fff', fontSize: '15px' }}>Publish Hardware &rarr;</strong>
                  </div>
                  <p style={{ color: '#94a3b8', fontSize: '12.5px', margin: 0 }}>
                    Add new GPUs, CPUs, Motherboards, or Accessories to the store catalog.
                  </p>
                </div>

                <div
                  className="admin-card"
                  onClick={() => setActiveFeature('restock')}
                  style={{ cursor: 'pointer', transition: 'all 0.2s ease' }}
                  onMouseEnter={(e) => (e.currentTarget.style.borderColor = '#06b6d4')}
                  onMouseLeave={(e) => (e.currentTarget.style.borderColor = '#2e303a')}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
                    <RefreshIcon size={20} color="#38bdf8" />
                    <strong style={{ color: '#fff', fontSize: '15px' }}>Replenish Inventory &rarr;</strong>
                  </div>
                  <p style={{ color: '#94a3b8', fontSize: '12.5px', margin: 0 }}>
                    Quickly add stock units to low-quantity components in 1 click.
                  </p>
                </div>
              </div>

              {/* Recent Orders Preview */}
              <div className="admin-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                  <h3 style={{ margin: 0, color: '#fff', fontSize: '16px' }}>Recent Order Activity</h3>
                  <button
                    type="button"
                    onClick={() => setActiveFeature('orders')}
                    style={{ background: 'none', border: 'none', color: '#38bdf8', fontSize: '12.5px', fontWeight: 600, cursor: 'pointer' }}
                  >
                    View All Orders &rarr;
                  </button>
                </div>

                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13.5px' }}>
                    <thead>
                      <tr style={{ borderBottom: '2px solid #2e303a', color: '#94a3b8' }}>
                        <th style={{ padding: '10px 8px' }}>Order ID</th>
                        <th style={{ padding: '10px 8px' }}>Customer</th>
                        <th style={{ padding: '10px 8px' }}>Total Amount</th>
                        <th style={{ padding: '10px 8px' }}>Items</th>
                        <th style={{ padding: '10px 8px' }}>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {adminOrders.slice(0, 5).map((order) => {
                        const badge = getStatusBadgeStyle(order.status || 'Pending');
                        return (
                          <tr key={order.id} style={{ borderBottom: '1px solid #2e303a', color: '#f3f4f6' }}>
                            <td style={{ padding: '10px 8px', color: '#94a3b8', fontFamily: 'monospace' }}>#NXG-{order.id}</td>
                            <td style={{ padding: '10px 8px', fontWeight: 600 }}>{order.userName || 'Customer'}</td>
                            <td style={{ padding: '10px 8px', color: '#38bdf8', fontWeight: 700 }}>
                              ${Number(order.totalAmount || 0).toFixed(2)}
                            </td>
                            <td style={{ padding: '10px 8px' }}>{order.orderItems?.length || 0} item(s)</td>
                            <td style={{ padding: '10px 8px' }}>
                              <span
                                style={{
                                  backgroundColor: badge.bg,
                                  color: badge.text,
                                  border: `1px solid ${badge.border}`,
                                  borderRadius: '4px',
                                  padding: '2px 8px',
                                  fontSize: '11px',
                                  fontWeight: 700
                                }}
                              >
                                {order.status}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}

          {/* FEATURE 2: ORDERS MANAGEMENT */}
          {activeFeature === 'orders' && (
            <>
              {activeCustomer ? (
                /* ================= SUB-PAGE: CORRESPONDING CUSTOMER ORDER HISTORY ================= */
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  <div className="customer-drilldown-header">
                    <button
                      type="button"
                      onClick={() => setSearchParams({ tab: 'orders' })}
                      className="back-to-customers-btn"
                    >
                      &larr; Back to Customers Directory
                    </button>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <div
                          style={{
                            width: '44px',
                            height: '44px',
                            borderRadius: '10px',
                            backgroundColor: 'rgba(6, 182, 212, 0.2)',
                            border: '1px solid #06b6d4',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: '#38bdf8'
                          }}
                        >
                          <UserIcon size={24} />
                        </div>
                        <div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <h3 style={{ margin: 0, color: '#fff', fontSize: '20px', fontWeight: 800 }}>
                              {activeCustomer.userName}
                            </h3>
                            <span className="admin-header-badge">
                              {activeCustomer.userId ? `ID #${activeCustomer.userId}` : 'Guest Profile'}
                            </span>
                          </div>
                          <p style={{ margin: '3px 0 0', color: '#94a3b8', fontSize: '13px' }}>
                            {activeCustomer.userEmail || 'No verified email on file'}
                          </p>
                        </div>
                      </div>

                      <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                        <div
                          style={{
                            backgroundColor: '#12141a',
                            border: '1px solid #232630',
                            borderRadius: '8px',
                            padding: '8px 14px',
                            textAlign: 'center'
                          }}
                        >
                          <span style={{ fontSize: '11px', color: '#64748b', textTransform: 'uppercase', display: 'block', fontWeight: 700 }}>
                            Total Orders
                          </span>
                          <strong style={{ fontSize: '16px', color: '#fff' }}>{activeCustomer.totalOrders}</strong>
                        </div>

                        <div
                          style={{
                            backgroundColor: '#12141a',
                            border: '1px solid #232630',
                            borderRadius: '8px',
                            padding: '8px 14px',
                            textAlign: 'center'
                          }}
                        >
                          <span style={{ fontSize: '11px', color: '#64748b', textTransform: 'uppercase', display: 'block', fontWeight: 700 }}>
                            Undelivered Queue
                          </span>
                          <strong style={{ fontSize: '16px', color: activeCustomer.undeliveredCount > 0 ? '#facc15' : '#4ade80' }}>
                            {activeCustomer.undeliveredCount}
                          </strong>
                        </div>

                        <div
                          style={{
                            backgroundColor: '#12141a',
                            border: '1px solid #232630',
                            borderRadius: '8px',
                            padding: '8px 14px',
                            textAlign: 'center'
                          }}
                        >
                          <span style={{ fontSize: '11px', color: '#64748b', textTransform: 'uppercase', display: 'block', fontWeight: 700 }}>
                            Lifetime Spend
                          </span>
                          <strong style={{ fontSize: '16px', color: '#38bdf8' }}>
                            ${activeCustomer.totalSpent.toFixed(2)}
                          </strong>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Filter Tabs for Customer Orders */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
                    <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                      {['All', 'Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'].map((status) => (
                        <button
                          key={status}
                          type="button"
                          onClick={() => setUserOrderStatusFilter(status)}
                          style={{
                            padding: '6px 12px',
                            borderRadius: '6px',
                            border: userOrderStatusFilter === status ? '1px solid #06b6d4' : '1px solid #2e303a',
                            backgroundColor: userOrderStatusFilter === status ? 'rgba(6, 182, 212, 0.2)' : '#171922',
                            color: userOrderStatusFilter === status ? '#38bdf8' : '#94a3b8',
                            fontSize: '12px',
                            fontWeight: 600,
                            cursor: 'pointer'
                          }}
                        >
                          {status}
                        </button>
                      ))}
                    </div>

                    <div style={{ color: '#94a3b8', fontSize: '12.5px', fontStyle: 'italic' }}>
                      Sorted by: <span style={{ color: '#38bdf8', fontWeight: 600 }}>Undelivered First &rarr; Highest Cost</span>
                    </div>
                  </div>

                  {/* Customer Orders Cards List */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    {paginatedCustomerOrders.map((order) => {
                      const isUndelivered = order.status !== 'Delivered' && order.status !== 'Cancelled';
                      const badge = getStatusBadgeStyle(order.status || 'Pending');

                      return (
                        <div
                          key={order.id}
                          className={`customer-order-card ${
                            isUndelivered ? 'is-undelivered' : order.status === 'Delivered' ? 'is-delivered' : 'is-cancelled'
                          }`}
                        >
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                              <span style={{ fontFamily: 'monospace', fontWeight: 700, fontSize: '15px', color: '#f8fafc' }}>
                                #NXG-{order.id}
                              </span>
                              <span
                                style={{
                                  backgroundColor: badge.bg,
                                  color: badge.text,
                                  border: `1px solid ${badge.border}`,
                                  borderRadius: '4px',
                                  padding: '2px 8px',
                                  fontSize: '11px',
                                  fontWeight: 700
                                }}
                              >
                                {order.status}
                              </span>
                              {order.orderDate && (
                                <span style={{ color: '#64748b', fontSize: '12px' }}>
                                  {new Date(order.orderDate).toLocaleDateString()} {new Date(order.orderDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </span>
                              )}
                            </div>

                            <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                              <div style={{ textAlign: 'right' }}>
                                <span style={{ color: '#64748b', fontSize: '11px', display: 'block', textTransform: 'uppercase' }}>
                                  Order Total
                                </span>
                                <strong style={{ color: '#38bdf8', fontSize: '16px' }}>
                                  ${Number(order.totalAmount || 0).toFixed(2)}
                                </strong>
                              </div>

                              {/* Fulfillment Status Selector */}
                              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                <label style={{ fontSize: '12px', color: '#94a3b8', fontWeight: 600 }}>Update:</label>
                                <select
                                  value={order.status || 'Pending'}
                                  onChange={(e) => handleOrderStatusUpdate(order.id, e.target.value)}
                                  style={{
                                    backgroundColor: '#121212',
                                    border: '1px solid #2e303a',
                                    borderRadius: '6px',
                                    color: '#fff',
                                    padding: '6px 10px',
                                    fontSize: '12.5px',
                                    cursor: 'pointer',
                                    outline: 'none',
                                    fontWeight: 600
                                  }}
                                >
                                  <option value="Pending">Pending</option>
                                  <option value="Processing">Processing</option>
                                  <option value="Shipped">Shipped</option>
                                  <option value="Delivered">Delivered</option>
                                  <option value="Cancelled">Cancelled</option>
                                </select>
                              </div>
                            </div>
                          </div>

                          {/* Order Items Detail */}
                          {order.orderItems && order.orderItems.length > 0 && (
                            <div className="order-items-strip">
                              {order.orderItems.map((item, itemIdx) => (
                                <div key={item.id || itemIdx} className="order-item-row">
                                  <div className="order-item-left">
                                    {item.productImageUrl ? (
                                      <img
                                        src={item.productImageUrl}
                                        alt={item.productName}
                                        className="order-item-thumb"
                                        onError={(e) => (e.currentTarget.style.display = 'none')}
                                      />
                                    ) : (
                                      <div
                                        className="order-item-thumb"
                                        style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                                      >
                                        <PackageIcon size={16} color="#64748b" />
                                      </div>
                                    )}
                                    <div>
                                      <span style={{ color: '#f1f5f9', fontWeight: 600 }}>{item.productName}</span>
                                      <span style={{ color: '#64748b', fontSize: '12px', marginLeft: '8px' }}>
                                        Item #{item.productId}
                                      </span>
                                    </div>
                                  </div>

                                  <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                                    <span style={{ color: '#94a3b8', fontSize: '12.5px' }}>
                                      Qty: <strong style={{ color: '#fff' }}>{item.quantity}</strong>
                                    </span>
                                    <span style={{ color: '#94a3b8', fontSize: '12.5px' }}>
                                      @ ${Number(item.priceAtPurchase || 0).toFixed(2)}
                                    </span>
                                    <strong style={{ color: '#38bdf8', fontSize: '13px', minWidth: '70px', textAlign: 'right' }}>
                                      ${(Number(item.priceAtPurchase || 0) * (item.quantity || 1)).toFixed(2)}
                                    </strong>
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })}

                    {sortedCustomerOrders.length === 0 && (
                      <div className="admin-card" style={{ textAlign: 'center', padding: '40px', color: '#94a3b8' }}>
                        No orders match this status criteria for this customer.
                      </div>
                    )}

                    {renderPagination(
                      userOrdersPage,
                      totalCustomerOrderPages,
                      setUserOrdersPage,
                      sortedCustomerOrders.length,
                      USER_ORDERS_PAGE_SIZE,
                      'orders'
                    )}
                  </div>
                </div>
              ) : (
                /* ================= MAIN CUSTOMERS DIRECTORY ================= */
                <>
                  <div className="feature-view-header">
                    <div>
                      <h3 className="feature-view-title">
                        <PackageIcon size={20} color="#38bdf8" />
                        <span>Order Status Control Center &bull; Customer Accounts</span>
                      </h3>
                      <p className="feature-view-subtitle">
                        Account directory tracking undelivered customer orders. Click on any customer to inspect and fulfill their orders.
                      </p>
                    </div>
                  </div>

                  {/* Customer Status Filter Tabs & Search */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
                    <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                      <button
                        type="button"
                        onClick={() => setCustomerFilter('All')}
                        style={{
                          padding: '6px 12px',
                          borderRadius: '6px',
                          border: customerFilter === 'All' ? '1px solid #06b6d4' : '1px solid #2e303a',
                          backgroundColor: customerFilter === 'All' ? 'rgba(6, 182, 212, 0.2)' : '#171922',
                          color: customerFilter === 'All' ? '#38bdf8' : '#94a3b8',
                          fontSize: '12.5px',
                          fontWeight: 600,
                          cursor: 'pointer'
                        }}
                      >
                        All Customers ({customerGroups.length})
                      </button>

                      <button
                        type="button"
                        onClick={() => setCustomerFilter('Undelivered')}
                        style={{
                          padding: '6px 12px',
                          borderRadius: '6px',
                          border: customerFilter === 'Undelivered' ? '1px solid #eab308' : '1px solid #2e303a',
                          backgroundColor: customerFilter === 'Undelivered' ? 'rgba(234, 179, 8, 0.2)' : '#171922',
                          color: customerFilter === 'Undelivered' ? '#facc15' : '#94a3b8',
                          fontSize: '12.5px',
                          fontWeight: 600,
                          cursor: 'pointer'
                        }}
                      >
                        Has Undelivered Orders ({customerGroups.filter((c) => c.undeliveredCount > 0).length})
                      </button>

                      <button
                        type="button"
                        onClick={() => setCustomerFilter('Fulfilled')}
                        style={{
                          padding: '6px 12px',
                          borderRadius: '6px',
                          border: customerFilter === 'Fulfilled' ? '1px solid #22c55e' : '1px solid #2e303a',
                          backgroundColor: customerFilter === 'Fulfilled' ? 'rgba(34, 197, 94, 0.2)' : '#171922',
                          color: customerFilter === 'Fulfilled' ? '#4ade80' : '#94a3b8',
                          fontSize: '12.5px',
                          fontWeight: 600,
                          cursor: 'pointer'
                        }}
                      >
                        All Fulfilled ({customerGroups.filter((c) => c.undeliveredCount === 0).length})
                      </button>
                    </div>

                    <input
                      type="text"
                      placeholder="Search customer name, email, or user ID..."
                      value={customerSearch}
                      onChange={(e) => setCustomerSearch(e.target.value)}
                      style={{
                        padding: '8px 12px',
                        backgroundColor: '#121212',
                        border: '1px solid #2e303a',
                        borderRadius: '6px',
                        color: '#fff',
                        fontSize: '13px',
                        minWidth: '260px',
                        outline: 'none'
                      }}
                    />
                  </div>

                  {/* Customer Cards Grid */}
                  <div className="customer-card-grid">
                    {paginatedCustomers.map((customer) => (
                      <div
                        key={customer.key}
                        className="customer-card"
                        onClick={() => setSearchParams({ tab: 'orders', userId: customer.key })}
                      >
                        <div className="customer-card-top">
                          <div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                              <h4 className="customer-name">{customer.userName}</h4>
                            </div>
                            <p className="customer-email">{customer.userEmail || 'No email registered'}</p>
                          </div>

                          {customer.undeliveredCount > 0 ? (
                            <span className="undelivered-badge alert">
                              ⚠️ {customer.undeliveredCount} Undelivered
                            </span>
                          ) : (
                            <span className="undelivered-badge all-good">
                              ✓ All Delivered
                            </span>
                          )}
                        </div>

                        <div className="customer-card-metrics">
                          <div className="customer-metric-item">
                            <span className="customer-metric-label">Total Orders</span>
                            <span className="customer-metric-value">{customer.totalOrders}</span>
                          </div>

                          <div className="customer-metric-item">
                            <span className="customer-metric-label">Total Spend</span>
                            <span className="customer-metric-value" style={{ color: '#38bdf8' }}>
                              ${customer.totalSpent.toFixed(2)}
                            </span>
                          </div>
                        </div>

                        <div className="customer-card-footer">
                          <span>
                            {customer.latestOrderDate
                              ? `Latest: ${new Date(customer.latestOrderDate).toLocaleDateString()}`
                              : 'No date recorded'}
                          </span>
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                            View Orders &rarr;
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>

                  {filteredCustomers.length === 0 && (
                    <div className="admin-card" style={{ textAlign: 'center', padding: '40px', color: '#94a3b8' }}>
                      No customers match your search criteria.
                    </div>
                  )}

                  {renderPagination(
                    customerPage,
                    totalCustomerPages,
                    setCustomerPage,
                    filteredCustomers.length,
                    CUSTOMER_PAGE_SIZE,
                    'customers'
                  )}
                </>
              )}
            </>
          )}

          {/* FEATURE 3: WAREHOUSE COMPONENT LEDGER */}
          {activeFeature === 'inventory' && (
            <>
              <div className="feature-view-header">
                <div>
                  <h3 className="feature-view-title">
                    <CpuIcon size={20} color="#38bdf8" />
                    <span>Warehouse Hardware Component Ledger</span>
                  </h3>
                  <p className="feature-view-subtitle">Live hardware inventory, pricing overrides, specifications, and catalogue controls.</p>
                </div>

                <button
                  type="button"
                  onClick={() => setActiveFeature('add-product')}
                  className="nav-signin-btn"
                  style={{ height: '36px', fontSize: '12.5px' }}
                >
                  <PlusIcon size={14} />
                  <span>New Component</span>
                </button>
              </div>

              {/* Filters */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
                <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                  {['All', ...categoryNames].map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setInventoryCategoryFilter(cat)}
                      style={{
                        padding: '6px 12px',
                        borderRadius: '6px',
                        border: inventoryCategoryFilter === cat ? '1px solid #06b6d4' : '1px solid #2e303a',
                        backgroundColor: inventoryCategoryFilter === cat ? 'rgba(6, 182, 212, 0.2)' : '#171922',
                        color: inventoryCategoryFilter === cat ? '#38bdf8' : '#94a3b8',
                        fontSize: '12px',
                        fontWeight: 600,
                        cursor: 'pointer'
                      }}
                    >
                      {cat}
                    </button>
                  ))}
                </div>

                <input
                  type="text"
                  placeholder="Filter by name, ID, or specs..."
                  value={inventorySearch}
                  onChange={(e) => setInventorySearch(e.target.value)}
                  style={{
                    padding: '8px 12px',
                    backgroundColor: '#121212',
                    border: '1px solid #2e303a',
                    borderRadius: '6px',
                    color: '#fff',
                    fontSize: '13px',
                    minWidth: '240px',
                    outline: 'none'
                  }}
                />
              </div>

              {/* Inventory Table */}
              <div className="admin-card">
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '14px' }}>
                    <thead>
                      <tr style={{ borderBottom: '2px solid #2e303a', color: '#9ca3af' }}>
                        <th style={{ padding: '12px 8px' }}>ID</th>
                        <th style={{ padding: '12px 8px' }}>Component Name</th>
                        <th style={{ padding: '12px 8px' }}>Price</th>
                        <th style={{ padding: '12px 8px' }}>Stock Units (Least Available First)</th>
                        <th style={{ padding: '12px 8px', textAlign: 'right' }}>Actions Management</th>
                      </tr>
                    </thead>
                    <tbody>
                      {paginatedProducts.map((product) => (
                        <tr key={product.id} style={{ borderBottom: '1px solid #2e303a', color: '#f3f4f6' }}>
                          <td style={{ padding: '12px 8px', color: '#aaa', fontFamily: 'monospace' }}>#{product.id}</td>
                          <td style={{ padding: '12px 8px', fontWeight: '500' }}>
                            <div>{product.name}</div>
                            <small style={{ color: '#aaa' }}>
                              {product.category || 'Devices'}
                              {product.subcategory ? ` / ${product.subcategory}` : ''}
                            </small>
                          </td>
                          <td style={{ padding: '12px 8px', color: '#38bdf8', fontWeight: 700 }}>
                            ${Number(product.price).toFixed(2)}
                          </td>
                          <td style={{ padding: '12px 8px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                              <div className="direct-stock-control">
                                <button
                                  type="button"
                                  disabled={savingStockId === product.id || (product.stockQuantity ?? 0) <= 0}
                                  onClick={() => handleDirectStockUpdate(product.id, Math.max(0, (product.stockQuantity ?? 0) - 1))}
                                  className="stock-step-btn"
                                  title="Decrease stock by 1"
                                >
                                  -
                                </button>
                                <input
                                  type="number"
                                  min="0"
                                  value={stockDrafts[product.id] !== undefined ? stockDrafts[product.id] : (product.stockQuantity ?? 0)}
                                  onChange={(e) => {
                                    const val = parseInt(e.target.value);
                                    setStockDrafts((prev) => ({ ...prev, [product.id]: isNaN(val) ? 0 : val }));
                                  }}
                                  onBlur={() => {
                                    if (stockDrafts[product.id] !== undefined && stockDrafts[product.id] !== product.stockQuantity) {
                                      handleDirectStockUpdate(product.id, stockDrafts[product.id]);
                                    }
                                  }}
                                  onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                      if (stockDrafts[product.id] !== undefined) {
                                        handleDirectStockUpdate(product.id, stockDrafts[product.id]);
                                      }
                                    }
                                  }}
                                  className="stock-input"
                                  title="Change stock directly (press Enter or blur to save)"
                                />
                                <button
                                  type="button"
                                  disabled={savingStockId === product.id}
                                  onClick={() => handleDirectStockUpdate(product.id, (product.stockQuantity ?? 0) + 1)}
                                  className="stock-step-btn"
                                  title="Increase stock by 1"
                                >
                                  +
                                </button>
                                {stockDrafts[product.id] !== undefined && stockDrafts[product.id] !== product.stockQuantity && (
                                  <button
                                    type="button"
                                    onClick={() => handleDirectStockUpdate(product.id, stockDrafts[product.id])}
                                    className="stock-save-btn"
                                    title="Save stock value"
                                  >
                                    Save
                                  </button>
                                )}
                                {stockSavedId === product.id && (
                                  <span className="stock-saved-badge">✓</span>
                                )}
                              </div>

                              {(product.stockQuantity ?? 0) <= 5 && (
                                <span style={{ color: '#facc15', fontSize: '11px', fontWeight: 700 }}>
                                  Low
                                </span>
                              )}
                            </div>
                          </td>
                          <td style={{ padding: '12px 8px', textAlign: 'right' }}>
                            {editingProductId === product.id ? (
                              <div
                                style={{
                                  display: 'flex',
                                  flexDirection: 'column',
                                  gap: '8px',
                                  minWidth: '280px',
                                  textAlign: 'left',
                                  backgroundColor: '#12141a',
                                  padding: '12px',
                                  borderRadius: '8px',
                                  border: '1px solid #06b6d4'
                                }}
                              >
                                <input
                                  value={editForm.name}
                                  onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                                  placeholder="Name"
                                  style={{
                                    backgroundColor: '#121212',
                                    border: '1px solid #2e303a',
                                    color: '#fff',
                                    borderRadius: '4px',
                                    padding: '6px',
                                    width: '100%',
                                    boxSizing: 'border-box'
                                  }}
                                />
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px' }}>
                                  <select
                                    value={editForm.category}
                                    onChange={(e) =>
                                      setEditForm({
                                        ...editForm,
                                        category: e.target.value,
                                        subcategory: categoryOptions[e.target.value][0]
                                      })
                                    }
                                    style={{
                                      backgroundColor: '#121212',
                                      border: '1px solid #2e303a',
                                      color: '#fff',
                                      borderRadius: '4px',
                                      padding: '6px'
                                    }}
                                  >
                                    {categoryNames.map((cName) => (
                                      <option key={cName} value={cName}>
                                        {cName}
                                      </option>
                                    ))}
                                  </select>
                                  <select
                                    value={editForm.subcategory}
                                    onChange={(e) => setEditForm({ ...editForm, subcategory: e.target.value })}
                                    style={{
                                      backgroundColor: '#121212',
                                      border: '1px solid #2e303a',
                                      color: '#fff',
                                      borderRadius: '4px',
                                      padding: '6px'
                                    }}
                                  >
                                    {categoryOptions[editForm.category]?.map((sName) => (
                                      <option key={sName} value={sName}>
                                        {sName}
                                      </option>
                                    ))}
                                  </select>
                                </div>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px' }}>
                                  <input
                                    value={editForm.price}
                                    onChange={(e) => setEditForm({ ...editForm, price: e.target.value })}
                                    placeholder="Price ($)"
                                    style={{
                                      backgroundColor: '#121212',
                                      border: '1px solid #2e303a',
                                      color: '#fff',
                                      borderRadius: '4px',
                                      padding: '6px'
                                    }}
                                  />
                                  <input
                                    value={editForm.stockQuantity}
                                    onChange={(e) => setEditForm({ ...editForm, stockQuantity: e.target.value })}
                                    placeholder="Stock"
                                    style={{
                                      backgroundColor: '#121212',
                                      border: '1px solid #2e303a',
                                      color: '#fff',
                                      borderRadius: '4px',
                                      padding: '6px'
                                    }}
                                  />
                                </div>
                                <div style={{ display: 'flex', gap: '8px' }}>
                                  <button
                                    onClick={handleUpdateProduct}
                                    style={{
                                      backgroundColor: '#06b6d4',
                                      color: '#fff',
                                      border: 'none',
                                      padding: '6px 14px',
                                      borderRadius: '4px',
                                      cursor: 'pointer',
                                      fontWeight: 'bold',
                                      fontSize: '12px'
                                    }}
                                  >
                                    Save
                                  </button>
                                  <button
                                    onClick={() => setEditingProductId(null)}
                                    style={{
                                      backgroundColor: '#3a3b46',
                                      color: '#fff',
                                      border: 'none',
                                      padding: '6px 12px',
                                      borderRadius: '4px',
                                      cursor: 'pointer',
                                      fontSize: '12px'
                                    }}
                                  >
                                    Cancel
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <div style={{ display: 'inline-flex', gap: '8px', flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                                <button
                                  onClick={() => handleEditClick(product)}
                                  style={{
                                    backgroundColor: '#06b6d4',
                                    color: '#fff',
                                    border: 'none',
                                    padding: '6px 12px',
                                    borderRadius: '4px',
                                    cursor: 'pointer',
                                    fontWeight: 'bold',
                                    fontSize: '12px'
                                  }}
                                >
                                  Edit
                                </button>
                                {deletingId === product.id ? (
                                  <div style={{ display: 'inline-flex', gap: '6px' }}>
                                    <button
                                      onClick={() => handleDeleteExecute(product.id)}
                                      style={{
                                        backgroundColor: '#d32f2f',
                                        color: '#fff',
                                        border: 'none',
                                        padding: '6px 12px',
                                        borderRadius: '4px',
                                        cursor: 'pointer',
                                        fontWeight: 'bold',
                                        fontSize: '12px'
                                      }}
                                    >
                                      Confirm Delete
                                    </button>
                                    <button
                                      onClick={() => setDeletingId(null)}
                                      style={{
                                        backgroundColor: '#3a3b46',
                                        color: '#fff',
                                        border: 'none',
                                        padding: '6px 10px',
                                        borderRadius: '4px',
                                        cursor: 'pointer',
                                        fontSize: '12px'
                                      }}
                                    >
                                      Cancel
                                    </button>
                                  </div>
                                ) : (
                                  <button
                                    onClick={() => setDeletingId(product.id)}
                                    style={{
                                      backgroundColor: 'rgba(211, 47, 47, 0.1)',
                                      color: '#ff7961',
                                      border: '1px solid rgba(211, 47, 47, 0.4)',
                                      padding: '6px 12px',
                                      borderRadius: '4px',
                                      cursor: 'pointer',
                                      fontSize: '12px'
                                    }}
                                  >
                                    Delete
                                  </button>
                                )}
                              </div>
                            )}
                          </td>
                        </tr>
                      ))}
                      {sortedProducts.length === 0 && (
                        <tr>
                          <td colSpan={5} style={{ padding: '30px', textAlign: 'center', color: '#94a3b8' }}>
                            No hardware components match this criteria.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>

                {renderPagination(
                  inventoryPage,
                  totalInventoryPages,
                  setInventoryPage,
                  sortedProducts.length,
                  INVENTORY_PAGE_SIZE,
                  'components'
                )}
              </div>
            </>
          )}

          {/* FEATURE 4: PUBLISH NEW COMPONENT */}
          {activeFeature === 'add-product' && (
            <>
              <div className="feature-view-header">
                <div>
                  <h3 className="feature-view-title">
                    <PlusIcon size={20} color="#38bdf8" />
                    <span>Publish New Hardware Component</span>
                  </h3>
                  <p className="feature-view-subtitle">Add brand-new hardware to the NextGen eCommerce live catalog.</p>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '24px', alignItems: 'start' }}>
                <div className="admin-card">
                  <h4 style={{ margin: '0 0 16px', color: '#fff', fontSize: '15px' }}>Component Specifications</h4>
                  {addProductMessage.text && (
                    <div
                      style={{
                        padding: '10px 14px',
                        marginBottom: '14px',
                        borderRadius: '6px',
                        fontSize: '13px',
                        backgroundColor: addProductMessage.isError ? 'rgba(239,68,68,0.12)' : 'rgba(34,197,94,0.12)',
                        color: addProductMessage.isError ? '#f87171' : '#4ade80',
                        border: addProductMessage.isError ? '1px solid #ef4444' : '1px solid #22c55e'
                      }}
                    >
                      {addProductMessage.text}
                    </div>
                  )}

                  <form onSubmit={handleAddProductSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', color: '#94a3b8', marginBottom: '6px', fontWeight: 600 }}>Component Name *</label>
                      <input
                        type="text"
                        placeholder="e.g., ASUS ROG Strix GeForce RTX 5080 16GB"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                        style={{ width: '100%', padding: '10px 12px', backgroundColor: '#121212', border: '1px solid #2e303a', color: '#fff', borderRadius: '6px', outline: 'none', boxSizing: 'border-box' }}
                      />
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                      <div>
                        <label style={{ display: 'block', fontSize: '12px', color: '#94a3b8', marginBottom: '6px', fontWeight: 600 }}>Price ($ USD) *</label>
                        <input
                          type="number"
                          step="0.01"
                          placeholder="999.99"
                          value={price}
                          onChange={(e) => setPrice(e.target.value)}
                          required
                          style={{ width: '100%', padding: '10px 12px', backgroundColor: '#121212', border: '1px solid #2e303a', color: '#fff', borderRadius: '6px', outline: 'none', boxSizing: 'border-box' }}
                        />
                      </div>
                      <div>
                        <label style={{ display: 'block', fontSize: '12px', color: '#94a3b8', marginBottom: '6px', fontWeight: 600 }}>Initial Units in Stock</label>
                        <input
                          type="number"
                          placeholder="25"
                          value={stockQuantity}
                          onChange={(e) => setStockQuantity(e.target.value)}
                          style={{ width: '100%', padding: '10px 12px', backgroundColor: '#121212', border: '1px solid #2e303a', color: '#fff', borderRadius: '6px', outline: 'none', boxSizing: 'border-box' }}
                        />
                      </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                      <div>
                        <label style={{ display: 'block', fontSize: '12px', color: '#94a3b8', marginBottom: '6px', fontWeight: 600 }}>Category *</label>
                        <select
                          value={category}
                          onChange={(e) => {
                            setCategory(e.target.value);
                            setSubcategory(categoryOptions[e.target.value][0]);
                          }}
                          style={{ width: '100%', backgroundColor: '#121212', border: '1px solid #2e303a', borderRadius: '6px', padding: '10px 12px', color: '#fff', cursor: 'pointer', boxSizing: 'border-box' }}
                        >
                          {categoryNames.map((cName) => (
                            <option key={cName} value={cName}>{cName}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label style={{ display: 'block', fontSize: '12px', color: '#94a3b8', marginBottom: '6px', fontWeight: 600 }}>Subcategory</label>
                        <select
                          value={subcategory}
                          onChange={(e) => setSubcategory(e.target.value)}
                          style={{ width: '100%', backgroundColor: '#121212', border: '1px solid #2e303a', borderRadius: '6px', padding: '10px 12px', color: '#fff', cursor: 'pointer', boxSizing: 'border-box' }}
                        >
                          {categoryOptions[category]?.map((sName) => (
                            <option key={sName} value={sName}>{sName}</option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: '12px', color: '#94a3b8', marginBottom: '6px', fontWeight: 600 }}>Image Resource URL</label>
                      <input
                        type="text"
                        placeholder="https://images.unsplash.com/..."
                        value={imageUrl}
                        onChange={(e) => setImageUrl(e.target.value)}
                        style={{ width: '100%', padding: '10px 12px', backgroundColor: '#121212', border: '1px solid #2e303a', color: '#fff', borderRadius: '6px', outline: 'none', boxSizing: 'border-box' }}
                      />
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: '12px', color: '#94a3b8', marginBottom: '6px', fontWeight: 600 }}>Technical Specifications</label>
                      <textarea
                        placeholder="Key architectural highlights, frequencies, thermal profiles, warranties..."
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        rows={3}
                        style={{ width: '100%', padding: '10px 12px', backgroundColor: '#121212', border: '1px solid #2e303a', color: '#fff', borderRadius: '6px', outline: 'none', resize: 'vertical', boxSizing: 'border-box' }}
                      />
                    </div>

                    <button
                      type="submit"
                      className="nav-signin-btn"
                      style={{ height: '42px', marginTop: '6px', width: '100%' }}
                    >
                      Publish Component Live &rarr;
                    </button>
                  </form>
                </div>

                {/* Live Card Preview */}
                <div className="admin-card">
                  <h4 style={{ margin: '0 0 16px', color: '#fff', fontSize: '15px' }}>Live Catalog Preview</h4>
                  <div
                    style={{
                      backgroundColor: '#12141a',
                      border: '1px solid #2e303a',
                      borderRadius: '12px',
                      overflow: 'hidden',
                      maxWidth: '320px',
                      margin: '0 auto',
                      boxShadow: '0 10px 24px rgba(0, 0, 0, 0.4)'
                    }}
                  >
                    <div style={{ height: '180px', backgroundColor: '#090a0f', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
                      {imageUrl ? (
                        <img
                          src={imageUrl}
                          alt="Preview"
                          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1587202372775-e229f172b9d7?w=600&auto=format&fit=crop&q=80';
                          }}
                        />
                      ) : (
                        <CpuIcon size={48} color="#64748b" />
                      )}
                    </div>
                    <div style={{ padding: '16px' }}>
                      <span
                        style={{
                          backgroundColor: 'rgba(6, 182, 212, 0.15)',
                          color: '#38bdf8',
                          fontSize: '11px',
                          fontWeight: 700,
                          padding: '2px 8px',
                          borderRadius: '4px'
                        }}
                      >
                        {subcategory || category}
                      </span>
                      <h4 style={{ color: '#fff', margin: '8px 0 4px', fontSize: '15px' }}>{name || 'New Component Name'}</h4>
                      <div style={{ color: '#38bdf8', fontSize: '16px', fontWeight: 800, margin: '6px 0' }}>
                        ${price ? parseFloat(price).toFixed(2) : '0.00'}
                      </div>
                      <p style={{ color: '#94a3b8', fontSize: '12px', margin: '6px 0 12px', lineHeight: 1.4 }}>
                        {description || 'Technical details will display here...'}
                      </p>
                      <div style={{ fontSize: '11px', color: '#4ade80' }}>
                        Stock Units: {stockQuantity || '0'} available
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}

          {/* FEATURE 5: REPLENISH ACTIVE STOCK */}
          {activeFeature === 'restock' && (
            <>
              <div className="feature-view-header">
                <div>
                  <h3 className="feature-view-title">
                    <RefreshIcon size={20} color="#38bdf8" />
                    <span>Replenish Active Hardware Stock</span>
                  </h3>
                  <p className="feature-view-subtitle">Inject replenishment inventory into existing catalog items in 1 click.</p>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '24px', alignItems: 'start' }}>
                <div className="admin-card">
                  <h4 style={{ margin: '0 0 16px', color: '#fff', fontSize: '15px' }}>Restock Inventory Station</h4>
                  {restockMessage.text && (
                    <div
                      style={{
                        padding: '10px 14px',
                        marginBottom: '14px',
                        borderRadius: '6px',
                        fontSize: '13px',
                        backgroundColor: restockMessage.isError ? 'rgba(239,68,68,0.12)' : 'rgba(34,197,94,0.12)',
                        color: restockMessage.isError ? '#f87171' : '#4ade80',
                        border: restockMessage.isError ? '1px solid #ef4444' : '1px solid #22c55e'
                      }}
                    >
                      {restockMessage.text}
                    </div>
                  )}

                  <form onSubmit={handleRestockSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '12px', color: '#94a3b8', marginBottom: '6px', fontWeight: 600 }}>Choose Hardware Item *</label>
                      <select
                        value={selectedProductId}
                        onChange={(e) => setSelectedProductId(e.target.value === '' ? '' : Number(e.target.value))}
                        style={{
                          width: '100%',
                          backgroundColor: '#121212',
                          border: '1px solid #2e303a',
                          borderRadius: '6px',
                          padding: '12px',
                          color: '#fff',
                          cursor: 'pointer',
                          boxSizing: 'border-box'
                        }}
                      >
                        <option value="">-- Choose Hardware Item --</option>
                        {products.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.name} (Current Stock: {p.stockQuantity ?? 0})
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: '12px', color: '#94a3b8', marginBottom: '6px', fontWeight: 600 }}>Units to Add *</label>
                      <input
                        type="number"
                        min="1"
                        value={restockQuantity || ''}
                        onChange={(e) => setRestockQuantity(Math.max(0, parseInt(e.target.value) || 0))}
                        placeholder="Enter quantity to add to stock..."
                        style={{
                          width: '100%',
                          backgroundColor: '#121212',
                          border: '1px solid #2e303a',
                          borderRadius: '6px',
                          padding: '12px',
                          color: '#fff',
                          outline: 'none',
                          boxSizing: 'border-box'
                        }}
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={!selectedProductId || restockQuantity <= 0}
                      style={{
                        backgroundColor: !selectedProductId || restockQuantity <= 0 ? '#2e303a' : '#06b6d4',
                        color: 'white',
                        border: 'none',
                        padding: '12px',
                        borderRadius: '6px',
                        fontWeight: 'bold',
                        cursor: !selectedProductId || restockQuantity <= 0 ? 'not-allowed' : 'pointer',
                        transition: 'all 0.2s ease'
                      }}
                    >
                      Add Units to Warehouse Stock &rarr;
                    </button>
                  </form>
                </div>

                {/* Selected Component Status */}
                <div className="admin-card">
                  <h4 style={{ margin: '0 0 16px', color: '#fff', fontSize: '15px' }}>Selected Component Details</h4>
                  {selectedProductId ? (
                    (() => {
                      const item = products.find((p) => p.id === Number(selectedProductId));
                      if (!item) return null;
                      return (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                          <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                            <img
                              src={item.imageUrl}
                              alt={item.name}
                              style={{ width: '60px', height: '60px', borderRadius: '8px', objectFit: 'cover', backgroundColor: '#000' }}
                            />
                            <div>
                              <strong style={{ color: '#fff', fontSize: '14px' }}>{item.name}</strong>
                              <div style={{ color: '#94a3b8', fontSize: '12px', marginTop: '2px' }}>
                                {item.category} / {item.subcategory}
                              </div>
                            </div>
                          </div>

                          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginTop: '6px' }}>
                            <div style={{ padding: '10px', borderRadius: '6px', backgroundColor: '#12141a', border: '1px solid #2e303a' }}>
                              <span style={{ color: '#94a3b8', fontSize: '11px', display: 'block' }}>Current Stock</span>
                              <strong style={{ color: (item.stockQuantity ?? 0) <= 5 ? '#facc15' : '#4ade80', fontSize: '18px' }}>
                                {item.stockQuantity ?? 0}
                              </strong>
                            </div>
                            <div style={{ padding: '10px', borderRadius: '6px', backgroundColor: '#12141a', border: '1px solid #2e303a' }}>
                              <span style={{ color: '#94a3b8', fontSize: '11px', display: 'block' }}>Stock After Restock</span>
                              <strong style={{ color: '#38bdf8', fontSize: '18px' }}>
                                {(item.stockQuantity ?? 0) + (restockQuantity || 0)}
                              </strong>
                            </div>
                          </div>
                        </div>
                      );
                    })()
                  ) : (
                    <div style={{ padding: '30px 16px', textAlign: 'center', color: '#94a3b8', fontSize: '13px' }}>
                      Select a component from the dropdown to preview stock levels.
                    </div>
                  )}
                </div>
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  );
};