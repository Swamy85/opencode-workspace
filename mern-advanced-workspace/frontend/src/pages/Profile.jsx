import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/ui/Button';

export default function Profile() {
  const { user, logout, updateProfile } = useAuth();
  const navigate = useNavigate();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    bio: user?.bio || '',
    avatar: user?.avatar || '',
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const onChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      await updateProfile(formData);
      setMessage('Profile updated successfully');
      setIsEditing(false);
    } catch (err) {
      setMessage(err.response?.data?.message || 'Update failed');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  if (!user) {
    return (
      <div className="auth-container">
        <div className="auth-card">
          <p>Please login to view profile</p>
          <Button onClick={() => navigate('/login')}>Login</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="profile-container">
      <div className="profile-card">
        <div className="profile-header">
          <h1>Profile</h1>
          <div className="profile-actions">
            <Button size="sm" onClick={() => navigate('/')}>Back to Dashboard</Button>
            <Button size="sm" variant="secondary" onClick={handleLogout}>Logout</Button>
          </div>
        </div>

        <div className="profile-avatar-section">
          <img src={user.avatar} alt={user.name} className="profile-avatar" />
          {isEditing && (
            <div className="form-group" style={{ marginTop: '1rem', width: '100%', maxWidth: '400px' }}>
              <label htmlFor="avatar">Avatar URL</label>
              <input
                type="url"
                id="avatar"
                name="avatar"
                value={formData.avatar}
                onChange={onChange}
              />
            </div>
          )}
        </div>

        {message && <div className="profile-message">{message}</div>}

        {!isEditing ? (
          <div className="profile-info">
            <div className="profile-field">
              <label>Name</label>
              <p>{user.name}</p>
            </div>
            <div className="profile-field">
              <label>Email</label>
              <p>{user.email}</p>
            </div>
            <div className="profile-field">
              <label>Role</label>
              <p>{user.role}</p>
            </div>
            <div className="profile-field">
              <label>Bio</label>
              <p>{user.bio || 'No bio added yet'}</p>
            </div>
            <div className="profile-field">
              <label>Member since</label>
              <p>{new Date(user.createdAt).toLocaleDateString()}</p>
            </div>
            <Button onClick={() => setIsEditing(true)} className="profile-edit-btn">
              Edit Profile
            </Button>
          </div>
        ) : (
          <form onSubmit={onSubmit} className="profile-form">
            <div className="form-group">
              <label htmlFor="name">Name</label>
              <input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={onChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="email">Email</label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={onChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="bio">Bio</label>
              <textarea
                id="bio"
                name="bio"
                value={formData.bio}
                onChange={onChange}
                rows="4"
                maxLength="200"
              />
              <small>{formData.bio.length}/200</small>
            </div>

            <div className="profile-form-actions">
              <Button type="submit" disabled={loading}>
                {loading ? 'Saving...' : 'Save Changes'}
              </Button>
              <Button type="button" variant="secondary" onClick={() => setIsEditing(false)}>
                Cancel
              </Button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
