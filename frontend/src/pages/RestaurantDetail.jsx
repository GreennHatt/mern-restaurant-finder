import { useState, useEffect, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import { getRestaurantById, uploadRestaurantImage } from '../api/restaurants';
import { getProducts, createProduct } from '../api/products';
import { useAuth } from '../context/AuthContext';
import ImageUploader from '../components/ImageUploader';
import { resolveImageUrl } from '../config';

export default function RestaurantDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const [restaurant, setRestaurant] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [newProduct, setNewProduct] = useState({ name: '', price: '', description: '' });
  const [productError, setProductError] = useState(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [restaurantRes, productsRes] = await Promise.all([
        getRestaurantById(id),
        getProducts({ restaurant: id })
      ]);
      setRestaurant(restaurantRes.data.data);
      setProducts(productsRes.data.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load restaurant');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const isOwner = user && restaurant && (user._id === restaurant.owner || user.role === 'admin');

  const handleImageUpload = async (file) => {
    const res = await uploadRestaurantImage(id, file);
    setRestaurant(res.data.data);
  };

  const handleAddProduct = async (e) => {
    e.preventDefault();
    setProductError(null);
    try {
      const res = await createProduct({
        name: newProduct.name,
        price: Number(newProduct.price),
        description: newProduct.description,
        restaurant: id
      });
      setProducts((prev) => [...prev, res.data.data]);
      setNewProduct({ name: '', price: '', description: '' });
    } catch (err) {
      setProductError(err.response?.data?.message || 'Failed to add product');
    }
  };

  if (loading) return <p className="page-status">Loading restaurant...</p>;
  if (error) return <p className="form-error">{error}</p>;
  if (!restaurant) return null;

  return (
    <div className="page">
      <h1>{restaurant.name}</h1>
      {restaurant.category?.name && <span className="tag">{restaurant.category.name}</span>}
      {restaurant.address && <p>{restaurant.address}</p>}
      {restaurant.description && <p>{restaurant.description}</p>}

      {restaurant.imageUrl && (
        <img src={resolveImageUrl(restaurant.imageUrl)} alt={restaurant.name} className="restaurant-hero" />
      )}

      {isOwner && (
        <div className="section">
          <h2>Update photo</h2>
          <ImageUploader onUpload={handleImageUpload} currentImageUrl={resolveImageUrl(restaurant.imageUrl)} />
        </div>
      )}

      <div className="section">
        <h2>Menu</h2>
        {products.length === 0 ? (
          <p>No products yet.</p>
        ) : (
          <ul className="product-list">
            {products.map((p) => (
              <li key={p._id} className="product-card">
                <strong>{p.name}</strong> — ${p.price}
                {p.description && <p>{p.description}</p>}
              </li>
            ))}
          </ul>
        )}
      </div>

      {isOwner && (
        <div className="section">
          <h2>Add a product</h2>
          <form className="inline-form" onSubmit={handleAddProduct}>
            <input
              type="text"
              placeholder="Product name"
              value={newProduct.name}
              onChange={(e) => setNewProduct((p) => ({ ...p, name: e.target.value }))}
              required
            />
            <input
              type="number"
              step="0.01"
              placeholder="Price"
              value={newProduct.price}
              onChange={(e) => setNewProduct((p) => ({ ...p, price: e.target.value }))}
              required
            />
            <input
              type="text"
              placeholder="Description (optional)"
              value={newProduct.description}
              onChange={(e) => setNewProduct((p) => ({ ...p, description: e.target.value }))}
            />
            <button type="submit">Add</button>
          </form>
          {productError && <p className="form-error">{productError}</p>}
        </div>
      )}
    </div>
  );
}
