
import { supabase } from './supabase';

export interface RestaurantInfo {
  id: number;
  restaurant_name: string;
  tagline: string;
  phone: string;
  whatsapp: string;
  email: string;
  address: string;
  hours: string;
  about: string;
  instagram: string;
  facebook: string;
  updated_at: string;
  isOpen: boolean;
}

export const getRestaurantInfo = async (): Promise<RestaurantInfo | null> => {
  const { data, error } = await supabase
    .from('restaurant_settings')
    .select('*')
    .limit(1)
    .single();

  if (error) {
    console.error('Failed to load restaurant settings:', error);
    return null;
  }

  return data as RestaurantInfo;
};