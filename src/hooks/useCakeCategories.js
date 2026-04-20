import { useEffect, useState } from 'react';
import { useSupabase } from '@/contexts/SupabaseContext';

export const useCakeCategories = () => {
  const { supabase } = useSupabase();
  const [categories, setCategories] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchCategories = async () => {
      if (!supabase) {
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);
        const { data, error: err } = await supabase
          .from('cake_categories')
          .select('*')
          .order('id', { ascending: true });

        if (err) throw err;

        setCategories(data || []);
      } catch (err) {
        console.error('Error fetching cake categories:', err);
        setError(err.message);
      } finally {
        setIsLoading(false);
      }
    };

    fetchCategories();
  }, [supabase]);

  return { categories, isLoading, error };
};
