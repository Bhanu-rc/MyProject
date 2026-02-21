import { Sprout, ShoppingCart, User, LogOut, LayoutDashboard, Leaf } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

interface HeaderProps {
  cartCount: number;
  onCartClick: () => void;
  onNavigate: (page: string) => void;
  currentPage: string;
}

export default function Header({ cartCount, onCartClick, onNavigate, currentPage }: HeaderProps) {
  const { user, signOut } = useAuth();

  return (
    <header className="bg-white shadow-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center cursor-pointer" onClick={() => onNavigate('home')}>
            <div className="bg-green-600 p-2 rounded-lg">
              <Sprout className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-gray-800 ml-2">FarmHub</h1>
          </div>

          <nav className="hidden md:flex space-x-8">
            <button
              onClick={() => onNavigate('home')}
              className={`font-medium transition-colors ${
                currentPage === 'home' ? 'text-green-600' : 'text-gray-600 hover:text-green-600'
              }`}
            >
              Shop
            </button>
            <button
              onClick={() => onNavigate('plant-monitor')}
              className={`font-medium transition-colors flex items-center gap-1 ${
                currentPage === 'plant-monitor' ? 'text-green-600' : 'text-gray-600 hover:text-green-600'
              }`}
            >
              <Leaf className="w-4 h-4" />
              Plant Monitor
            </button>
            <button
              onClick={() => onNavigate('orders')}
              className={`font-medium transition-colors ${
                currentPage === 'orders' ? 'text-green-600' : 'text-gray-600 hover:text-green-600'
              }`}
            >
              My Orders
            </button>
            <button
              onClick={() => onNavigate('dashboard')}
              className={`font-medium transition-colors flex items-center gap-1 ${
                currentPage === 'dashboard' ? 'text-green-600' : 'text-gray-600 hover:text-green-600'
              }`}
            >
              <LayoutDashboard className="w-4 h-4" />
              Dashboard
            </button>
          </nav>

          <div className="flex items-center space-x-4">
            <button
              onClick={onCartClick}
              className="relative p-2 text-gray-600 hover:text-green-600 transition-colors"
            >
              <ShoppingCart className="w-6 h-6" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-green-600 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </button>

            <div className="flex items-center space-x-2">
              <div className="flex items-center space-x-2 px-3 py-1 bg-green-50 rounded-lg">
                <User className="w-4 h-4 text-green-600" />
                <span className="text-sm font-medium text-gray-700">{user?.email}</span>
              </div>
              <button
                onClick={() => signOut()}
                className="p-2 text-gray-600 hover:text-red-600 transition-colors"
                title="Sign out"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
