// 📁 src/components/Home.tsx
import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import type { Product } from '../services/api';
import { toCategorySlug } from '../categoryOptions';
import { getProductCategory, normalizeSubcategory } from '../utils/productUtils';

// Decomposed high-level sections
import { PCDecompositionSection } from './PCDecompositionSection';
import { ProductCatalogGrid } from './home/ProductCatalogGrid';
import { FloatingBasket } from './home/FloatingBasket';
import { AgentDrawer } from './AgentDrawer';

interface HomeProps {
  products: Product[];
  loading: boolean;
  error: string | null;
  selectedCategory: string;
  selectedSubcategory?: string;
  setSelectedCategory: (category: string) => void;
  setSelectedSubcategory: (subcategory: string) => void;
}

export const Home = ({
  products,
  loading,
  error,
  selectedCategory,
  selectedSubcategory = 'All',
  setSelectedCategory,
  setSelectedSubcategory
}: HomeProps) => {
  const navigate = useNavigate();
  const { addToCart, searchQuery } = useCart();

  // Filter & UI interaction states
  const [isBasketPulse, setIsBasketPulse] = useState(false);
  const [sortBy, setSortBy] = useState('featured');
  const [maxPrice, setMaxPrice] = useState('');
  const [inStockOnly, setInStockOnly] = useState(false);

  const handleAddToCart = (product: Product) => {
    addToCart(product);
    setIsBasketPulse(true);
    window.setTimeout(() => setIsBasketPulse(false), 500);
  };

  // Filter and sort catalog products
  const filteredProducts = useMemo(() => {
    return products
      .filter((product) => {
        const searchText = searchQuery.toLowerCase();

        const matchesSearch =
          product.name.toLowerCase().includes(searchText) ||
          product.description?.toLowerCase().includes(searchText);

        const matchesCategory =
          selectedCategory === 'All' ||
          getProductCategory(product) === selectedCategory;

        const matchesSubcategory =
          selectedSubcategory === 'All' ||
          product.subcategory === selectedSubcategory ||
          (Boolean(product.subcategory) &&
            normalizeSubcategory(product.subcategory) ===
              normalizeSubcategory(selectedSubcategory)) ||
          (selectedSubcategory === 'CPUs' &&
            (product.name.toLowerCase().includes('cpu') ||
              product.name.toLowerCase().includes('processor')));

        const matchesPrice =
          maxPrice === '' || product.price <= Number(maxPrice);

        const matchesStock = !inStockOnly || product.stockQuantity > 0;

        return (
          matchesSearch &&
          matchesCategory &&
          matchesSubcategory &&
          matchesPrice &&
          matchesStock
        );
      })
      .sort((firstProduct, secondProduct) => {
        switch (sortBy) {
          case 'price-low':
            return firstProduct.price - secondProduct.price;

          case 'price-high':
            return secondProduct.price - firstProduct.price;

          case 'newest':
            return (
              new Date(secondProduct.createdAt).getTime() -
              new Date(firstProduct.createdAt).getTime()
            );

          default:
            return 0;
        }
      });
  }, [
    products,
    searchQuery,
    selectedCategory,
    selectedSubcategory,
    maxPrice,
    inStockOnly,
    sortBy
  ]);

  if (loading)
    return <div style={{ padding: '20px', color: '#fff' }}>Loading store items...</div>;
  if (error)
    return <div style={{ padding: '20px', color: 'red' }}>{error}</div>;

  return (
    <>
      <style>{`
        @keyframes basketShake {
          0% { transform: translateX(0); }
          20% { transform: translateX(-4px); }
          40% { transform: translateX(4px); }
          60% { transform: translateX(-4px); }
          80% { transform: translateX(4px); }
          100% { transform: translateX(0); }
        }
      `}</style>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr',
          gap: '40px',
          marginTop: '20px',
          position: 'relative'
        }}
      >
        {/* 1. HERO & INTERACTIVE 3D PC DECOMPOSITION */}
        {selectedCategory === 'All' && (
          <PCDecompositionSection
            products={products}
            onSelectCategory={(category, subcategory) => {
              setSelectedCategory(category);
              if (subcategory && subcategory !== 'All') {
                setSelectedSubcategory(subcategory);
                navigate(
                  `/category/${toCategorySlug(category)}/${toCategorySlug(subcategory)}`
                );
              } else {
                setSelectedSubcategory('All');
                navigate(`/category/${toCategorySlug(category)}`);
              }
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {/* 2. PRODUCT CATALOG GRID & FILTERS (When Category is Selected) */}
        {selectedCategory !== 'All' && (
          <section id="catalog">
            <ProductCatalogGrid
              selectedCategory={selectedCategory}
              selectedSubcategory={selectedSubcategory}
              filteredProducts={filteredProducts}
              searchQuery={searchQuery}
              sortBy={sortBy}
              setSortBy={setSortBy}
              maxPrice={maxPrice}
              setMaxPrice={setMaxPrice}
              inStockOnly={inStockOnly}
              setInStockOnly={setInStockOnly}
              onClearFilters={() => {
                setSortBy('featured');
                setMaxPrice('');
                setInStockOnly(false);
              }}
              onBackToAllCategories={() => {
                setSelectedCategory('All');
                setSelectedSubcategory('All');
                navigate('/');
              }}
              onAddToCart={handleAddToCart}
            />
          </section>
        )}

        {/* 3. FLOATING QUICK BASKET DOCK */}
        <FloatingBasket isBasketPulse={isBasketPulse} />
      </div>

      {/* 4. AI HARDWARE ARCHITECT DRAWER */}
      <AgentDrawer />
    </>
  );
};