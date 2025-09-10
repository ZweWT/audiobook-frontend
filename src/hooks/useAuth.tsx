import { useState, useEffect } from 'react';

export type UserRole = 'admin' | 'user';

export const useAuth = () => {
  const [role, setRole] = useState<UserRole>('user');

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedRole = localStorage.getItem('role') as UserRole | null;
      if (savedRole) setRole(savedRole);
    }
  }, []);

  const signInAsAdmin = () => {
    localStorage.setItem('role', 'admin');
    setRole('admin');
  };

  const signInAsUser = () => {
    localStorage.setItem('role', 'user');
    setRole('user');
  };

  const signOut = () => {
    localStorage.removeItem('role');
    setRole('user');
  };

  return {
    role,
    isAdmin: role === 'admin',
    signInAsAdmin,
    signInAsUser,
    signOut,
  };
};
