import { useQuery } from "@tanstack/react-query";
import { useSupabase } from "@/contexts/SupabaseContext";

/**
 * Fetch skin problems - currently disabled for cakes database
 * Skin problems are specific to beauty products and don't apply to cakes
 */
export const useSkinProblemsWithProducts = (toolTitle = null) => {
  const { supabase } = useSupabase();

  return useQuery({
    queryKey: ["skin-problems-with-products", toolTitle],
    queryFn: async () => {
      // Cakes don't have skin problems - this feature is specific to beauty products
      return [];
    },
    enabled: !!supabase,
    staleTime: 1000 * 60 * 5, // 5 minutes cache
  });
};
