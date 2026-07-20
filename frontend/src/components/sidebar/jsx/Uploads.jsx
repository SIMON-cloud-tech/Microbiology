// frontend/src/components/main/jsx/Uploads.jsx
import { useState, useEffect } from 'react';
import { FiPlus, FiX, FiUpload, FiTrash2 } from 'react-icons/fi';
import '../css/Uploads.css';

const Uploads = () => {
  const [uploads, setUploads] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [jobNumber, setJobNumber] = useState('');
  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(false);

  // ✅ Fetch all uploads (with token)
  const fetchUploads = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/uploads', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await res.json();
      setUploads(data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchUploads();
  }, []);

  const handleFiles = (fileList) => {
    const newImages = Array.from(fileList).map(file => ({
      file,
      preview: URL.createObjectURL(file),
      counts: {
        A: { d1: '', d2: '', d3: '', d4: '' },
        B: { d1: '', d2: '', d3: '', d4: '' },
        F: { d1: '', d2: '', d3: '', d4: '' }
      }
    }));
    setImages(prev => [...prev, ...newImages]);
  };

  const removeImage = (index) => {
    setImages(prev => prev.filter((_, i) => i !== index));
  };

  const updateCount = (imgIndex, alphabet, dilution, value) => {
    setImages(prev => {
      const updated = [...prev];
      updated[imgIndex].counts[alphabet][dilution] = value === '' ? '' : Number(value);
      return updated;
    });
  };

  // ✅ Submit form (with token)
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!jobNumber.trim()) return alert('Job number is required');
    if (images.length === 0) return alert('Please select at least one image');

    setLoading(true);
    const formData = new FormData();
    formData.append('jobNumber', jobNumber);
    const countsData = images.map(img => img.counts);
    formData.append('counts', JSON.stringify(countsData));
    images.forEach(img => {
      formData.append('images', img.file);
    });

    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/uploads', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
          // Do NOT set Content-Type – browser sets it for FormData
        },
        body: formData
      });
      if (!res.ok) throw new Error('Upload failed');
      const saved = await res.json();
      setUploads(prev => [...saved, ...prev]);
      setJobNumber('');
      setImages([]);
      setModalOpen(false);
    } catch (err) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  // ✅ Delete an upload (with token)
  const deleteUpload = async (id) => {
    if (!confirm('Delete this entry?')) return;
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/uploads/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (!res.ok) throw new Error('Delete failed');
      setUploads(prev => prev.filter(u => u._id !== id));
    } catch (err) {
      alert(err.message);
    }
  };

  const summarize = (uploads) => {
    const map = {};
    uploads.forEach(u => {
      const key = u.jobNumber;
      if (!map[key]) {
        map[key] = { A: { d1:0, d2:0, d3:0, d4:0 }, B: { d1:0, d2:0, d3:0, d4:0 }, F: { d1:0, d2:0, d3:0, d4:0 } };
      }
      ['A','B','F'].forEach(alpha => {
        ['d1','d2','d3','d4'].forEach(d => {
          map[key][alpha][d] += (u.counts[alpha]?.[d] || 0);
        });
      });
    });
    return map;
  };

  const summary = summarize(uploads);

  const renderCountInputs = (imgIndex, alphabet) => {
    const dilutions = ['d1', 'd2', 'd3', 'd4'];
    return dilutions.map(d => (
      <input
        key={d}
        type="number"
        min="0"
        step="1"
        placeholder={d.replace('d', '10⁻')}
        value={images[imgIndex].counts[alphabet][d] || ''}
        onChange={(e) => updateCount(imgIndex, alphabet, d, e.target.value)}
        className="count-input"
      />
    ));
  };

  return (
    <div className="uploads-container">
      <button className="fab" onClick={() => setModalOpen(true)}>
        <FiPlus size={24} />
      </button>

      {modalOpen && (
        <div className="modal-overlay" onClick={() => setModalOpen(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setModalOpen(false)}><FiX /></button>
            <h2>New Upload</h2>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Job Number</label>
                <input
                  type="text"
                  value={jobNumber}
                  onChange={(e) => setJobNumber(e.target.value)}
                  placeholder="e.g., JOB-2024-001"
                  required
                />
              </div>

              <div className="form-group">
                <label>Images</label>
                <div className="dropzone" onDrop={(e) => { e.preventDefault(); handleFiles(e.dataTransfer.files); }} onDragOver={(e) => e.preventDefault()}>
                  <p>Drag & drop images here, or click to select</p>
                  <input type="file" multiple accept="image/*" onChange={(e) => handleFiles(e.target.files)} style={{ display: 'none' }} id="fileInput" />
                  <label htmlFor="fileInput" className="file-label"><FiUpload /> Choose Files</label>
                </div>
              </div>

              {images.length > 0 && (
                <div className="preview-grid">
                  {images.map((img, idx) => (
                    <div key={idx} className="preview-card">
                      <img src={img.preview} alt="preview" />
                      <button className="remove-img" onClick={() => removeImage(idx)}><FiX /></button>
                      <div className="counts-section">
                        <div className="alpha-group">
                          <span>A</span>
                          {renderCountInputs(idx, 'A')}
                        </div>
                        <div className="alpha-group">
                          <span>B</span>
                          {renderCountInputs(idx, 'B')}
                        </div>
                        <div className="alpha-group">
                          <span>F</span>
                          {renderCountInputs(idx, 'F')}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <button type="submit" disabled={loading} className="submit-btn">
                {loading ? 'Uploading...' : 'Upload'}
              </button>
            </form>
          </div>
        </div>
      )}

      <div className="cards-grid">
        {uploads.map(u => (
          <div key={u._id} className="upload-card">
            <button className="delete-btn" onClick={() => deleteUpload(u._id)}><FiTrash2 /></button>
            <img src={u.imageUrl} alt={u.jobNumber} />
            <div className="card-info">
              <h4>{u.jobNumber}</h4>
              <div className="card-counts">
                <span>A: 10⁻¹={u.counts.A.d1} 10⁻²={u.counts.A.d2} 10⁻³={u.counts.A.d3} 10⁻⁴={u.counts.A.d4}</span>
                <span>B: 10⁻¹={u.counts.B.d1} 10⁻²={u.counts.B.d2} 10⁻³={u.counts.B.d3} 10⁻⁴={u.counts.B.d4}</span>
                <span>F: 10⁻¹={u.counts.F.d1} 10⁻²={u.counts.F.d2} 10⁻³={u.counts.F.d3} 10⁻⁴={u.counts.F.d4}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="summary-tables">
        <h3>Summary</h3>
        {['A', 'B', 'F'].map(alpha => (
          <div key={alpha} className="summary-table">
            <h4>{alpha}</h4>
            <table>
              <thead>
                <tr>
                  <th>Job Number</th>
                  <th>10⁻¹</th>
                  <th>10⁻²</th>
                  <th>10⁻³</th>
                  <th>10⁻⁴</th>
                </tr>
              </thead>
              <tbody>
                {Object.entries(summary).map(([job, counts]) => (
                  <tr key={job}>
                    <td>{job}</td>
                    <td>{counts[alpha].d1}</td>
                    <td>{counts[alpha].d2}</td>
                    <td>{counts[alpha].d3}</td>
                    <td>{counts[alpha].d4}</td>
                  </tr>
                ))}
                {Object.keys(summary).length === 0 && (
                  <tr><td colSpan="5">No data</td></tr>
                )}
              </tbody>
            </table>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Uploads;