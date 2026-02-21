import { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import LoginPage from './components/Auth/LoginPage';
import Header from './components/Layout/Header';
import ProductList from './components/Shop/ProductList';
import ShoppingCart from './components/Shop/ShoppingCart';
import CheckoutPage from './components/Payment/CheckoutPage';
import PlantMonitorDashboard from './components/PlantMonitor/PlantMonitorDashboard';
import AdminDashboard from './components/Dashboard/AdminDashboard';
import OrderHistory from './components/Orders/OrderHistory';
import AIChatbot from './components/Chatbot/AIChatbot';
import { supabase } from './lib/supabase';

interface CartItem {
  id: string;
  product_id: string;
  quantity: number;
  product: {
    name: string;
    price: number;
  };
}

function AppContent() {
  const { user, loading } = useAuth();
  const [currentPage, setCurrentPage] = useState('home');
  const [cartOpen, setCartOpen] = useState(false);
  const [cartCount, setCartCount] = useState(0);
  const [checkoutItems, setCheckoutItems] = useState<CartItem[]>([]);
  const [checkoutTotal, setCheckoutTotal] = useState(0);
  const [showCheckout, setShowCheckout] = useState(false);
  const [cartRefresh, setCartRefresh] = useState(0);

  useEffect(() => {
    if (user) {
      loadCartCount();
    }
  }, [user, cartRefresh]);

  const loadCartCount = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('carts')
        .select('quantity')
        .eq('user_id', user.id);

      if (error) throw error;

      const total = data?.reduce((sum, item) => sum + item.quantity, 0) || 0;
      setCartCount(total);
    } catch (error) {
      console.error('Error loading cart count:', error);
    }
  };

  const handleCartUpdate = () => {
    setCartRefresh(prev => prev + 1);
  };

  const handleCheckout = (items: CartItem[], total: number) => {
    setCheckoutItems(items);
    setCheckoutTotal(total);
    setCartOpen(false);
    setShowCheckout(true);
  };

  const handleCheckoutSuccess = () => {
    setShowCheckout(false);
    setCheckoutItems([]);
    setCheckoutTotal(0);
    handleCartUpdate();
    setCurrentPage('dashboard');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">🌱</div>
          <p className="text-gray-600">Loading FarmHub...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <LoginPage onSuccess={() => {}} />;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header
        cartCount={cartCount}
        onCartClick={() => setCartOpen(true)}
        onNavigate={setCurrentPage}
        currentPage={currentPage}
      />

      <main>
        {currentPage === 'home' && (
          <ProductList userId={user.id} onCartUpdate={handleCartUpdate} />
        )}
        {currentPage === 'plant-monitor' && (
          <PlantMonitorDashboard userId={user.id} />
        )}
        {currentPage === 'dashboard' && (
          <AdminDashboard />
        )}
        {currentPage === 'orders' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <h1 className="text-3xl font-bold text-gray-800 mb-8">Your Orders</h1>
            <OrderHistory userId={user.id} />
          </div>
        )}
      </main>

      <ShoppingCart
        isOpen={cartOpen}
        onClose={() => setCartOpen(false)}
        userId={user.id}
        onCheckout={handleCheckout}
        refreshTrigger={cartRefresh}
      />

      {showCheckout && (
        <CheckoutPage
          items={checkoutItems}
          total={checkoutTotal}
          userId={user.id}
          onClose={() => setShowCheckout(false)}
          onSuccess={handleCheckoutSuccess}
        />
      )}

      <AIChatbot userId={user.id} />
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
