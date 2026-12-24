import React, { useState } from 'react';
import ResidentDashboard from './components/ResidentDashboard';
import ContractorDashboard from './components/ContractorDashboard';
import OfficerDashboard from './components/OfficerDashboard';
import Login from './components/Login';
import { LogOut, Landmark } from 'lucide-react';
import './App.css';

function App() {
  const [user, setUser] = useState(null);

  const handleLogin = (userData) => {
    setUser(userData);
  };

  const handleLogout = () => {
    setUser(null);
  };

  if (!user) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <div className="app-container">
      <div className="app-topbar-stripe" />
      <header className="app-header">
        <div className="app-brand">
          <div className="app-brand-mark">
            <Landmark size={20} strokeWidth={2} />
          </div>
          <div>
            <div className="app-brand-title">TenderStream</div>
            <div className="app-brand-subtitle">Public Procurement &amp; Accountability Portal</div>
          </div>
        </div>

        <div className="app-header-user">
          <div className="user-meta">
            <div className="user-meta-name">{user.username}</div>
            <div className="user-meta-role">
              <span className="mono-font">{user.user_id}</span> &middot; {user.role}
            </div>
          </div>
          <button onClick={handleLogout} className="btn-secondary btn-sm">
            <LogOut size={15} /> Sign Out
          </button>
        </div>
      </header>

      {user.role === 'resident' && <ResidentDashboard handleLogout={handleLogout} user={user} />}
      {user.role === 'contractor' && <ContractorDashboard handleLogout={handleLogout} user={user} />}
      {user.role === 'officer' && <OfficerDashboard handleLogout={handleLogout} user={user} />}
    </div>
  );
}

export default App;
