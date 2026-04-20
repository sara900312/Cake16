import { useQuery } from "@tanstack/react-query";
import { useSupabase } from "@/contexts/SupabaseContext";

export const useRoutineTypes = (selectedProblem) => {
  const { supabase } = useSupabase();

  return useQuery({
    queryKey: ["routine-types", selectedProblem],
    queryFn: async () => {
      // Cakes don't have routine types - this feature is specific to beauty products
      return [];
    },
    enabled: !!selectedProblem && !!supabase,
  });
};
