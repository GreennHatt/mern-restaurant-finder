import { useState, useEffect } from 'react';
import { getRestaurants } from '../api/restaurants';

export function useRestaurants(params) {
  const [restaurants, setRestaurants] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function fetchData() {
      setLoading(true);
      setError(null);
      try {
        const res = await getRestaurants(params);
        if (!cancelled) {
          setRestaurants(res.data.data);
          setPagination(res.data.pagination);
        }
      } catch (err) {
        if (!cancelled) setError(err.response?.data?.message || 'Failed to load restaurants');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    fetchData();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(params)]);

  return { restaurants, pagination, error, loading };
}
