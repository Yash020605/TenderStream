import React, { useState, useEffect } from 'react';
import { ShieldAlert, Bell, Briefcase, CheckCircle } from 'lucide-react';

const API_BASE = "http://localhost:8000/api/v1";

export default function ContractorDashboard({ user }) {
  const [complaints, setComplaints] = useState([]);
  const [bids, setBids] = useState([]);
  const [tenders, setTenders] = useState([]);
  const [bidForm, setBidForm] = useState({ tender_ref: '', amount: '', cost_buffer: '', experience: '', warranty: '', duration: '', duration_buffer: '' });
  const [showNotification, setShowNotification] = useState(true);

  const contractorName = user.name || user.username;
  const contractorId = user.id || user.user_id;

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = () => {
    fetch(`${API_BASE}/complaints/?contractor_name=${encodeURIComponent(contractorName)}`)
      .then(r => r.json()).then(data => setComplaints(data)).catch(() => {});
    fetch(`${API_BASE}/bids/?contractor_id=${encodeURIComponent(contractorId)}`)
      .then(r => r.json()).then(data => setBids(data)).catch(() => {});
    fetch(`${API_BASE}/tenders/`)
      .then(r => r.json()).then(data => {
        setTenders(data);
        if (data.length > 0) {
          setBidForm(prev => ({ ...prev, tender_ref: prev.tender_ref || data[0].tender_ref }));
        }
      }).catch(() => {});
  };

  const submitBid = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${API_BASE}/bids/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tender_ref: bidForm.tender_ref,
          contractor_id: contractorId,
          contractor_name: contractorName,
          amount: parseFloat(bidForm.amount),
          cost_buffer_inr: parseFloat(bidForm.cost_buffer || 0),
          experience_years: parseFloat(bidForm.experience),
          warranty_months: parseInt(bidForm.warranty, 10),
          proposed_duration_months: parseInt(bidForm.duration, 10),
          duration_buffer_months: parseInt(bidForm.duration_buffer || 0, 10)
        })
      });
      if (res.ok) {
        setBidForm(prev => ({ ...prev, amount: '', cost_buffer: '', experience: '', warranty: '', duration: '', duration_buffer: '' }));
        alert("Bid submitted successfully.");
        fetchData();
      }
    } catch (e) {}
  };

  const resolveComplaint = async (complaintId) => {
    const imgUrl = prompt("Enter the URL of the image showing the resolved work:");
    if (!imgUrl) return;

    try {
      const res = await fetch(`${API_BASE}/complaints/${complaintId}/resolve`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ resolution_image_url: imgUrl })
      });
      if (res.ok) {
        alert("Complaint marked as resolved.");
        fetchData();
      }
    } catch (e) {}
  };

  const openComplaints = complaints.filter(c => c.status !== 'RESOLVED').length;

  return (
    <div className="main-content" style={{ marginTop: '2rem' }}>
      <div className="section-header">
        <div>
          <h2 className="section-title">Contractor Portal</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginTop: '0.2rem' }}>
            {contractorName} &middot; Submit bids and respond to field reports.
          </p>
        </div>
      </div>

      {showNotification && tenders.length > 0 && (
        <div className="notice-banner notice-success">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', fontWeight: 500 }}>
            <Bell size={16} />
            <span>{tenders.length} active {tenders.length === 1 ? 'tender is' : 'tenders are'} open for bidding.</span>
          </div>
          <button className="btn-secondary btn-sm" onClick={() => setShowNotification(false)}>Dismiss</button>
        </div>
      )}

      <div className="stats-grid">
        <div className="stat-tile">
          <div className="stat-label">Open Tenders</div>
          <div className="stat-value mono-font">{tenders.length}</div>
        </div>
        <div className="stat-tile">
          <div className="stat-label">Bids Submitted</div>
          <div className="stat-value mono-font">{bids.length}</div>
        </div>
        <div className="stat-tile">
          <div className="stat-label">Open Complaints</div>
          <div className="stat-value mono-font" style={{ color: openComplaints > 0 ? 'var(--color-error)' : 'var(--color-success)' }}>{openComplaints}</div>
        </div>
      </div>

      <div className="two-col-grid">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div className="surface-card">
            <h3 className="card-title"><Briefcase size={18} /> Submit Tender Bid</h3>
            <form onSubmit={submitBid} className="form-stack">
              <div className="field-group">
                <label className="field-label">Tender Reference</label>
                <select
                  className="form-select"
                  value={bidForm.tender_ref}
                  onChange={e => setBidForm({ ...bidForm, tender_ref: e.target.value })}
                  required
                >
                  {tenders.map(t => (
                    <option key={t.id} value={t.tender_ref}>
                      {t.tender_ref} (Target: {t.expected_duration_months} mo | Max: {t.expected_duration_months + (t.duration_buffer_months || 0)} mo)
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-grid-2">
                <div className="field-group">
                  <label className="field-label">Bid Amount (INR)</label>
                  <input className="form-input mono-font" type="number" placeholder="e.g. 25000000" value={bidForm.amount} onChange={e => setBidForm({ ...bidForm, amount: e.target.value })} required />
                </div>
                <div className="field-group">
                  <label className="field-label">Cost Buffer (INR)</label>
                  <input className="form-input mono-font" type="number" placeholder="Optional" value={bidForm.cost_buffer} onChange={e => setBidForm({ ...bidForm, cost_buffer: e.target.value })} />
                </div>
              </div>

              <div className="form-grid-2">
                <div className="field-group">
                  <label className="field-label">Duration (Months)</label>
                  <input className="form-input mono-font" type="number" placeholder="e.g. 12" value={bidForm.duration} onChange={e => setBidForm({ ...bidForm, duration: e.target.value })} required />
                </div>
                <div className="field-group">
                  <label className="field-label">Time Buffer (Months)</label>
                  <input className="form-input mono-font" type="number" placeholder="Optional" value={bidForm.duration_buffer} onChange={e => setBidForm({ ...bidForm, duration_buffer: e.target.value })} />
                </div>
              </div>

              <div className="form-grid-2">
                <div className="field-group">
                  <label className="field-label">Experience (Years)</label>
                  <input className="form-input mono-font" type="number" placeholder="e.g. 8" value={bidForm.experience} onChange={e => setBidForm({ ...bidForm, experience: e.target.value })} required />
                </div>
                <div className="field-group">
                  <label className="field-label">Warranty (Months)</label>
                  <input className="form-input mono-font" type="number" placeholder="e.g. 24" value={bidForm.warranty} onChange={e => setBidForm({ ...bidForm, warranty: e.target.value })} required />
                </div>
              </div>

              <button type="submit" className="btn-primary" style={{ marginTop: '0.35rem' }}>Submit Bid</button>
            </form>
          </div>

          <div className="surface-card">
            <h3 className="card-title">Submitted Bids</h3>
            <div className="record-list">
              {bids.length === 0 ? (
                <div className="empty-state">No bids submitted yet.</div>
              ) : bids.map((b) => (
                <div
                  key={b.id}
                  className={`record-item ${b.status === 'APPROVED' ? 'status-resolved' : (b.status === 'REJECTED' ? 'status-open' : '')}`}
                >
                  <div className="record-header">
                    <span className="record-title mono-font">{b.id}</span>
                    <span className={`badge ${b.status === 'APPROVED' ? 'badge-green' : (b.status === 'REJECTED' ? 'badge-red' : 'badge-neutral')}`}>
                      {b.status}
                    </span>
                  </div>
                  <div className="record-meta">Ref: <span className="mono-font">{b.tender_ref}</span></div>
                  <div className="record-body" style={{ display: 'flex', flexDirection: 'column', gap: '0.15rem' }}>
                    <div>Amount: <strong className="mono-font">₹{Number(b.amount).toLocaleString()}</strong> <span style={{ color: 'var(--text-muted)' }}>(+₹{Number(b.cost_buffer_inr || 0).toLocaleString()} buffer)</span></div>
                    <div>Duration: <span className="mono-font">{b.proposed_duration_months} mo</span> <span style={{ color: 'var(--text-muted)' }}>(+{b.duration_buffer_months || 0} mo buffer)</span></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="surface-card">
          <h3 className="card-title" style={{ color: 'var(--color-error)' }}>
            <ShieldAlert size={18} /> Complaints Filed Against You
          </h3>
          <p className="card-subtitle">Resolving verified field reports with photo proof restores your evaluation standing.</p>
          <div className="record-list">
            {complaints.length === 0 ? (
              <div className="empty-state">No complaints filed against your firm.</div>
            ) : complaints.map((c) => (
              <div
                key={c.id}
                className={`record-item ${c.status === 'RESOLVED' ? 'status-resolved' : 'status-open'}`}
              >
                <div className="record-header">
                  <span className="record-title">{c.location}</span>
                  {c.status === 'RESOLVED' ? (
                    <span className="badge badge-green"><CheckCircle size={12} /> Resolved</span>
                  ) : (
                    <span className="badge badge-red">Open</span>
                  )}
                </div>
                <p className="record-body">{c.description}</p>
                <div className="record-meta" style={{ marginTop: '0.5rem', marginBottom: 0 }}>
                  Filed {new Date(c.filed_at).toLocaleDateString()}
                </div>

                {c.status !== 'RESOLVED' && (
                  <button
                    className="btn-accent btn-sm"
                    style={{ width: '100%', marginTop: '0.75rem' }}
                    onClick={() => resolveComplaint(c.id)}
                  >
                    Attach Photo Proof &amp; Resolve
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
