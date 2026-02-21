import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          email: string;
          full_name: string;
          phone: string | null;
          address: string | null;
          role: 'customer' | 'admin';
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database['public']['Tables']['profiles']['Row'], 'created_at' | 'updated_at'>;
        Update: Partial<Database['public']['Tables']['profiles']['Insert']>;
      };
      products: {
        Row: {
          id: string;
          name: string;
          description: string;
          category: 'seeds' | 'plants' | 'tools' | 'fertilizers' | 'equipment';
          price: number;
          stock: number;
          image_url: string | null;
          created_at: string;
          updated_at: string;
        };
      };
      carts: {
        Row: {
          id: string;
          user_id: string;
          product_id: string;
          quantity: number;
          created_at: string;
        };
      };
      orders: {
        Row: {
          id: string;
          user_id: string;
          total_amount: number;
          status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
          payment_status: 'pending' | 'completed' | 'failed';
          payment_method: string | null;
          shipping_address: string;
          created_at: string;
          updated_at: string;
        };
      };
      plant_monitoring: {
        Row: {
          id: string;
          user_id: string;
          plant_name: string;
          plant_type: string;
          location: string | null;
          moisture_level: number | null;
          temperature: number | null;
          light_level: 'low' | 'medium' | 'high' | null;
          last_watered: string | null;
          notes: string | null;
          created_at: string;
          updated_at: string;
        };
      };
    };
  };
}
