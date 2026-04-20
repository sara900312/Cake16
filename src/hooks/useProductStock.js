import { useQuery } from "@tanstack/react-query";
import { useSupabase } from "@/contexts/SupabaseContext";

export const useProductStock = (productId) => {
  const { supabase } = useSupabase();

  return useQuery({
    queryKey: ["product-stock", productId],
    queryFn: async () => {
      if (!productId || !supabase) {
        return {
          id: productId,
          stock: 6, // cakes have default max_quantity of 6
          available: 6,
          inStock: true,
        };
      }

      const { data, error } = await supabase
        .from("cakes")
        .select("id, max_quantity, available")
        .eq("id", productId)
        .single();

      if (error) {
        console.error(`Error fetching cake ${productId}:`, error);
        return {
          id: productId,
          stock: 6,
          available: 6,
          inStock: true,
        };
      }

      if (!data) {
        return {
          id: productId,
          stock: 6,
          available: 6,
          inStock: true,
        };
      }

      const available = data.available ? (data.max_quantity || 6) : 0;

      return {
        id: data.id,
        stock: data.max_quantity || 6,
        available,
        inStock: data.available && available > 0,
      };
    },
    enabled: !!productId && !!supabase,
    staleTime: 1000 * 60 * 2, // 2 minutes
  });
};

/**
 * Batch stock check for multiple cakes
 */
export const useProductsStock = (productIds = []) => {
  const { supabase } = useSupabase();

  return useQuery({
    queryKey: ["products-stock", productIds],
    queryFn: async () => {
      if (!productIds || productIds.length === 0 || !supabase) {
        return {};
      }

      const { data, error } = await supabase
        .from("cakes")
        .select("id, max_quantity, available")
        .in("id", productIds);

      if (error) {
        console.error("Error fetching stock for cakes:", error);
        return {};
      }

      const stockMap = {};
      (data || []).forEach((cake) => {
        const available = cake.available ? (cake.max_quantity || 6) : 0;
        stockMap[cake.id] = {
          id: cake.id,
          stock: cake.max_quantity || 6,
          available,
          inStock: cake.available && available > 0,
        };
      });

      return stockMap;
    },
    enabled: !!productIds && productIds.length > 0 && !!supabase,
    staleTime: 1000 * 60 * 2, // 2 minutes
  });
};
