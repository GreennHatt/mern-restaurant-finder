import { Link } from 'react-router-dom';

export default function Home() {
  return (
    <div className="page">
      <h1>Find My Restaurant</h1>
      <p>Search restaurants near you, browse categories, and manage your account.</p>
      <Link to="/restaurants" className="cta-button">Browse restaurants</Link>
    </div>
  );
}
