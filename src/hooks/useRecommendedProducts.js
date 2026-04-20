import { useQuery } from "@tanstack/react-query";
import { useSupabase } from "@/contexts/SupabaseContext";
import { getCakes } from "@/lib/cakeService";

export const useRecommendedProducts = (selectedProblem, selectedRoutine) => {
  const { supabase } = useSupabase();

  return useQuery({
    queryKey: ["recommended-products", selectedProblem, selectedRoutine],
    queryFn: async () => {
      if (!supabase) {
        return [];
      }

      // Fetch cakes instead of beauty products
      // Note: Cakes don't have skin problems or routine types, so we return all available cakes
      const cakes = await getCakes({ available: true });

      // Shuffle cakes for variety and limit to 12
      const shuffled = cakes
        .sort(() => Math.random() - 0.5)
        .slice(0, 12);

      return shuffled;
    },
    enabled: !!supabase,
  });
};
