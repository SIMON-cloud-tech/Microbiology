// frontend/src/components/main/jsx/Storage.jsx
import { useState, useEffect } from 'react';
import { FiArchive, FiRefreshCw, FiTrash2, FiFolder, FiTrash } from 'react-icons/fi';
import '../css/Storage.css';

const Storage = () => {
  const [status, setStatus] = useState({ uploads: 0, dump: 0 });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const fetchStatus = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/storage/status', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      setStatus(data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchStatus();
  }, []);

  const handleAction = async (endpoint, actionName) => {
    if (!confirm(`Are you sure you want to ${actionName}?`)) return;
    setLoading(true);
    setMessage('');
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/storage/${endpoint}`, {
        method: endpoint === 'empty-trash' ? 'DELETE' : 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      setMessage(`✅ ${data.message}`);
      fetchStatus();
    } catch (err) {
      setMessage(`❌ Error: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="storage-container">
      <h2>Storage Manager</h2>

      <div className="storage-stats">
        <div className="stat-card">
          <FiFolder size={24} />
          <span>{status.uploads} files</span>
          <label>Active (uploads)</label>
        </div>
        <div className="stat-card">
          <FiTrash size={24} />
          <span>{status.dump} files</span>
          <label>Archived (dump)</label>
        </div>
      </div>

      {message && <p className="storage-message">{message}</p>}

      <div className="storage-actions">
        <button 
          className="btn-archive" 
          onClick={() => handleAction('archive', 'move all files to trash')}
          disabled={loading || status.uploads === 0}
        >
          <FiArchive /> Archive All
        </button>

        <button 
          className="btn-restore" 
          onClick={() => handleAction('restore', 'restore all files')}
          disabled={loading || status.dump === 0}
        >
          <FiRefreshCw /> Restore All
        </button>

        <button 
          className="btn-delete" 
          onClick={() => handleAction('empty-trash', 'permanently delete all files in trash')}
          disabled={loading || status.dump === 0}
        >
          <FiTrash2 /> Empty Trash
        </button>
      </div>

      <p className="storage-note">
        <strong>Archive:</strong> Moves all files from <code>uploads/</code> to <code>dump/</code> (soft delete).<br/>
        <strong>Restore:</strong> Moves all files from <code>dump/</code> back to <code>uploads/</code>.<br/>
        <strong>Empty Trash:</strong> Permanently deletes all files in <code>dump/</code> (cannot be undone).
      </p>
    </div>
  );
};

export default Storage;