// frontend/src/components/main/jsx/Settings.jsx
import { useState, useEffect } from 'react';
import { FiSave, FiUpload } from 'react-icons/fi';
import '../css/Settings.css';

const Settings = () => {
  const [profile, setProfile] = useState({
    companyName: '',
    username: '',
    password: '',
    logo: ''
  });
  const [loading, setLoading] = useState(false);
  const [logoFile, setLogoFile] = useState(null);
  const [logoPreview, setLogoPreview] = useState('');
  const [message, setMessage] = useState('');

  // ✅ Fetch current profile (with token)
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await fetch('/api/profile', {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        const data = await res.json();
        setProfile(data);
        setLogoPreview(data.logo);
      } catch (err) {
        console.error(err);
      }
    };
    fetchProfile();
  }, []);

  // Handle form input changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    setProfile(prev => ({ ...prev, [name]: value }));
  };

  // Handle logo file selection
  const handleLogoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setLogoFile(file);
      setLogoPreview(URL.createObjectURL(file));
    }
  };

  // ✅ Submit form (with token)
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    const formData = new FormData();
    formData.append('companyName', profile.companyName);
    formData.append('username', profile.username);
    formData.append('password', profile.password);
    if (logoFile) {
      formData.append('logo', logoFile);
    }

    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/profile', {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      });
      
      if (!res.ok) throw new Error('Update failed');
      const updated = await res.json();
      setProfile(updated);
      setLogoPreview(updated.logo);
      setLogoFile(null);
      setMessage('✅ Profile updated successfully!');
    } catch (err) {
      setMessage('❌ Error: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="settings-container">
      <div className="settings-left">
        <h2>Company Settings</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Company Name</label>
            <input
              type="text"
              name="companyName"
              value={profile.companyName}
              onChange={handleChange}
              placeholder="Enter company name"
            />
          </div>

          <div className="form-group">
            <label>Username</label>
            <input
              type="text"
              name="username"
              value={profile.username}
              onChange={handleChange}
              placeholder="Enter username"
            />
          </div>

          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              name="password"
              value={profile.password}
              onChange={handleChange}
              placeholder="Enter new password"
            />
          </div>

          <div className="form-group">
            <label>Company Logo</label>
            <div className="logo-upload">
              <input
                type="file"
                accept="image/*"
                onChange={handleLogoChange}
                id="logoInput"
                style={{ display: 'none' }}
              />
              <label htmlFor="logoInput" className="upload-label">
                <FiUpload /> Choose Logo
              </label>
              {logoFile && <span className="file-name">{logoFile.name}</span>}
            </div>
          </div>

          <button type="submit" disabled={loading} className="save-btn">
            <FiSave /> {loading ? 'Saving...' : 'Save Changes'}
          </button>
          {message && <p className="message">{message}</p>}
        </form>
      </div>

      <div className="settings-right">
        <div className="preview-card">
          <h3>Preview</h3>
          <div className="preview-logo">
            {logoPreview ? (
              <img src={logoPreview} alt="Company Logo" />
            ) : (
              <div className="no-logo">No Logo</div>
            )}
          </div>
          <div className="preview-name">
            <strong>{profile.companyName || 'Company Name'}</strong>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;