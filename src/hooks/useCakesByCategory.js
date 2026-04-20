import { useQuery } from '@tanstack/react-query';
import { useSupabase } from '@/contexts/SupabaseContext';

export const useCakesByCategory = (categoryId = null) => {
  const { supabase } = useSupabase();

  const { data: cakes = [], isLoading, error } = useQuery({
    queryKey: ['cakes', categoryId],
    queryFn: async () => {
      if (!supabase) {
        return [];
      }

      try {
        let query = supabase
          .from('cakes')
          .select('*');

        // Filter by category if provided
        if (categoryId) {
          query = query.eq('category_id', categoryId);
        }

        // Only show available cakes
        query = query.eq('available', true);

        const { data, error: err } = await query.order('id', { ascending: true });

        if (err) throw err;

        // Map cake data to app format
        const mappedCakes = (data || []).map(cake => ({
          id: cake.id,
          name: cake.name_en || cake.name_ar,
          name_ar: cake.name_ar,
          name_en: cake.name_en,
          description: cake.description,
          price: parseFloat(cake.base_price),
          base_price: parseFloat(cake.base_price),
          image: cake.image,
          image_url: cake.image,
          available: cake.available,
          max_quantity: cake.max_quantity || 6,
          category_id: cake.category_id,
          type: 'cake',
        }));

        return mappedCakes;
      } catch (err) {
        console.error('Error fetching cakes by category:', err);
        throw err;
      }
    },
    enabled: !!supabase,
    staleTime: 1000 * 60 * 5, // 5 minutes
    gcTime: 1000 * 60 * 10, // 10 minutes (formerly cacheTime)
  });

  return { cakes, isLoading, error };
};
