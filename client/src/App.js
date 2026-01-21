import React, { useState, useEffect } from 'react';
import Upload from './components/Upload';
import Analysis from './components/Analysis';
import Login from './components/Login';
import ReportHistory from './components/ReportHistory';

function App() {
  const [token, setToken] = useState(null);
  const [user, setUser] = useState('');
  const [theme, setTheme] = useState('dark');
  const [refreshReports, setRefreshReports] = useState(0);
  
  // --- 1. NEW STATE: Counts how many times we uploaded ---
  const [refreshEvidence, setRefreshEvidence] = useState(0); 
  // ------------------------------------------------------

  // Check login & Load saved theme on startup
  useEffect(() => {
    const savedToken = localStorage.getItem('token');
    const savedUser = localStorage.getItem('username');
    if (savedToken) {
      setToken(savedToken);
      setUser(savedUser);
    }
  }, []);

  // Apply theme class
  useEffect(() => {
    document.body.className = theme;
  }, [theme]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('username');
    setToken(null);
    setUser('');
  };

  const toggleTheme = () => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark');
  };

  if (!token) {
    return (
        <div className="App fade-in">
            <header className="login-header">
                <h1>🕵️‍♂️ Ballistics Tool</h1>
            </header>
            <Login setToken={(t) => {
                setToken(t);
                setUser(localStorage.getItem('username'));
            }} />
        </div>
    );
  }

  return (
    <div className="App slide-in">
      <header className="dashboard-header">
        <div className="brand">
            <h1>🕵️‍♂️ Ballistics Dashboard</h1>
        </div>
        
        <div className="controls">
            <button onClick={toggleTheme} className="theme-btn">
                {theme === 'dark' ? '☀️ Light Mode' : '🌙 Dark Mode'}
            </button>
            <span className="user-tag">Agent: <strong>{user}</strong></span>
            <button onClick={handleLogout} className="logout-btn">Logout</button>
        </div>
      </header>

      {/* --- 2. TELL UPLOAD TO SIGNAL WHEN DONE --- */}
      <Upload onUploadSuccess={() => setRefreshEvidence(prev => prev + 1)} />
      
      <div className="divider"></div>
      
      {/* --- 3. TELL ANALYSIS TO LISTEN FOR THE SIGNAL --- */}
      <Analysis 
          onSave={() => setRefreshReports(prev => prev + 1)} 
          refreshTrigger={refreshEvidence} 
      />
      
      <div className="divider"></div>
      
      <ReportHistory refreshTrigger={refreshReports} />
    </div>
  );
}

export default App;