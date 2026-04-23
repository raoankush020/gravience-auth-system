import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

const CATEGORIES = ['Academic', 'Hostel', 'Transport', 'Other'];

const Dashboard = () => {
  const { student, logout, API } = useAuth();
  const navigate = useNavigate();

  const [grievances, setGrievances] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeFilter, setActiveFilter] = useState('All');
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [editGrievance, setEditGrievance] = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    title: '', description: '', category: 'Academic', status: 'Pending'
  });

  const fetchGrievances = useCallback(async () => {
    try {
      setLoading(true);
      const { data } = await API.get('/grievances');
      setGrievances(data.data || []);
    } catch {
      toast.error('Failed to load grievances');
    } finally {
      setLoading(false);
    }
  }, [API]);

  useEffect(() => {
    fetchGrievances();
  }, [fetchGrievances]);

  const handleSearch = async () => {
    if (!searchTerm.trim()) { fetchGrievances(); return; }
    try {
      setLoading(true);
      const { data } = await API.get(`/grievances/search?title=${encodeURIComponent(searchTerm)}`);
      setGrievances(data.data || []);
      toast.success(`Found ${data.count} result(s)`);
    } catch {
      toast.error('Search failed');
    } finally {
      setLoading(false);
    }
  };

  const handleClearSearch = () => {
    setSearchTerm('');
    fetchGrievances();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title || !form.description) {
      toast.error('Please fill all fields'); return;
    }
    setSubmitting(true);
    try {
      const { data } = await API.post('/grievances', {
        title: form.title, description: form.description, category: form.category
      });
      toast.success(data.message);
      setShowSubmitModal(false);
      setForm({ title: '', description: '', category: 'Academic', status: 'Pending' });
      fetchGrievances();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit');
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    if (!editGrievance) return;
    setSubmitting(true);
    try {
      const { data } = await API.put(`/grievances/${editGrievance._id}`, {
        title: form.title, description: form.description,
        category: form.category, status: form.status
      });
      toast.success(data.message);
      setEditGrievance(null);
      fetchGrievances();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      const { data } = await API.delete(`/grievances/${id}`);
      toast.success(data.message);
      setDeleteConfirm(null);
      fetchGrievances();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    }
  };

  const openEdit = (g) => {
    setEditGrievance(g);
    setForm({ title: g.title, description: g.description, category: g.category, status: g.status });
  };

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully');
    navigate('/login');
  };

  const filteredGrievances = activeFilter === 'All'
    ? grievances
    : grievances.filter(g => g.category === activeFilter);

  const pendingCount = grievances.filter(g => g.status === 'Pending').length;
  const resolvedCount = grievances.filter(g => g.status === 'Resolved').length;

  return (
    <div className="dashboard">
      {/* NAVBAR */}
      <nav className="navbar">
        <div className="nav-brand">
          <div className="nav-logo">🎓</div>
          <div>
            <div className="nav-title">Grievance Portal</div>
          </div>
        </div>
        <div className="nav-right">
          <div className="nav-student">
            👤 <strong>{student?.name}</strong>
          </div>
          <button className="btn btn-logout" onClick={handleLogout}>
            Sign Out
          </button>
        </div>
      </nav>

      {/* CONTENT */}
      <div className="dashboard-content">
        {/* STATS */}
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon purple">📋</div>
            <div>
              <div className="stat-value">{grievances.length}</div>
              <div className="stat-label">Total Grievances</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon yellow">⏳</div>
            <div>
              <div className="stat-value">{pendingCount}</div>
              <div className="stat-label">Pending</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon green">✅</div>
            <div>
              <div className="stat-value">{resolvedCount}</div>
              <div className="stat-label">Resolved</div>
            </div>
          </div>
        </div>

        <div className="main-grid">
          {/* LEFT: SUBMIT FORM PANEL */}
          <div className="panel">
            <div className="panel-header">
              <div className="panel-title">📝 Submit Grievance</div>
            </div>
            <div className="panel-body">
              <form onSubmit={handleSubmit}>
                <div className="form-group">
                  <label className="form-label">Title</label>
                  <div className="input-wrapper">
                    <svg className="input-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                    </svg>
                    <input
                      type="text"
                      className="form-input"
                      placeholder="Brief title of your grievance"
                      value={form.title}
                      onChange={e => setForm({ ...form, title: e.target.value })}
                      disabled={submitting}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Category</label>
                  <div className="input-wrapper">
                    <svg className="input-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                    </svg>
                    <select
                      className="form-select"
                      value={form.category}
                      onChange={e => setForm({ ...form, category: e.target.value })}
                      disabled={submitting}
                    >
                      {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                    </select>
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Description</label>
                  <textarea
                    className="form-textarea"
                    placeholder="Describe your grievance in detail..."
                    value={form.description}
                    onChange={e => setForm({ ...form, description: e.target.value })}
                    disabled={submitting}
                  />
                </div>

                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? 'Submitting...' : '🚀 Submit Grievance'}
                </button>
              </form>
            </div>
          </div>

          {/* RIGHT: GRIEVANCES LIST */}
          <div className="panel">
            <div className="panel-header">
              <div className="panel-title">
                📋 My Grievances
                <span className="count-badge">{filteredGrievances.length}</span>
              </div>
            </div>
            <div className="panel-body">
              {/* SEARCH */}
              <div className="search-bar">
                <div className="search-input-wrap">
                  <svg className="input-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                  <input
                    type="text"
                    className="search-input"
                    placeholder="Search by title..."
                    value={searchTerm}
                    onChange={e => setSearchTerm(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && handleSearch()}
                  />
                </div>
                <button className="btn-search" onClick={handleSearch}>Search</button>
                {searchTerm && (
                  <button className="btn-clear" onClick={handleClearSearch}>Clear</button>
                )}
              </div>

              {/* CATEGORY FILTER */}
              <div className="filter-tabs">
                {['All', ...CATEGORIES].map(cat => (
                  <button
                    key={cat}
                    className={`filter-tab ${activeFilter === cat ? 'active' : ''}`}
                    onClick={() => setActiveFilter(cat)}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              {/* LIST */}
              {loading ? (
                <div className="loading-text">Loading grievances...</div>
              ) : filteredGrievances.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-state-icon">📭</div>
                  <h3>No grievances found</h3>
                  <p>Submit your first grievance using the form on the left.</p>
                </div>
              ) : (
                <div className="grievance-list">
                  {filteredGrievances.map(g => (
                    <div key={g._id} className="grievance-card">
                      <div className="grievance-card-top">
                        <div className="grievance-title">{g.title}</div>
                      </div>
                      <div className="grievance-desc">{g.description}</div>
                      <div className="grievance-meta">
                        <span className="badge badge-category">🏷 {g.category}</span>
                        <span className={`badge ${g.status === 'Pending' ? 'badge-pending' : 'badge-resolved'}`}>
                          {g.status === 'Pending' ? '⏳' : '✅'} {g.status}
                        </span>
                        <span className="grievance-date">
                          {new Date(g.date || g.createdAt).toLocaleDateString('en-IN', {
                            day: '2-digit', month: 'short', year: 'numeric'
                          })}
                        </span>
                      </div>
                      <div className="grievance-actions">
                        <button className="btn btn-edit" onClick={() => openEdit(g)}>✏ Edit</button>
                        <button className="btn btn-danger" onClick={() => setDeleteConfirm(g)}>🗑 Delete</button>
                        <span style={{ fontSize: '0.72rem', color: '#475569', marginLeft: 'auto', fontFamily: 'DM Mono, monospace', alignSelf: 'center' }}>
                          ID: {g._id.slice(-6)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* EDIT MODAL */}
      {editGrievance && (
        <div className="modal-overlay" onClick={() => setEditGrievance(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title">✏ Update Grievance</div>
              <button className="modal-close" onClick={() => setEditGrievance(null)}>×</button>
            </div>
            <form onSubmit={handleUpdate}>
              <div className="form-group">
                <label className="form-label">Title</label>
                <div className="input-wrapper">
                  <svg className="input-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                  </svg>
                  <input
                    type="text"
                    className="form-input"
                    value={form.title}
                    onChange={e => setForm({ ...form, title: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Category</label>
                <div className="input-wrapper">
                  <svg className="input-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                  </svg>
                  <select
                    className="form-select"
                    value={form.category}
                    onChange={e => setForm({ ...form, category: e.target.value })}
                  >
                    {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea
                  className="form-textarea"
                  value={form.description}
                  onChange={e => setForm({ ...form, description: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Status</label>
                <div className="status-group">
                  <label className="status-option">
                    <input type="radio" name="status" value="Pending"
                      checked={form.status === 'Pending'}
                      onChange={e => setForm({ ...form, status: e.target.value })} />
                    <span className="status-label pending">⏳ Pending</span>
                  </label>
                  <label className="status-option">
                    <input type="radio" name="status" value="Resolved"
                      checked={form.status === 'Resolved'}
                      onChange={e => setForm({ ...form, status: e.target.value })} />
                    <span className="status-label resolved">✅ Resolved</span>
                  </label>
                </div>
              </div>

              <div className="modal-actions">
                <button type="button" className="btn btn-outline" onClick={() => setEditGrievance(null)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? 'Updating...' : '💾 Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE CONFIRM MODAL */}
      {deleteConfirm && (
        <div className="modal-overlay" onClick={() => setDeleteConfirm(null)}>
          <div className="modal" style={{ maxWidth: 380 }} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title">🗑 Confirm Delete</div>
              <button className="modal-close" onClick={() => setDeleteConfirm(null)}>×</button>
            </div>
            <p style={{ color: '#94a3b8', fontSize: '0.9rem', lineHeight: 1.6 }}>
              Are you sure you want to delete <strong style={{ color: '#e2e8f0' }}>"{deleteConfirm.title}"</strong>? This action cannot be undone.
            </p>
            <div className="modal-actions">
              <button className="btn btn-outline" onClick={() => setDeleteConfirm(null)}>Cancel</button>
              <button
                className="btn btn-danger"
                style={{ flex: 1, padding: '0.75rem', fontSize: '0.9rem' }}
                onClick={() => handleDelete(deleteConfirm._id)}
              >
                🗑 Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
