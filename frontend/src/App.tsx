// 📁 src/App.tsx
import { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useParams } from 'react-router-dom'; 
import { Navbar } from './components/Navbar';
import { Login } from './components/Login'; 
import { Register } from './components/Register'; 
import { Home } from './components/Home'; 
import { ProductDetails } from './components/ProductDetails'; 
import { useAuth } from './context/AuthContext'; 
import { Profile } from './components/Profile';
import { Cart } from './components/Cart'; 
import { AdminPanel } from './components/AdminPanel'; 
import { ChatPage } from './components/ChatPage';
import { fetchProducts, type Product } from './services/api';
import { findCategoryValue } from './categoryOptions';

const AdminRouteProtection = ({ children }: { children: React.JSX.Element }) => {
  const { user, isAuthenticated } = useAuth();
  
  if (!isAuthenticated || user?.role !== 'Admin') {
    return <Navigate to="/" replace />;
  }
  
  return children;
};

type HomeRouteProps = {
  products: Product[];
  loading: boolean;
  error: string | null;
  setSelectedCategory: (category: string) => void;
  setSelectedSubcategory: (subcategory: string) => void;
};

const HomeRoute = ({
  products,
  loading,
  error,
  setSelectedCategory,
  setSelectedSubcategory
}: HomeRouteProps) => {
  const { category, subcategory } = useParams();
  const selectedCategory = category ? findCategoryValue(category) : 'All';
  const selectedSubcategory = subcategory ? findCategoryValue(subcategory) : 'All';

  useEffect(() => {
    setSelectedCategory(selectedCategory || 'All');
    setSelectedSubcategory(selectedSubcategory || 'All');
  }, [selectedCategory, selectedSubcategory, setSelectedCategory, setSelectedSubcategory]);

  return (
    <Home
      products={products}
      loading={loading}
      error={error}
      selectedCategory={selectedCategory || 'All'}
      selectedSubcategory={selectedSubcategory || 'All'}
      setSelectedCategory={setSelectedCategory}
      setSelectedSubcategory={setSelectedSubcategory}
    />
  );
};

function App() {
  const [authView, setAuthView] = useState<'login' | 'register'>('login');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedSubcategory, setSelectedSubcategory] = useState<string>('All');
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoadingProducts, setIsLoadingProducts] = useState<boolean>(true);
  const [productsError, setProductsError] = useState<string | null>(null);
  const { isAuthenticated, isLoading: isAuthLoading } = useAuth();

  useEffect(() => {
    let isMounted = true;

    fetchProducts()
      .then((data) => {
        if (isMounted) {
          setProducts(data);
          setIsLoadingProducts(false);
        }
      })
      .catch(() => {
        if (isMounted) {
          setProductsError('Could not connect to the backend API.');
          setIsLoadingProducts(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  if (isAuthLoading) {
    return (
      <div style={{ padding: '20px', fontFamily: 'sans-serif', backgroundColor: '#121212', color: '#fff', height: '100vh', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
        Initializing security...
      </div>
    );
  }

  // 🟩 CASE 1: USER IS NOT LOGGED IN (Wrapped in BrowserRouter so Navbar never crashes)
  if (!isAuthenticated) {
    return (
      <BrowserRouter>
        <div style={{ backgroundColor: '#121212', minHeight: '100vh', color: '#fff', fontFamily: 'sans-serif' }}>
          <Navbar products={products} selectedCategory={selectedCategory} setSelectedCategory={setSelectedCategory} selectedSubcategory={selectedSubcategory} setSelectedSubcategory={setSelectedSubcategory} />
          <div style={{ paddingTop: '40px' }}>
            {authView === 'login' ? (
              <div>
                <Login />
                <p style={{ textAlign: 'center', marginTop: '15px', color: '#aaa' }}>
                  <button onClick={() => setAuthView('register')} style={{ background: 'none', border: 'none', color: '#0284c7', textDecoration: 'underline', cursor: 'pointer' }}>
                    Create an account here
                  </button>
                </p>
              </div>
            ) : (
              <div>
                <Register onSwitchToLogin={() => setAuthView('login')} />
                <p style={{ textAlign: 'center', marginTop: '15px', color: '#aaa' }}>
                  <button onClick={() => setAuthView('login')} style={{ background: 'none', border: 'none', color: '#0284c7', textDecoration: 'underline', cursor: 'pointer' }}>
                    Sign into your profile
                  </button>
                </p>
              </div>
            )}
          </div>
        </div>
      </BrowserRouter>
    );
  }

  // 🟩 CASE 2: USER IS LOGGED IN
  return (
    <BrowserRouter>
      <div style={{ backgroundColor: '#121212', minHeight: '100vh', width: '100%' }}>
        <Navbar products={products} selectedCategory={selectedCategory} setSelectedCategory={setSelectedCategory} selectedSubcategory={selectedSubcategory} setSelectedSubcategory={setSelectedSubcategory} /> 
        <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '40px 20px', width: '100%', boxSizing: 'border-box' }}>
          
          <Routes>
            <Route path="/category/:category/:subcategory" element={<HomeRoute products={products} loading={isLoadingProducts} error={productsError} setSelectedCategory={setSelectedCategory} setSelectedSubcategory={setSelectedSubcategory} />} />
            <Route path="/category/:category" element={<HomeRoute products={products} loading={isLoadingProducts} error={productsError} setSelectedCategory={setSelectedCategory} setSelectedSubcategory={setSelectedSubcategory} />} />
            <Route path="/" element={<HomeRoute products={products} loading={isLoadingProducts} error={productsError} setSelectedCategory={setSelectedCategory} setSelectedSubcategory={setSelectedSubcategory} />} />
            <Route path="/product/:id" element={<ProductDetails />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/cart" element={<Cart />} /> 
            <Route path="/chat" element={<ChatPage />} />
            <Route 
              path="/admin" 
              element={<AdminRouteProtection><AdminPanel /></AdminRouteProtection>} 
            />
          </Routes>

        </div>
      </div>
    </BrowserRouter>
  );
}

export default App;