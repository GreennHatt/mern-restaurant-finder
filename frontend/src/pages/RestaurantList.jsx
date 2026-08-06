import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useRestaurants } from '../hooks/useRestaurants';
import { getCategories } from '../api/categories';
import { resolveImageUrl } from '../config';

export default function RestaurantList() {
  const [filters, setFilters] = useState({ q: '', category: '', minRating: '', page: 1 });
  const [categories, setCategories] = useState([]);
  const { restaurants, pagination, error, loading } = useRestaurants(filters);

  useEffect(() => {
    getCategories()
      .then((res) => setCategories(res.data.data))
      .catch(() => setCategories([]));
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    setFilters((f) => ({ ...f, page: 1 }));
  };

  return (
    <div className="page">
      <h1>Restaurants</h1>

      <form className="search-bar" onSubmit={handleSearch}>
        <input
          type="text"
          placeholder="Search restaurants..."
          value={filters.q}
          onChange={(e) => setFilters((f) => ({ ...f, q: e.target.value }))}
        />
        <select
          value={filters.category}
          onChange={(e) => setFilters((f) => ({ ...f, category: e.target.value, page: 1 }))}
        >
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c._id} value={c._id}>{c.name}</option>
          ))}
        </select>
        <select
          value={filters.minRating}
          onChange={(e) => setFilters((f) => ({ ...f, minRating: e.target.value, page: 1 }))}
        >
          <option value="">Any rating</option>
          <option value="3">3+ stars</option>
          <option value="4">4+ stars</option>
        </select>
        <button type="submit">Search</button>
      </form>

      {loading && <p className="page-status">Loading...</p>}
      {error && <p className="form-error">{error}</p>}

      {!loading && !error && (
        <>
          {restaurants.length === 0 ? (
            <p>No restaurants found. Try running the backend seed script, or adjust your filters.</p>
          ) : (
            <ul className="restaurant-list">
              {restaurants.map((r) => (
                <li key={r._id} className="restaurant-card">
                  {r.imageUrl && (
                    <img src={resolveImageUrl(r.imageUrl)} alt={r.name} className="restaurant-thumb" />
                  )}
                  <div>
                    <h3><Link to={`/restaurants/${r._id}`}>{r.name}</Link></h3>
                    {r.address && <p>{r.address}</p>}
                    {r.category?.name && <span className="tag">{r.category.name}</span>}
                  </div>
                </li>
              ))}
            </ul>
          )}

          <div className="pagination">
            <button onClick={() => setFilters((f) => ({ ...f, page: f.page - 1 }))} disabled={filters.page === 1}>
              Previous
            </button>
            <span>Page {filters.page} of {pagination?.totalPages || 1}</span>
            <button
              onClick={() => setFilters((f) => ({ ...f, page: f.page + 1 }))}
              disabled={filters.page >= (pagination?.totalPages || 1)}
            >
              Next
            </button>
          </div>
        </>
      )}
    </div>
  );
}
