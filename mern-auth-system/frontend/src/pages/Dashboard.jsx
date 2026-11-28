import { useEffect, useState } from 'react';
import api from '../api/axiosInstance';
import { useAuth } from '../context/AuthContext';

export default function Dashboard() {
  const [profile, setProfile] = useState(null);
  const { logout } = useAuth();

  useEffect(() => {
    api.get('/user/profile')
      .then((res) => setProfile(res.data.user))
      .catch((err) => console.error(err));
  }, []);

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>User Dashboard</h1>
          <p className="page-subtitle">Your account at a glance.</p>
        </div>
        <button type="button" className="btn btn-ghost" onClick={logout}>Sign out</button>
      </div>

      {profile ? (
        <section className="card profile-card">
          <div className="profile-head">
            <div className="avatar" aria-hidden="true">
              {profile.username?.charAt(0).toUpperCase() || '?'}
            </div>
            <div>
              <h2>Welcome back, {profile.username}!</h2>
              <span className={`role-badge role-${profile.role}`}>{profile.role}</span>
            </div>
          </div>

          <dl className="profile-grid">
            <div className="meta-item">
              <dt>Username</dt>
              <dd>{profile.username}</dd>
            </div>
            <div className="meta-item">
              <dt>Email</dt>
              <dd>{profile.email}</dd>
            </div>
            <div className="meta-item">
              <dt>Assigned role</dt>
              <dd>{profile.role}</dd>
            </div>
          </dl>
        </section>
      ) : (
        <div className="card empty-state">
          <span className="spinner" aria-hidden="true" />
          <p>Loading profile details...</p>
        </div>
      )}
    </div>
  );
}
