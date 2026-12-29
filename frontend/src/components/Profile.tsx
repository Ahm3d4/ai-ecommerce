import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { WalletView } from './WalletView';
import { OrderHistory } from './OrderHistory';

type ProfileTab = 'Overview' | 'Purchase History' | 'Wallet' | 'Profile Settings' | 'Security';

const tabs: Array<{ label: ProfileTab; icon: string }> = [
  { label: 'Overview', icon: '◈' },
  { label: 'Purchase History', icon: '▣' },
  { label: 'Wallet', icon: '◉' },
  { label: 'Profile Settings', icon: '⚙' },
  { label: 'Security', icon: '🔒' }
];

export const Profile = () => {
  const { user, token, logout } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<ProfileTab>('Overview');

  if (!user) {
    return (
      <div style={{ padding: '40px', color: '#ff7961', textAlign: 'center' }}>
        <h3>Error: Profile session missing. Please log in again.</h3>
      </div>
    );
  }

  const initial = user.fullName ? user.fullName[0].toUpperCase() : 'U';
  const panelStyle = { backgroundColor: '#16171d', border: '1px solid #2e303a', borderRadius: '10px', padding: '22px' };

  return (
    <div style={{ color: '#f3f4f6', maxWidth: '1100px', margin: '0 auto', padding: '20px' }}>
      <button
        type="button"
        onClick={() => navigate('/')}
        style={{ backgroundColor: '#1f2028', color: '#f3f4f6', border: '1px solid #2e303a', padding: '10px 20px', borderRadius: '6px', cursor: 'pointer', marginBottom: '24px', fontWeight: 600 }}
      >
        ← Return to Marketplace
      </button>

      <div className="profile-dashboard">
        <aside className="profile-sidebar" style={{ ...panelStyle, padding: '14px', position: 'sticky', top: '84px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '8px 8px 18px', borderBottom: '1px solid #2e303a', marginBottom: '10px' }}>
            <div style={{ width: '38px', height: '38px', borderRadius: '50%', backgroundColor: '#06b6d4', color: '#ffffff', display: 'flex', justifyContent: 'center', alignItems: 'center', fontSize: '17px', fontWeight: 700 }}>{initial}</div>
            <div style={{ minWidth: 0 }}>
              <strong style={{ display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user.fullName}</strong>
              <span style={{ color: '#9ca3af', fontSize: '11px' }}>{user.role === 'Admin' ? 'Administrator' : 'Customer'}</span>
            </div>
          </div>

          {tabs.map(tab => (
            <button
              key={tab.label}
              type="button"
              onClick={() => setActiveTab(tab.label)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                width: '100%',
                padding: '11px 12px',
                marginBottom: '4px',
                borderRadius: '8px',
                border: `1px solid ${activeTab === tab.label ? 'rgba(6, 182, 212, 0.45)' : 'transparent'}`,
                backgroundColor: activeTab === tab.label ? 'rgba(6, 182, 212, 0.14)' : 'transparent',
                color: activeTab === tab.label ? '#e0f2fe' : '#b7bcc7',
                textAlign: 'left',
                cursor: 'pointer',
                fontWeight: activeTab === tab.label ? 700 : 500
              }}
            >
              <span style={{ width: '18px', textAlign: 'center' }}>{tab.icon}</span>
              {tab.label}
            </button>
          ))}
        </aside>

        <main style={{ minWidth: 0 }}>
          <div style={{ ...panelStyle, display: 'flex', alignItems: 'center', gap: '22px', marginBottom: '20px' }}>
            <div style={{ width: '72px', height: '72px', borderRadius: '50%', backgroundColor: '#06b6d4', color: '#ffffff', display: 'flex', justifyContent: 'center', alignItems: 'center', fontSize: '30px', fontWeight: 700 }}>{initial}</div>
            <div>
              <h1 style={{ margin: 0, fontSize: '27px' }}>{user.fullName}</h1>
              <span style={{ display: 'inline-block', marginTop: '6px', color: '#06b6d4', fontSize: '12px', fontWeight: 700, letterSpacing: '0.5px' }}>
                {user.role === 'Admin' ? '🛡️ SYSTEM ADMINISTRATOR' : '🛒 CUSTOMER PROFILE'}
              </span>
            </div>
          </div>

          {activeTab === 'Overview' && (
            <>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px', marginBottom: '20px' }}>
                <div style={panelStyle}><h4 style={{ margin: '0 0 10px', color: '#9ca3af', textTransform: 'uppercase', fontSize: '12px' }}>Registered Email</h4><p style={{ margin: 0, fontWeight: 500 }}>{user.email}</p></div>
                <div style={panelStyle}><h4 style={{ margin: '0 0 10px', color: '#9ca3af', textTransform: 'uppercase', fontSize: '12px' }}>Account ID</h4><code style={{ color: '#06b6d4' }}>USR-000{user.id || 'N/A'}</code></div>
              </div>
              <WalletView />
              <div style={{ marginTop: '24px' }}><OrderHistory /></div>
            </>
          )}

          {activeTab === 'Purchase History' && <OrderHistory />}
          {activeTab === 'Wallet' && <WalletView />}

          {activeTab === 'Profile Settings' && (
            <div style={panelStyle}>
              <h2 style={{ margin: '0 0 8px' }}>Profile Settings</h2>
              <p style={{ color: '#9ca3af', marginTop: 0 }}>Your account details currently stored with the store.</p>
              <label style={{ display: 'block', color: '#9ca3af', fontSize: '12px', marginTop: '22px' }}>FULL NAME</label>
              <div style={{ marginTop: '6px', padding: '12px', backgroundColor: '#1f2028', border: '1px solid #2e303a', borderRadius: '6px' }}>{user.fullName}</div>
              <label style={{ display: 'block', color: '#9ca3af', fontSize: '12px', marginTop: '16px' }}>EMAIL ADDRESS</label>
              <div style={{ marginTop: '6px', padding: '12px', backgroundColor: '#1f2028', border: '1px solid #2e303a', borderRadius: '6px' }}>{user.email}</div>
              <p style={{ color: '#9ca3af', fontSize: '13px', marginBottom: 0, marginTop: '20px' }}>Contact store support if you need to change your account details.</p>
            </div>
          )}

          {activeTab === 'Security' && (
            <div style={panelStyle}>
              <h2 style={{ margin: '0 0 8px' }}>Security</h2>
              <p style={{ color: '#9ca3af', lineHeight: 1.5 }}>Your current session is protected by an authenticated access token stored in this browser session.</p>
              <div style={{ backgroundColor: '#1f2028', border: '1px solid #2e303a', padding: '15px', borderRadius: '6px', color: '#81c784', fontFamily: 'monospace', fontSize: '12px', overflowX: 'auto' }}>
                {token ? `${token.substring(0, 18)}...${token.substring(token.length - 12)}` : 'No active session'}
              </div>
              <hr style={{ border: 0, borderTop: '1px solid #2e303a', margin: '25px 0' }} />
              <button onClick={() => { logout(); navigate('/'); }} style={{ backgroundColor: 'rgba(211, 47, 47, 0.1)', color: '#ff7961', border: '1px solid rgba(211, 47, 47, 0.4)', padding: '10px 20px', borderRadius: '6px', cursor: 'pointer', fontWeight: 700 }}>
                Log Out Account
              </button>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};
