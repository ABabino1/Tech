import React, { useState, useEffect } from 'react';
import { api } from '../api';
import { CheckCircle, LogIn } from 'lucide-react';

export const GoogleAuthButton: React.FC = () => {
  const [authenticated, setAuthenticated] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    checkAuthStatus();
  }, []);

  const checkAuthStatus = async () => {
    try {
      const response = await api.auth.getStatus();
      setAuthenticated(response.data.authenticated);
    } catch (error) {
      console.error('Failed to check auth status:', error);
    }
  };

  const handleAuth = async () => {
    setLoading(true);
    try {
      const response = await api.auth.getGoogleAuthUrl();
      const authUrl = response.data.authUrl;

      // Open auth URL in a new window
      const authWindow = window.open(authUrl, 'Google Authentication', 'width=600,height=700');

      // Poll to check if authentication was successful
      const pollTimer = setInterval(async () => {
        try {
          if (authWindow?.closed) {
            clearInterval(pollTimer);
            await checkAuthStatus();
            setLoading(false);
          }
        } catch (error) {
          clearInterval(pollTimer);
          setLoading(false);
        }
      }, 1000);
    } catch (error) {
      console.error('Failed to get auth URL:', error);
      alert('Failed to initiate Google authentication');
      setLoading(false);
    }
  };

  if (authenticated) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#28a745' }}>
        <CheckCircle size={16} />
        <span>Google Calendar Connected</span>
      </div>
    );
  }

  return (
    <button className="primary" onClick={handleAuth} disabled={loading}>
      <LogIn size={16} style={{ verticalAlign: 'middle', marginRight: '4px' }} />
      {loading ? 'Authenticating...' : 'Connect Google Calendar'}
    </button>
  );
};
