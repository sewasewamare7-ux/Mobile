import React, { createContext, useContext, useEffect, useState, useCallback, ReactNode } from 'react';
import { supabase } from '@/lib/supabase';
import { Session } from '@supabase/supabase-js';

export interface User {
  id: string;
  email: string | null;
  phone_number: string;
  full_name: string;
  display_name: string | null;
  kyc_level: number;
  kyc_status: string;
  preferred_lang: 'am' | 'en';
  is_active: boolean;
  is_suspended: boolean;
}

export interface UserRole {
  role_id: string;
  role_name: string;
  role_level: number;
  scope_type: string | null;
  scope_id: string | null;
}

interface AuthContextType {
  session: Session | null;
  user: User | null;
  userRoles: UserRole[];
  isLoading: boolean;
  isAuthenticated: boolean;
  signIn: (email: string, password: string) => Promise<{ error: Error | null }>;
  signUp: (email: string, password: string, fullName: string, phone: string) => Promise<{ error: Error | null }>;
  signOut: () => Promise<void>;
  refreshUser: () => Promise<void>;
  hasPermission: (permission: string) => boolean;
  hasRole: (roleName: string) => boolean;
  isStaff: () => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [userRoles, setUserRoles] = useState<UserRole[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchUser = useCallback(async (userId: string) => {
    try {
      const { data: userData, error } = await supabase
        .from('users')
        .select('*')
        .eq('user_id', userId)
        .single();

      if (error) throw error;
      setUser(userData as unknown as User);
    } catch (error) {
      console.error('Error fetching user:', error);
      setUser(null);
    }
  }, []);

  const fetchUserRoles = useCallback(async (userId: string) => {
    try {
      const { data, error } = await supabase
        .from('user_roles')
        .select(`
          role_id,
          scope_type,
          scope_id,
          roles (
            role_id,
            role_name,
            role_level
          )
        `)
        .eq('user_id', userId);

      if (error) throw error;

      const roles = (data || []).map((ur: any) => ({
        role_id: ur.roles.role_id,
        role_name: ur.roles.role_name,
        role_level: ur.roles.role_level,
        scope_type: ur.scope_type,
        scope_id: ur.scope_id,
      }));

      setUserRoles(roles);
    } catch (error) {
      console.error('Error fetching user roles:', error);
      setUserRoles([]);
    }
  }, []);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if (session?.user) {
        fetchUser(session.user.id);
        fetchUserRoles(session.user.id);
      }
      setIsLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      if (session?.user) {
        fetchUser(session.user.id);
        fetchUserRoles(session.user.id);
      } else {
        setUser(null);
        setUserRoles([]);
      }
      setIsLoading(false);
    });

    return () => subscription.unsubscribe();
  }, [fetchUser, fetchUserRoles]);

  const signIn = async (email: string, password: string) => {
    try {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
      return { error: null };
    } catch (error) {
      return { error: error as Error };
    }
  };

  const signUp = async (email: string, password: string, fullName: string, phone: string) => {
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName,
            phone_number: phone,
          },
        },
      });

      if (error) throw error;

      if (data.user) {
        const { error: profileError } = await supabase.from('users').insert({
          user_id: data.user.id,
          full_name: fullName,
          phone_number: phone,
          email: email,
          password_hash: '',
          kyc_level: 0,
          kyc_status: 'UNVERIFIED',
          preferred_lang: 'am',
          is_active: false,
          is_suspended: false,
        });

        if (profileError) throw profileError;
      }

      return { error: null };
    } catch (error) {
      return { error: error as Error };
    }
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    setSession(null);
    setUser(null);
    setUserRoles([]);
  };

  const refreshUser = async () => {
    if (session?.user) {
      await fetchUser(session.user.id);
      await fetchUserRoles(session.user.id);
    }
  };

  const hasPermission = (permission: string): boolean => {
    return userRoles.some(role => role.role_level <= 7);
  };

  const hasRole = (roleName: string): boolean => {
    return userRoles.some(role => role.role_name === roleName);
  };

  const isStaff = (): boolean => {
    return userRoles.some(role => role.role_level <= 9);
  };

  const value: AuthContextType = {
    session,
    user,
    userRoles,
    isLoading,
    isAuthenticated: !!session && !!user,
    signIn,
    signUp,
    signOut,
    refreshUser,
    hasPermission,
    hasRole,
    isStaff,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
