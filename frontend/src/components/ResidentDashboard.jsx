import React, { useState, useEffect } from 'react';
import { Award, MapPin, CheckCircle, AlertTriangle, Navigation } from 'lucide-react';

const API_BASE = "http://localhost:8000/api/v1";

export default function ResidentDashboard({ user }) {
  const [complaints, setComplaints] = useState([]);
  const [profile, setProfile] = useState(null);
  const [form, setForm] = useState({ contractor_name: '', location: '', description: '', latitude: '', longitude: '', image_url: '' });

  useEffect(() => {
    fetchComplaints();
    fetchProfile();
  }, []);

  const fetchComplaints = async () => {
    try {
      const res = await fetch(`${API_BASE}/complaints/?resident_id=${user.user_id}`);
      if (res.ok) setComplaints(await res.json());
    } catch (e) {}
  };

  const fetchProfile = async () => {
    try {
      const res = await fetch(`${API_BASE}/auth/user/${user.user_id}`);
      if (res.ok) setProfile(await res.json());
    } catch (e) {}
  };

  const getBadge = () => {
    const c = complaints.length;
    if (c >= 10) return { title: 'Gold Watcher', badgeClass: 'badge-amber' };
    if (c >= 5) return { title: 'Silver Sentinel', badgeClass: 'badge-neutral' };
    if (c >= 1) return { title: 'Bronze Reporter', badgeClass: 'badge-amber' };
    return { title: 'New Observer', badgeClass: 'badge-neutral' };
  };

  const submitComplaint = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${API_BASE}/complaints/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          resident_id: user.user_id,
          resident_name: user.username,
          ...form
        })
      });
      if (res.ok) {
        setForm({ contractor_name: '', location: '', description: '', latitude: '', longitude: '', image_url: '' });
        fetchComplaints();
        alert("Complaint filed successfully.");
      }
    } catch (e) {}
  };

  const detectLocation = () => {
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition((position) => {
        setForm({
          ...form,
          latitude: position.coords.latitude.toFixed(6),
          longitude: position.coords.longitude.toFixed(6)
        });
      });
    } else {
      alert("Geolocation is not supported by your browser.");
    }
  };

  const badge = getBadge();
  const openCount = complaints.filter(c => c.status !== 'RESOLVED' && !c.is_false).length;
  const resolvedCount = complaints.filter(c => c.status === 'RESOLVED').length;

  return (
    <div className="main-content" style={{ marginTop: '2rem' }}>
      <div className="section-header">
        <div>
          <h2 className="section-title">Citizen Reporting Portal</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginTop: '0.2rem' }}>
            Report construction defects or safety violations on active public works.
          </p>
        </div>
        <div className={`badge ${badge.badgeClass}`} style={{ padding: '0.35rem 0.7rem', fontSize: '0.78rem' }}>
          <Award size={14} />
          <span>{badge.title} ({complaints.length})</span>
        </div>
      </div>

      {profile?.is_flagged && (
        <div className="notice-banner notice-error" style={{ justifyContent: 'flex-start' }}>
          <AlertTriangle size={20} style={{ flexShrink: 0 }} />
          <div>
            <strong>Account Flagged (<span className="mono-font">{user.user_id}</span>):</strong>{' '}
            {profile.false_complaints_count} of your reports were marked as false or spam by an officer. Further false reports may result in suspension.
          </div>
        </div>
      )}

      <div className="stats-grid">
        <div className="stat-tile">
          <div className="stat-label">Total Reports</div>
          <div className="stat-value mono-font">{complaints.length}</div>
        </div>
        <div className="stat-tile">
          <div className="stat-label">Open Issues</div>
          <div className="stat-value mono-font" style={{ color: openCount > 0 ? 'var(--color-accent-600)' : 'var(--text-main)' }}>{openCount}</div>
        </div>
        <div className="stat-tile">
          <div className="stat-label">Resolved</div>
          <div className="stat-value mono-font" style={{ color: 'var(--color-success)' }}>{resolvedCount}</div>
        </div>
      </div>

      <div className="two-col-grid">
        <div className="surface-card">
          <h3 className="card-title">File a New Complaint</h3>
          <p className="card-subtitle">Your identity is kept hidden from contractors and visible only to the reviewing officer.</p>
          <form onSubmit={submitComplaint} className="form-stack">
            <div className="field-group">
              <label className="field-label">Contractor Name</label>
              <input className="form-input" type="text" placeholder="Name of the contractor or agency" value={form.contractor_name} onChange={e => setForm({ ...form, contractor_name: e.target.value })} required />
            </div>

            <div className="field-group">
              <label className="field-label">Location / Landmark</label>
              <input className="form-input" type="text" placeholder="Street, ward, or nearest landmark" value={form.location} onChange={e => setForm({ ...form, location: e.target.value })} required />
            </div>

            <div className="field-group">
              <label className="field-label">Coordinates</label>
              <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                <input className="form-input mono-font" type="number" placeholder="Latitude" value={form.latitude} onChange={e => setForm({ ...form, latitude: e.target.value })} required step="any" />
                <input className="form-input mono-font" type="number" placeholder="Longitude" value={form.longitude} onChange={e => setForm({ ...form, longitude: e.target.value })} required step="any" />
                <button type="button" onClick={detectLocation} className="btn-secondary">
                  <Navigation size={14} /> Locate
                </button>
              </div>
            </div>

            <div className="field-group">
              <label className="field-label">Evidence Photo URL (Optional)</label>
              <input className="form-input" type="url" placeholder="https://..." value={form.image_url} onChange={e => setForm({ ...form, image_url: e.target.value })} />
            </div>

            <div className="field-group">
              <label className="field-label">Issue Description</label>
              <textarea className="form-textarea" placeholder="Describe the defect, hazard, or work quality concern..." value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} required rows={3} />
            </div>

            <button type="submit" className="btn-primary" style={{ marginTop: '0.35rem' }}>Submit Complaint</button>
          </form>
        </div>

        <div className="surface-card">
          <h3 className="card-title">My Reported Issues</h3>
          <div className="record-list" style={{ maxHeight: '540px', overflowY: 'auto' }}>
            {complaints.length === 0 ? (
              <div className="empty-state">You have not filed any complaints yet.</div>
            ) : complaints.map(c => (
              <div
                key={c.id}
                className={`record-item ${c.is_false ? 'status-open' : (c.status === 'RESOLVED' ? 'status-resolved' : 'status-warning')}`}
              >
                <div className="record-header">
                  <span className="record-title">{c.contractor_name}</span>
                  {c.is_false ? (
                    <span className="badge badge-red">Marked False</span>
                  ) : c.status === 'RESOLVED' ? (
                    <span className="badge badge-green"><CheckCircle size={12} /> Resolved</span>
                  ) : (
                    <span className="badge badge-amber">Open</span>
                  )}
                </div>
                <div className="record-meta">
                  <MapPin size={13} />
                  <span>{c.location} (<span className="mono-font">{c.latitude}, {c.longitude}</span>)</span>
                </div>
                <p className="record-body">{c.description}</p>

                {c.status === 'RESOLVED' && c.resolution_image_url && (
                  <div style={{ marginTop: '0.75rem', padding: '0.65rem', background: 'var(--color-success-bg)', borderRadius: '6px', border: '1px solid var(--color-success-border)' }}>
                    <div style={{ fontSize: '0.78rem', color: 'var(--color-success)', fontWeight: 600 }}>Resolution Proof Submitted</div>
                    <img
                      src={c.resolution_image_url}
                      alt="Resolution proof"
                      style={{ maxWidth: '100%', height: 'auto', marginTop: '0.5rem', borderRadius: '4px' }}
                      onError={(e) => { e.target.style.display = 'none'; }}
                    />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
