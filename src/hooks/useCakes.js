import { useQuery } from '@tanstack/react-query';
import { getCakes } from '../lib/cakeService';

export const useCakes = (filters = {}) => {
  const { data: cakes = [], isLoading, error } = useQuery({
    queryKey: ['cakes', filters],
    queryFn: () => getCakes(filters),
    staleTime: 1000 * 60 * 5, // 5 minutes
    gcTime: 1000 * 60 * 10, // 10 minutes (formerly cacheTime)
  });

  return { cakes, isLoading, error };
};
