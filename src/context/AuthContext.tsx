import React, { createContext, useContext, useEffect, useState } from 'react';
import { User as FirebaseUser, onIdTokenChanged, signOut } from 'firebase/auth';
import { auth } from '../lib/firebase.ts';

interface AuthContextType {
  user: any | null;
  dbUser: any | null;
  token: string | null;
  loading: boolean;
  loginAsGuest: () => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<any | null>(null);
  const [dbUser, setDbUser] = useState<any | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // Sync profile from backend using standard or guest token
  const syncProfile = async (accessToken: string, currentUserObj: any) => {
    try {
      const res = await fetch('/api/auth/me', {
        headers: {
          'Authorization': `Bearer ${accessToken}`
        }
      });
      
      if (res.ok) {
        const data = await res.json();
        setDbUser(data.dbUser);
      } else {
        console.error('Failed to sync auth with backend');
        setDbUser({ id: 1, uid: currentUserObj.uid, email: currentUserObj.email });
      }
    } catch (error) {
      console.error('Error syncing auth with backend:', error);
      setDbUser({ id: 1, uid: currentUserObj.uid, email: currentUserObj.email });
    }
  };

  useEffect(() => {
    // Check if guest mode is activated in local storage
    const isGuest = localStorage.getItem('noc_guest_session') === 'true';

    if (isGuest) {
      const mockUser = {
        uid: 'guest-user-uid',
        email: 'guest@noc.net',
        displayName: 'Guest Operator',
        emailVerified: true,
      };
      setUser(mockUser);
      setToken('guest-bypass-token');
      syncProfile('guest-bypass-token', mockUser).finally(() => {
        setLoading(false);
      });
      return;
    }

    // Otherwise fallback to normal firebase stream (or if guest is false)
    const unsubscribe = onIdTokenChanged(auth, async (currentUser) => {
      setLoading(true);
      if (currentUser) {
        try {
          const idToken = await currentUser.getIdToken(true);
          setUser(currentUser);
          setToken(idToken);
          await syncProfile(idToken, currentUser);
        } catch (error) {
          console.error('Error handling auth state change:', error);
          setUser(null);
          setToken(null);
          setDbUser(null);
        }
      } else {
        setUser(null);
        setToken(null);
        setDbUser(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const loginAsGuest = async () => {
    setLoading(true);
    localStorage.setItem('noc_guest_session', 'true');
    const mockUser = {
      uid: 'guest-user-uid',
      email: 'guest@noc.net',
      displayName: 'Guest Operator',
      emailVerified: true,
    };
    setUser(mockUser);
    setToken('guest-bypass-token');
    await syncProfile('guest-bypass-token', mockUser);
    setLoading(false);
  };

  const logout = async () => {
    setLoading(true);
    localStorage.removeItem('noc_guest_session');
    setUser(null);
    setToken(null);
    setDbUser(null);
    try {
      await signOut(auth);
    } catch (error) {
      console.error('Logout failed:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthContext.Provider value={{ user, dbUser, token, loading, loginAsGuest, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
