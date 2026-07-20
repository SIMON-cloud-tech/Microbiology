// Dashboard.jsx
import { useState, useEffect } from 'react';
import {
  FiUpload,
  FiClipboard,
  FiSettings,
  FiLogOut,
  FiMenu,
  FiX,
  FiFolder,
} from 'react-icons/fi';
import '../css/Dashboard.css';
import Settings from '../../sidebar/jsx/Settings.jsx';
import Upload from '../../sidebar/jsx/Uploads.jsx';
import Tests from '../../sidebar/jsx/Tests.jsx';
import Storage from '../../sidebar/jsx/Storage.jsx';

const Dashboard = ({ setUser }) => {
  const [activeMenuItem, setActiveMenuItem] = useState('upload');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [stats, setStats] = useState({ reports: 0, uploads: 0, pending: 0 });
  const [loading, setLoading] = useState(true);

  const menuItems = [
    { id: 'upload', label: 'Upload', icon: FiUpload },
    { id: 'tests', label: 'Tests', icon: FiClipboard },
    { id: 'storage', label: 'Storage', icon: FiFolder },
    { id: 'settings', label: 'Settings', icon: FiSettings },
  ];

  const userName = localStorage.getItem('userName') || 'Simon';

  // ✅ Fetch dashboard stats from backend
  useEffect(() => {
    const fetchStats = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await fetch('/api/dashboard/stats', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.ok) {
          const data = await res.json();
          setStats(data);
        } else {
          console.error('Failed to fetch stats');
        }
      } catch (err) {
        console.error('Error fetching stats:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  const toggleMobileSidebar = () => setMobileSidebarOpen(!mobileSidebarOpen);
  const closeMobileSidebar = () => setMobileSidebarOpen(false);

  const renderContent = () => {
    switch (activeMenuItem) {
      case 'upload': return <Upload />;
      case 'tests': return <Tests />;
      case 'storage': return <Storage />;
      case 'settings': return <Settings />;
      default: return <p>Select a menu item</p>;
    }
  };

  const activeLabel = menuItems.find(item => item.id === activeMenuItem)?.label || '';
  const currentYear = new Date().getFullYear();

  // ✅ Card data array for mapping
  const cardData = [
    { title: 'Reports', value: stats.reports, key: 'reports' },
    { title: 'Uploads', value: stats.uploads, key: 'uploads' },
    { title: 'Pending', value: stats.pending, key: 'pending' },
  ];

  return (
    <div className="dashboard">
      <button 
        className={`mobile-hamburger ${mobileSidebarOpen ? 'open' : ''}`}
        onClick={toggleMobileSidebar} 
        aria-label="Toggle sidebar"
      >
        {mobileSidebarOpen ? <FiX size={24} /> : <FiMenu size={24} />}
      </button>

      <div className={`sidebar-overlay ${mobileSidebarOpen ? 'visible' : ''}`} onClick={closeMobileSidebar} />

      <aside className={`sidebar ${mobileSidebarOpen ? 'sidebar-open' : ''}`}>
        <div className="sidebar-header">
          <h2>Microbiology Lab</h2>
        </div>
        <nav>
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                className={`sidebar-item ${activeMenuItem === item.id ? 'active' : ''}`}
                onClick={() => {
                  setActiveMenuItem(item.id);
                  closeMobileSidebar();
                }}
              >
                <span className="sidebar-icon"><Icon size={20} /></span>
                <span className="sidebar-label">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </aside>

      <main className="dashboard-main">
        <section className="dashboard-row welcome-card">
          <h1 style={{ marginLeft: '1.5rem' }}>Welcome, {userName}</h1>
        </section>

        {/* ✅ Cards populated using map() */}
        <section className="dashboard-row cards-row">
          {cardData.map((card) => (
            <div className="card" key={card.key}>
              <h3>{card.title}</h3>
              <p>{loading ? '...' : card.value}</p>
            </div>
          ))}
        </section>

        <section className="dashboard-row content-row">
          <div className="content-panel">
            <h2>{activeLabel}</h2>
            {renderContent()}
          </div>
        </section>

        <footer className="dashboard-footer">
          <p> &copy; {currentYear} Microbiology Lab. All rights reserved.</p>
        </footer>
      </main>
    </div>
  );
};

export default Dashboard;