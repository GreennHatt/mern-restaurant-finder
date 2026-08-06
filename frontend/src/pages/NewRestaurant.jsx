import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createRestaurant } from '../api/restaurants';

export default function NewRestaurant() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', description: '', address: '', price: '' });
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const res = await createRestaurant({ ...form, price: Number(form.price) || 0 });
      navigate(`/restaurants/${res.data.data._id}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create restaurant');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <form className="auth-form" onSubmit={handleSubmit}>
        <h1>Add a restaurant</h1>

        <label htmlFor="name">Name</label>
        <input id="name" name="name" value={form.name} onChange={handleChange} required />

        <label htmlFor="address">Address</label>
        <input id="address" name="address" value={form.address} onChange={handleChange} />

        <label htmlFor="description">Description</label>
        <input id="description" name="description" value={form.description} onChange={handleChange} />

        <label htmlFor="price">Price level (0-3)</label>
        <input id="price" name="price" type="number" min="0" max="3" value={form.price} onChange={handleChange} />

        {error && <p className="form-error">{error}</p>}

        <button type="submit" disabled={submitting}>{submitting ? 'Creating...' : 'Create restaurant'}</button>
      </form>
    </div>
  );
}
