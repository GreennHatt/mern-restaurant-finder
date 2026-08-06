import { useAuth } from '../context/AuthContext';

export default function Dashboard() {
  const { user } = useAuth();

  return (
    <div className="page">
      <h1>Dashboard</h1>
      <p>Welcome back, {user?.name || user?.email}.</p>
      <p>
        Head to <strong>Add Restaurant</strong> in the nav bar to create a listing,
        then upload a photo for it from its detail page.
      </p>
    </div>
  );
}
