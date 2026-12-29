// 📁 src/components/Navbar.tsx
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { categoryNames, categoryOptions, toCategorySlug } from '../categoryOptions';
import {
  CartIcon,
  ChatIcon,
  CpuIcon,
  LogoutIcon,
  MenuIcon,
  SearchIcon,
  ShieldIcon,
  WalletIcon
} from './icons';
import { fetchProducts, type Product } from '../services/api';
import './Navbar.css';

export const Navbar = ({
  products = [],
  selectedCategory,
  setSelectedCategory,
  selectedSubcategory,
  setSelectedSubcategory
}: {
  products?: Product[];
  selectedCategory: string;
  setSelectedCategory: (category: string) => void;
  selectedSubcategory: string;
  setSelectedSubcategory: (subcategory: string) => void;
}) => {
  const { user, isAuthenticated, balance, logout } = useAuth();
  const navigate = useNavigate();
  const { getCartCount, searchQuery, setSearchQuery } = useCart();

  const [isCategoryMenuOpen, setIsCategoryMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [internalProducts, setInternalProducts] = useState<Product[]>([]);

  const menuRef = useRef<HTMLDivElement | null>(null);
  const searchContainerRef = useRef<HTMLDivElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  // Load products fallback if not provided via props
  useEffect(() => {
    if (!products || products.length === 0) {
      fetchProducts().then(setInternalProducts).catch(() => {});
    }
  }, [products]);

  const allProducts = products && products.length > 0 ? products : internalProducts;

  // Filter matching products live
  const matchingProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return allProducts.filter((product) => {
      const nameMatch = product.name?.toLowerCase().includes(q);
      const catMatch = product.category?.toLowerCase().includes(q);
      const subMatch = product.subcategory?.toLowerCase().includes(q);
      const descMatch = product.description?.toLowerCase().includes(q);
      return nameMatch || catMatch || subMatch || descMatch;
    });
  }, [searchQuery, allProducts]);

  // Click outside to dismiss search results dropdown or category menu
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(event.target as Node)
      ) {
        setIsSearchOpen(false);
        setIsSearchFocused(false);
      }
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsCategoryMenuOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsSearchOpen(false);
        setIsCategoryMenuOpen(false);
        setIsSearchFocused(false);
        searchInputRef.current?.blur();
      }

      // Quick shortcut Cmd+K or Ctrl+K to jump to search
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        searchInputRef.current?.focus();
        setIsSearchFocused(true);
        if (searchQuery.trim()) {
          setIsSearchOpen(true);
        }
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [searchQuery]);

  const availableCategories = useMemo(() => {
    return Array.from(new Set(['All', ...categoryNames])).sort((a, b) => {
      if (a === 'All') return -1;
      if (b === 'All') return 1;
      return a.localeCompare(b);
    });
  }, []);

  // Compute clean user initials
  const userInitials = useMemo(() => {
    if (!user?.fullName) return 'U';
    const parts = user.fullName.trim().split(/\s+/);
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
    return parts[0].slice(0, 2).toUpperCase();
  }, [user?.fullName]);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setSearchQuery(val);
    if (val.trim()) {
      setIsSearchOpen(true);
    } else {
      setIsSearchOpen(false);
    }
    if (window.location.pathname !== '/') {
      navigate('/');
    }
  };

  const handleHomeClick = () => {
    setSelectedCategory('All');
    setSelectedSubcategory('All');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBuildPCClick = () => {
    setSelectedCategory('All');
    setSelectedSubcategory('All');
    if (window.location.pathname !== '/') {
      navigate('/');
    }
    setTimeout(() => {
      const el = document.getElementById('build-pc') || document.querySelector('.hero');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }, 100);
  };

  const navigateToCategory = (category: string, subcategory = '') => {
    setSelectedCategory(category);
    setSelectedSubcategory(subcategory || 'All');
    navigate(
      subcategory
        ? `/category/${toCategorySlug(category)}/${toCategorySlug(subcategory)}`
        : `/category/${toCategorySlug(category)}`
    );
  };

  return (
    <nav className="nextgen-navbar">
      <div className="navbar-container">
        {/* ================= LEFT: BRAND & CATEGORY MENU ================= */}
        <div className="navbar-left">
          {/* CATEGORY EXPLORER TRIGGER */}
          <div style={{ position: 'relative' }} ref={menuRef}>
            <button
              type="button"
              className={`nav-category-trigger ${isCategoryMenuOpen ? 'active' : ''}`}
              aria-label="Toggle category menu"
              onClick={() => setIsCategoryMenuOpen((prev) => !prev)}
            >
              <span className="trigger-icon">
                <MenuIcon size={17} />
              </span>
              <span className="trigger-label">Categories</span>
            </button>

            {/* CATEGORY FLOATING MEGA DROPDOWN */}
            {isCategoryMenuOpen && (
              <div className="nav-category-dropdown">
                <div className="dropdown-header">
                  <span>Hardware Categories</span>
                  <span className="dropdown-header-accent">{availableCategories.length - 1} Categories</span>
                </div>

                <div className="dropdown-body">
                  <button
                    type="button"
                    className={`dropdown-item-all ${selectedCategory === 'All' ? 'selected' : ''}`}
                    onClick={() => {
                      setSelectedCategory('All');
                      setSelectedSubcategory('All');
                      setIsCategoryMenuOpen(false);
                      navigate('/');
                    }}
                  >
                    <span>⚡ All Components</span>
                    {selectedCategory === 'All' && <span style={{ color: '#38bdf8' }}>✓</span>}
                  </button>

                  {availableCategories
                    .filter((category) => category !== 'All')
                    .map((category) => {
                      const isCatSelected = selectedCategory === category;
                      return (
                        <div key={category} style={{ marginBottom: '4px' }}>
                          <button
                            type="button"
                            className={`dropdown-category-btn ${
                              isCatSelected && selectedSubcategory === 'All' ? 'selected' : ''
                            }`}
                            onClick={() => {
                              setIsCategoryMenuOpen(false);
                              navigateToCategory(category);
                            }}
                          >
                            <span>{category}</span>
                            {isCatSelected && selectedSubcategory === 'All' && (
                              <span style={{ color: '#38bdf8' }}>✓</span>
                            )}
                          </button>

                          {categoryOptions[category]?.map((subcategory) => {
                            const isSubSelected =
                              isCatSelected && selectedSubcategory === subcategory;
                            return (
                              <button
                                key={`${category}-${subcategory}`}
                                type="button"
                                className={`dropdown-subcategory-btn ${
                                  isSubSelected ? 'selected' : ''
                                }`}
                                onClick={() => {
                                  setIsCategoryMenuOpen(false);
                                  navigateToCategory(category, subcategory);
                                }}
                              >
                                {subcategory}
                              </button>
                            );
                          })}
                        </div>
                      );
                    })}
                </div>
              </div>
            )}
          </div>

          {/* BRAND LOGO */}
          <Link to="/" onClick={handleHomeClick} className="nav-brand">
            <div className="nav-brand-icon-wrapper">
              <CpuIcon size={20} color="#38bdf8" strokeWidth={2.2} />
            </div>
            <div className="nav-brand-text">
              <h3 className="nav-brand-title">
                NextGen<span className="nav-brand-highlight">Hardware</span>
              </h3>
              <span className="nav-brand-badge">PRO</span>
            </div>
          </Link>
        </div>

        {/* ================= CENTER: QUICK NAV & LIVE SEARCH ================= */}
        <div className="navbar-center">
          {/* QUICK "BUILD PC" ACTION BUTTON */}
          <button
            type="button"
            onClick={handleBuildPCClick}
            className="nav-builder-link"
            title="Configure and preview your custom custom PC build"
          >
            <CpuIcon size={16} />
            <span>Build PC</span>
          </button>

          {/* SEARCH BAR CONTAINER */}
          <div
            ref={searchContainerRef}
            className={`nav-search-container ${isSearchFocused ? 'focused' : ''} ${
              isSearchOpen && searchQuery.trim() ? 'open' : ''
            }`}
          >
            <div className="nav-search-bar">
              <span className="nav-search-icon">
                <SearchIcon size={16} />
              </span>

              <input
                ref={searchInputRef}
                type="text"
                className="nav-search-input"
                placeholder="Search hardware (e.g., RTX 5080, Ryzen, DDR5)..."
                value={searchQuery}
                onChange={handleSearchChange}
                onFocus={() => {
                  setIsSearchFocused(true);
                  if (searchQuery.trim().length > 0) {
                    setIsSearchOpen(true);
                  }
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    if (matchingProducts.length > 0) {
                      setIsSearchOpen(false);
                      setIsSearchFocused(false);
                      navigate(`/product/${matchingProducts[0].id}`);
                    }
                  }
                }}
              />

              {searchQuery ? (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setIsSearchOpen(false);
                    searchInputRef.current?.focus();
                  }}
                  className="nav-search-clear"
                  title="Clear search"
                >
                  ✕
                </button>
              ) : (
                <span className="nav-search-badge" title="Press Ctrl+K or Cmd+K to search">
                  ⌘K
                </span>
              )}
            </div>

            {/* LIVE SEARCH RESULTS DROPDOWN */}
            {isSearchOpen && searchQuery.trim().length > 0 && (
              <div className="nav-search-dropdown">
                {/* Header count */}
                <div className="search-dropdown-header">
                  <span>
                    {matchingProducts.length > 0
                      ? `MATCHING HARDWARE (${matchingProducts.length})`
                      : 'NO MATCHES'}
                  </span>
                  <span style={{ color: '#38bdf8', fontSize: '10px' }}>ESC to close</span>
                </div>

                {/* Items List */}
                {matchingProducts.length > 0 ? (
                  <div>
                    {matchingProducts.slice(0, 7).map((product) => (
                      <div
                        key={product.id}
                        className="search-product-row"
                        onClick={() => {
                          setIsSearchOpen(false);
                          setIsSearchFocused(false);
                          navigate(`/product/${product.id}`);
                        }}
                      >
                        <img
                          src={product.imageUrl}
                          alt={product.name}
                          className="search-product-thumb"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src =
                              'https://images.unsplash.com/photo-1587202372775-e229f172b9d7?w=100&auto=format&fit=crop&q=80';
                          }}
                        />

                        <div className="search-product-info">
                          <div className="search-product-name">{product.name}</div>
                          <div className="search-product-meta">
                            <span className="search-product-tag">
                              {product.subcategory || product.category}
                            </span>
                            <span className="search-stock-tag">
                              <span
                                className={`stock-dot ${
                                  product.stockQuantity > 0 ? 'in' : 'out'
                                }`}
                              />
                              <span
                                style={{
                                  color: product.stockQuantity > 0 ? '#4ade80' : '#ef4444'
                                }}
                              >
                                {product.stockQuantity > 0 ? 'In Stock' : 'Out of Stock'}
                              </span>
                            </span>
                          </div>
                        </div>

                        <div className="search-product-price">
                          <div className="search-price-val">
                            ${Number(product.price).toFixed(2)}
                          </div>
                          <span className="search-price-action">View &rarr;</span>
                        </div>
                      </div>
                    ))}

                    {/* View all in catalog if > 7 */}
                    {matchingProducts.length > 7 && (
                      <div
                        className="search-footer-all"
                        onClick={() => {
                          setIsSearchOpen(false);
                          setIsSearchFocused(false);
                          navigate('/');
                          setTimeout(() => {
                            const el = document.getElementById('catalog');
                            if (el) el.scrollIntoView({ behavior: 'smooth' });
                          }, 100);
                        }}
                      >
                        View all {matchingProducts.length} items in catalog &rarr;
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="search-empty-state">
                    <div style={{ fontSize: '24px', marginBottom: '8px' }}>⚡</div>
                    <div style={{ color: '#f8fafc', fontSize: '13px', fontWeight: 600 }}>
                      No components found for "{searchQuery}"
                    </div>
                    <div style={{ color: '#64748b', fontSize: '12px', marginTop: '6px' }}>
                      Try searching for <span style={{ color: '#38bdf8' }}>RTX 5080</span>,{' '}
                      <span style={{ color: '#38bdf8' }}>Ryzen</span>,{' '}
                      <span style={{ color: '#38bdf8' }}>OLED</span>, or{' '}
                      <span style={{ color: '#38bdf8' }}>Corsair</span>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* ================= RIGHT: UTILITY & PROFILE CONTROLS ================= */}
        <div className="navbar-right">
          {isAuthenticated ? (
            <>
              {/* ADMIN PORTAL BADGE (Visible strictly to Admin roles) */}
              {user?.role === 'Admin' && (
                <Link to="/admin" className="nav-pill-btn nav-admin-pill" title="Administrator Dashboard">
                  <ShieldIcon size={15} />
                  <span>Admin</span>
                </Link>
              )}

              {/* LIVE CUSTOMER CHAT & SUPPORT */}
              <Link to="/chat" className="nav-pill-btn nav-chat-pill" title="Support & Order Inquiries">
                <ChatIcon size={15} />
                <span>Support</span>
                <span className="nav-chat-pulse" />
              </Link>

              {/* REAL-TIME WALLET BALANCE PILL */}
              <Link to="/profile" className="nav-pill-btn nav-wallet-pill" title="NextGen Store Wallet Balance">
                <WalletIcon size={15} />
                <span className="wallet-dot" />
                <span>${balance.toFixed(2)}</span>
              </Link>

              {/* BASKET ITEM COUNT WIDGET */}
              <Link to="/cart" className="nav-pill-btn nav-cart-pill" title="View Shopping Cart">
                <CartIcon size={16} />
                <span>Cart</span>
                <span className="nav-cart-badge">{getCartCount()}</span>
              </Link>

              {/* USER PROFILE CHIP WITH AVATAR */}
              <Link to="/profile" className="nav-user-chip" title="Account & Order Settings">
                <div className="nav-user-avatar">{userInitials}</div>
                <div className="nav-user-info">
                  <span className="nav-user-name">{user?.fullName || 'User'}</span>
                  <span
                    className={`nav-user-role ${
                      user?.role === 'Admin' ? 'admin' : 'customer'
                    }`}
                  >
                    {user?.role === 'Admin' ? 'Admin' : 'Member'}
                  </span>
                </div>
              </Link>

              {/* LOGOUT BUTTON */}
              <button
                type="button"
                onClick={handleLogout}
                className="nav-logout-btn"
                title="Sign out of your session"
              >
                <LogoutIcon size={15} />
                <span>Logout</span>
              </button>
            </>
          ) : (
            <button
              type="button"
              className="nav-signin-btn"
              onClick={() => {
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            >
              Sign In
            </button>
          )}
        </div>
      </div>
    </nav>
  );
};