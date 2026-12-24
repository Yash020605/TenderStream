import React, { useState, useEffect } from 'react';
import { RefreshCw, ClipboardCheck, ShieldAlert, PlusCircle, Building, CheckCircle, X } from 'lucide-react';

const API_BASE = "http://localhost:8000/api/v1";

export default function OfficerDashboard() {
  const [tenders, setTenders] = useState([]);
  const [selectedTenderRef, setSelectedTenderRef] = useState('');
  const [bids, setBids] = useState([]);
  const [complaints, setComplaints] = useState([]);
  const [evaluation, setEvaluation] = useState(null);
  const [loading, setLoading] = useState(false);

  const [showNewTenderForm, setShowNewTenderForm] = useState(false);
  const [newTender, setNewTender] = useState({
    title: '',
    tender_ref: '',
    estimated_cost_inr: '',
    expected_duration_months: ''
  });

  useEffect(() => {
    fetchTenders();
    fetch(`${API_BASE}/complaints/`).then(r => r.json()).then(setComplaints).catch(() => {});
  }, []);

  useEffect(() => {
    if (selectedTenderRef) {
      fetchBids();
      setEvaluation(null);
    }
  }, [selectedTenderRef]);

  const fetchTenders = () => {
    fetch(`${API_BASE}/tenders/`).then(r => r.json()).then(data => {
      setTenders(data);
      if (data.length > 0 && !selectedTenderRef) setSelectedTenderRef(data[0].tender_ref);
    }).catch(() => {});
  };

  const fetchBids = async () => {
    try {
      const bRes = await fetch(`${API_BASE}/bids/?tender_ref=${encodeURIComponent(selectedTenderRef)}`);
      if (bRes.ok) setBids(await bRes.json());
    } catch (e) {}
  };

  const getContractorStats = (contractorName) => {
    const contractorComplaints = complaints.filter(c => c.contractor_name === contractorName);
    const resolved = contractorComplaints.filter(c => c.status === 'RESOLVED').length;
    return {
      total: contractorComplaints.length,
      resolved: resolved,
      open: contractorComplaints.length - resolved
    };
  };

  const runEvaluation = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/bids/evaluate/${encodeURIComponent(selectedTenderRef)}`, { method: 'POST' });
      if (res.ok) setEvaluation(await res.json());
    } catch (e) {}
    setLoading(false);
  };

  const allocateBid = async (bidId) => {
    try {
      const res = await fetch(`${API_BASE}/bids/${bidId}/allocate?tender_ref=${encodeURIComponent(selectedTenderRef)}`, { method: 'POST' });
      if (res.ok) {
        alert("Contract allocated successfully.");
        fetchBids();
        setEvaluation(null);
      }
    } catch (e) {}
  };

  const submitNewTender = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        id: "",
        title: newTender.title,
        issuing_authority: "Department of Infrastructure",
        tender_ref: newTender.tender_ref,
        estimated_cost_inr: parseFloat(newTender.estimated_cost_inr),
        emd_amount_inr: parseFloat(newTender.estimated_cost_inr) * 0.02,
        expected_duration_months: parseInt(newTender.expected_duration_months, 10)
      };

      const res = await fetch(`${API_BASE}/tenders/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        alert("Tender published successfully.");
        setNewTender({ title: '', tender_ref: '', estimated_cost_inr: '', expected_duration_months: '' });
        setShowNewTenderForm(false);
        fetchTenders();
      }
    } catch (error) {}
  };

  const selectedTender = tenders.find(x => x.tender_ref === selectedTenderRef);
  const hasApprovedBid = (bids || []).some(b => b.status === 'APPROVED');
  const openComplaintsCount = complaints.filter(c => c.status !== 'RESOLVED' && !c.is_false).length;

  return (
    <div className="main-content" style={{ marginTop: '2rem' }}>
      <div className="section-header">
        <div>
          <h2 className="section-title">Tender Management</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginTop: '0.2rem' }}>
            Issue public tenders, review bidder submissions, and moderate citizen reports.
          </p>
        </div>

        <button className={showNewTenderForm ? 'btn-secondary' : 'btn-primary'} onClick={() => setShowNewTenderForm(!showNewTenderForm)}>
          {showNewTenderForm ? <><X size={16} /> Cancel</> : <><PlusCircle size={16} /> Issue New Tender</>}
        </button>
      </div>

      {showNewTenderForm && (
        <div className="surface-card" style={{ marginBottom: '1.5rem', borderLeft: '3px solid var(--color-primary-600)' }}>
          <h3 className="card-title"><Building size={18} /> Publish a New Tender</h3>
          <form onSubmit={submitNewTender} className="form-grid-2">
            <div className="field-group" style={{ gridColumn: '1 / -1' }}>
              <label className="field-label">Tender Title</label>
              <input className="form-input" type="text" placeholder="e.g. Metro Line Extension — Civil Works Package 2" value={newTender.title} onChange={e => setNewTender({ ...newTender, title: e.target.value })} required />
            </div>
            <div className="field-group">
              <label className="field-label">Reference ID</label>
              <input className="form-input mono-font" type="text" placeholder="e.g. DEPT/2026/01" value={newTender.tender_ref} onChange={e => setNewTender({ ...newTender, tender_ref: e.target.value })} required />
            </div>
            <div className="field-group">
              <label className="field-label">Estimated Cost (INR)</label>
              <input className="form-input mono-font" type="number" placeholder="e.g. 50000000" value={newTender.estimated_cost_inr} onChange={e => setNewTender({ ...newTender, estimated_cost_inr: e.target.value })} required />
            </div>
            <div className="field-group">
              <label className="field-label">Expected Duration (Months)</label>
              <input className="form-input mono-font" type="number" placeholder="e.g. 18" value={newTender.expected_duration_months} onChange={e => setNewTender({ ...newTender, expected_duration_months: e.target.value })} required />
            </div>
            <div style={{ display: 'flex', alignItems: 'flex-end' }}>
              <button type="submit" className="btn-primary" style={{ width: '100%' }}>Publish Tender</button>
            </div>
          </form>
        </div>
      )}

      {/* Tender Selector */}
      <div className="surface-card" style={{ marginBottom: '1.5rem', padding: '1rem 1.25rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
          <label className="field-label" htmlFor="tender-select" style={{ whiteSpace: 'nowrap' }}>Active Tender</label>
          <select
            id="tender-select"
            className="form-select"
            value={selectedTenderRef}
            onChange={e => setSelectedTenderRef(e.target.value)}
            style={{ flex: 1, minWidth: '260px', fontWeight: 500 }}
          >
            {(tenders || []).map(t => (
              <option key={t.id} value={t.tender_ref}>
                {t.tender_ref} — {(t.title || "").substring(0, 64)} ({t.expected_duration_months} mo)
              </option>
            ))}
          </select>
          <button className="btn-secondary" onClick={fetchBids}>
            <RefreshCw size={15} /> Refresh
          </button>
          {!hasApprovedBid && (bids || []).length > 0 && (
            <button className="btn-primary" onClick={runEvaluation} disabled={loading}>
              {loading ? <RefreshCw className="spin" size={15} /> : <ClipboardCheck size={15} />}
              Run Evaluation
            </button>
          )}
        </div>
      </div>

      {/* Key Metrics */}
      {selectedTender && (
        <div className="stats-grid">
          <div className="stat-tile">
            <div className="stat-label">Max Budget (20% Buffer)</div>
            <div className="stat-value mono-font">₹{(selectedTender.estimated_cost_inr + (selectedTender.cost_buffer_inr || 0)).toLocaleString()}</div>
            <div className="stat-note">Base: ₹{selectedTender.estimated_cost_inr.toLocaleString()}</div>
          </div>
          <div className="stat-tile">
            <div className="stat-label">Max Schedule (20% Buffer)</div>
            <div className="stat-value mono-font">{selectedTender.expected_duration_months + (selectedTender.duration_buffer_months || 0)} mo</div>
            <div className="stat-note">Base: {selectedTender.expected_duration_months} months</div>
          </div>
          <div className="stat-tile">
            <div className="stat-label">Bids Received</div>
            <div className="stat-value mono-font">{bids.length}</div>
            <div className="stat-note">{hasApprovedBid ? 'Contract awarded' : 'Open for review'}</div>
          </div>
          <div className="stat-tile">
            <div className="stat-label">Open Complaints</div>
            <div className="stat-value mono-font" style={{ color: openComplaintsCount > 0 ? 'var(--color-accent-600)' : 'var(--color-success)' }}>{openComplaintsCount}</div>
            <div className="stat-note">{complaints.length} total filed</div>
          </div>
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        {evaluation && !hasApprovedBid && (
          <div className="surface-card" style={{ borderLeft: '3px solid var(--color-primary-600)', background: 'var(--color-primary-50)' }}>
            <h3 className="card-title" style={{ color: 'var(--color-primary-700)' }}>
              <ClipboardCheck size={18} /> Evaluation Summary
            </h3>
            <p className="card-subtitle" style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>
              {evaluation.executive_summary}
            </p>

            <div className="table-wrap">
              <table className="custom-table">
                <thead>
                  <tr>
                    <th>Rank</th>
                    <th>Bidder</th>
                    <th>Composite Score</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {(evaluation.leaderboard || []).map(e => (
                    <tr key={e.bid_id || e.bidder_id} style={{ background: e.rank === 1 ? 'var(--color-success-bg)' : undefined }}>
                      <td className="mono-font" style={{ fontWeight: 700, color: e.rank === 1 ? 'var(--color-success)' : 'var(--text-muted)' }}>
                        #{e.rank}
                      </td>
                      <td style={{ fontWeight: 600 }}>
                        {e.company_name}
                        {e.rank === 1 && (
                          <span className="badge badge-green" style={{ marginLeft: '0.6rem' }}>Recommended</span>
                        )}
                      </td>
                      <td className="mono-font" style={{ fontWeight: 700 }}>{e.composite_score.toFixed(1)}</td>
                      <td>
                        {e.rank === 1 && (
                          <button
                            className="btn-primary btn-sm"
                            onClick={() => allocateBid(e.bid_id || e.bidder_id)}
                          >
                            <CheckCircle size={14} /> Approve &amp; Allocate
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        <div className="surface-card">
          <h3 className="card-title">Submitted Bids</h3>

          {(bids || []).length === 0 ? (
            <div className="empty-state">No bids have been submitted for this tender yet.</div>
          ) : (
            <div className="table-wrap">
              <table className="custom-table">
                <thead>
                  <tr>
                    <th>Bidder</th>
                    <th>Quoted Amount</th>
                    <th>Schedule</th>
                    <th>Experience / Warranty</th>
                    <th>Field Reports</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {(bids || []).map(b => {
                    const stats = getContractorStats(b.contractor_name);
                    return (
                      <tr key={b.id} style={{ background: b.status === 'APPROVED' ? 'var(--color-success-bg)' : undefined }}>
                        <td>
                          <div style={{ fontWeight: 600 }}>{b.contractor_name}</div>
                          <div className="mono-font" style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>{b.id}</div>
                        </td>
                        <td className="mono-font">
                          <div style={{ fontWeight: 600 }}>₹{b.amount.toLocaleString()}</div>
                          <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>+₹{(b.cost_buffer_inr || 0).toLocaleString()} buffer</div>
                        </td>
                        <td className="mono-font">
                          <div>{b.proposed_duration_months} mo</div>
                          <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>+{b.duration_buffer_months || 0} mo buffer</div>
                        </td>
                        <td className="mono-font">{b.experience_years} yrs / {b.warranty_months} mo</td>
                        <td>
                          <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                            <span className="badge badge-red">{stats.open} Open</span>
                            <span className="badge badge-green">{stats.resolved} Resolved</span>
                          </div>
                        </td>
                        <td>
                          {b.status === 'APPROVED' ? (
                            <span className="badge badge-green">Awarded</span>
                          ) : b.status === 'REJECTED' ? (
                            <span className="badge badge-neutral">Rejected</span>
                          ) : (
                            <span className="badge badge-amber">Under Review</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="surface-card">
          <h3 className="card-title" style={{ color: 'var(--color-error)' }}>
            <ShieldAlert size={18} /> Complaints Moderation
          </h3>
          <p className="card-subtitle">
            Reporter identities are visible only to procurement officers. Flag false or spam reports to protect bidder records.
          </p>

          <div className="record-list">
            {complaints.length === 0 ? (
              <div className="empty-state">No complaints filed in the system.</div>
            ) : complaints.map((c) => (
              <div
                key={c.id}
                className={`record-item ${c.is_false ? 'status-open' : (c.status === 'RESOLVED' ? 'status-resolved' : 'status-warning')}`}
              >
                <div className="record-header">
                  <span className="record-title">Target: {c.contractor_name}</span>
                  {c.is_false ? (
                    <span className="badge badge-red">False / Spam</span>
                  ) : c.status === 'RESOLVED' ? (
                    <span className="badge badge-green">Resolved</span>
                  ) : (
                    <span className="badge badge-amber">Open</span>
                  )}
                </div>

                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', margin: '0.45rem 0', padding: '0.4rem 0.65rem', background: 'var(--bg-main)', borderRadius: '6px', border: '1px solid var(--border-light)', display: 'inline-block' }}>
                  Reporter: <strong>{c.resident_name}</strong> &middot; <span className="mono-font">{c.resident_id}</span>
                </div>

                <p className="record-body" style={{ marginTop: '0.35rem' }}>
                  <strong>Location:</strong> {c.location} (<span className="mono-font">{c.latitude}, {c.longitude}</span>)
                </p>
                <p className="record-body" style={{ marginTop: '0.25rem' }}>{c.description}</p>

                <div style={{ marginTop: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
                  {c.image_url && (
                    <a
                      href={c.image_url}
                      target="_blank"
                      rel="noreferrer"
                      className="btn-secondary btn-sm"
                      style={{ textDecoration: 'none' }}
                    >
                      View Evidence
                    </a>
                  )}
                  {!c.is_false && (
                    <button
                      className="btn-danger btn-sm"
                      onClick={async () => {
                        const res = await fetch(`${API_BASE}/complaints/${c.id}/mark_false`, { method: 'POST' });
                        if (res.ok) {
                          alert("Complaint marked as false / spam.");
                          fetch(`${API_BASE}/complaints/`).then(r => r.json()).then(setComplaints);
                        }
                      }}
                    >
                      Mark as False / Spam
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
