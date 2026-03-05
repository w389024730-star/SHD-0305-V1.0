'use client';

import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { UserPermission } from '@/lib/types';
import { useAuth } from './AuthContext';

interface UserPermissionContextType {
  permissions: UserPermission | null;
  isAdmin: boolean;
  loading: boolean;
  refreshPermissions: () => Promise<void>;
  hasAccessToBrand: (brandId: string) => boolean;
  hasAccessToChannel: (brandId: string, channelId: string) => boolean;
}

const UserPermissionContext = createContext<UserPermissionContextType | undefined>(undefined);

export function UserPermissionProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [permissions, setPermissions] = useState<UserPermission | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);

  const refreshPermissions = async () => {
    if (!user?.email) {
      setPermissions(null);
      setIsAdmin(false);
      setLoading(false);
      return;
    }

    try {
      console.log('Fetching permissions for:', user.email);
      const response = await fetch('/api/auth/permissions', {
        headers: {
          'x-user-email': user.email,
        },
      });
      const data = await response.json();

      console.log('Permissions API response:', data);

      if (data.success) {
        setPermissions(data.permissions);
        setIsAdmin(data.isAdmin);
        console.log('User permissions:', data.permissions);
        console.log('Is admin:', data.isAdmin);
      } else {
        setPermissions(null);
        setIsAdmin(false);
      }
    } catch (error) {
      console.error('Error fetching permissions:', error);
      setPermissions(null);
      setIsAdmin(false);
    }

    setLoading(false);
  };

  useEffect(() => {
    if (user) {
      refreshPermissions();
    } else {
      setPermissions(null);
      setIsAdmin(false);
      setLoading(false);
    }
  }, [user]);

  const hasAccessToBrand = (brandId: string): boolean => {
    if (isAdmin) return true;
    if (!permissions) return false;
    return brandId in permissions.accessibleBrands;
  };

  const hasAccessToChannel = (brandId: string, channelId: string): boolean => {
    if (isAdmin) return true;
    if (!permissions) return false;
    
    const brandAccess = permissions.accessibleBrands[brandId];
    if (!brandAccess) return false;
    
    if (brandAccess.allChannels) return true;
    if (brandAccess.channels) return brandAccess.channels.includes(channelId);
    
    return false;
  };

  return (
    <UserPermissionContext.Provider
      value={{
        permissions,
        isAdmin,
        loading,
        refreshPermissions,
        hasAccessToBrand,
        hasAccessToChannel,
      }}
    >
      {children}
    </UserPermissionContext.Provider>
  );
}

export function useUserPermissions() {
  const context = useContext(UserPermissionContext);
  if (context === undefined) {
    throw new Error('useUserPermissions must be used within a UserPermissionProvider');
  }
  return context;
}
