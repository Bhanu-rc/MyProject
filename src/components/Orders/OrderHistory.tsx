import { useEffect, useState } from 'react';
import { Package, Calendar, MapPin, CreditCard, ChevronDown, X } from 'lucide-react';
import { supabase } from '../../lib/supabase';

interface OrderItem {
  id: string;
  product_id: string;
  quantity: number;
  price: number;
  product?: {
    name: string;
    image_url: string | null;
  };
}

interface Order {
  id: string;
  total_amount: number;
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  payment_status: 'pending' | 'completed' | 'failed';
  payment_method: string | null;
  shipping_address: string;
  created_at: string;
  updated_at: string;
}

interface OrderHistoryProps {
  userId: string;
}

export default function OrderHistory({ userId }: OrderHistoryProps) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [expandedOrder, setExpandedOrder] = useState<string | null>(null);
  const [orderItems, setOrderItems] = useState<Record<string, OrderItem[]>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadOrders();
  }, [userId]);

  const loadOrders = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('orders')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setOrders(data || []);
    } catch (error) {
      console.error('Error loading orders:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadOrderItems = async (orderId: string) => {
    if (orderItems[orderId]) return;

    try {
      const { data, error } = await supabase
        .from('order_items')
        .select(`
          id,
          product_id,
          quantity,
          price,
          products (
            name,
            image_url
          )
        `)
        .eq('order_id', orderId);

      if (error) throw error;

      const formattedItems = data?.map(item => ({
        id: item.id,
        product_id: item.product_id,
        quantity: item.quantity,
        price: item.price,
        product: {
          name: (item.products as any)?.name || '',
          image_url: (item.products as any)?.image_url || null,
        }
      })) || [];

      setOrderItems(prev => ({
        ...prev,
        [orderId]: formattedItems
      }));
    } catch (error) {
      console.error('Error loading order items:', error);
    }
  };

  const toggleOrder = (orderId: string) => {
    if (expandedOrder === orderId) {
      setExpandedOrder(null);
    } else {
      setExpandedOrder(orderId);
      loadOrderItems(orderId);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'processing': return 'bg-blue-100 text-blue-800';
      case 'shipped': return 'bg-purple-100 text-purple-800';
      case 'delivered': return 'bg-green-100 text-green-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getPaymentStatusColor = (status: string) => {
    return status === 'completed'
      ? 'bg-green-100 text-green-800'
      : status === 'pending'
      ? 'bg-yellow-100 text-yellow-800'
      : 'bg-red-100 text-red-800';
  };

  if (loading) {
    return (
      <div className="text-center py-12 text-gray-500">Loading your orders...</div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="text-6xl mb-4">📦</div>
        <h3 className="text-xl font-semibold text-gray-800 mb-2">No Orders Yet</h3>
        <p className="text-gray-600">Your orders will appear here once you start shopping</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {orders.map((order) => (
        <div
          key={order.id}
          className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-lg transition-shadow"
        >
          <button
            onClick={() => toggleOrder(order.id)}
            className="w-full p-6 hover:bg-gray-50 transition-colors text-left"
          >
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-4 mb-2">
                  <Package className="w-5 h-5 text-green-600" />
                  <h3 className="font-bold text-gray-800">Order #{order.id.slice(0, 8)}</h3>
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(order.status)}`}>
                    {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                  </span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-gray-600 mt-3">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4" />
                    {new Date(order.created_at).toLocaleDateString()}
                  </div>
                  <div className="flex items-center gap-2">
                    <CreditCard className="w-4 h-4" />
                    <span className={`px-2 py-0.5 rounded text-xs font-semibold ${getPaymentStatusColor(order.payment_status)}`}>
                      {order.payment_status === 'completed' ? 'Paid' : order.payment_status === 'pending' ? 'Pending' : 'Failed'}
                    </span>
                  </div>
                  <div className="text-right font-bold text-gray-800">
                    ₹{order.total_amount.toFixed(2)}
                  </div>
                </div>
              </div>
              <ChevronDown
                className={`w-5 h-5 text-gray-400 transition-transform ${
                  expandedOrder === order.id ? 'rotate-180' : ''
                }`}
              />
            </div>
          </button>

          {expandedOrder === order.id && (
            <div className="border-t bg-gray-50 p-6 space-y-4">
              <div>
                <h4 className="font-semibold text-gray-800 mb-3">Order Items</h4>
                <div className="space-y-3">
                  {orderItems[order.id]?.map((item) => (
                    <div key={item.id} className="flex gap-4 bg-white p-3 rounded-lg">
                      <div className="w-16 h-16 bg-green-50 rounded-lg flex items-center justify-center flex-shrink-0">
                        {item.product?.image_url ? (
                          <img
                            src={item.product.image_url}
                            alt={item.product.name}
                            className="w-full h-full object-cover rounded-lg"
                          />
                        ) : (
                          <span className="text-2xl">🌱</span>
                        )}
                      </div>
                      <div className="flex-1">
                        <h5 className="font-semibold text-gray-800">{item.product?.name}</h5>
                        <p className="text-sm text-gray-600">Qty: {item.quantity}</p>
                        <p className="font-bold text-green-600 mt-1">₹{(item.price * item.quantity).toFixed(2)}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="border-t pt-4">
                <h4 className="font-semibold text-gray-800 mb-2">Shipping Address</h4>
                <div className="flex gap-2 text-gray-700 text-sm">
                  <MapPin className="w-4 h-4 flex-shrink-0 mt-0.5 text-green-600" />
                  <p>{order.shipping_address}</p>
                </div>
              </div>

              <div className="border-t pt-4">
                <h4 className="font-semibold text-gray-800 mb-2">Payment Method</h4>
                <p className="text-sm text-gray-700">{order.payment_method || 'Not specified'}</p>
              </div>

              <div className="border-t pt-4 flex items-center justify-between">
                <span className="font-semibold text-gray-800">Order Total:</span>
                <span className="text-2xl font-bold text-green-600">₹{order.total_amount.toFixed(2)}</span>
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-sm text-gray-700">
                <p><strong>Last Updated:</strong> {new Date(order.updated_at).toLocaleString()}</p>
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
