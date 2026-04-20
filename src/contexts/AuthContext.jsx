import React, { createContext, useState, useEffect, useContext } from 'react';
import { useSupabase } from './SupabaseContext';
import { toast } from '@/components/ui/use-toast';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const { supabase } = useSupabase();
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [userRole, setUserRole] = useState(null);
    const [isAdmin, setIsAdmin] = useState(false);

    const fetchUserRole = async (currentUser) => {
        if (!currentUser) {
            setUserRole(null);
            setIsAdmin(false);
            return null;
        }

        const maxRetries = 2;
        let lastError = null;

        for (let attempt = 0; attempt < maxRetries; attempt++) {
            try {
                // Add a timeout to prevent hanging
                const controller = new AbortController();
                const timeoutId = setTimeout(() => controller.abort(), 5000);

                // First check user_roles table for admin role
                const { data: roleData, error: roleError } = await supabase
                    .from('user_roles')
                    .select('role')
                    .eq('user_id', currentUser.id)
                    .eq('role', 'admin')
                    .maybeSingle();

                clearTimeout(timeoutId);

                if (roleData) {
                    setUserRole('admin');
                    setIsAdmin(true);
                    return 'admin';
                }

                // Fallback to user_profiles if user_roles doesn't have data
                if (!roleError) {
                    const { data: profileData, error: profileError } = await supabase
                        .from('user_profiles')
                        .select('role')
                        .eq('id', currentUser.id)
                        .single();

                    if (profileError && profileError.code !== 'PGRST116') {
                        throw profileError;
                    }

                    const role = profileData ? profileData.role : null;
                    setUserRole(role);
                    setIsAdmin(role === 'admin');
                    return role;
                }

                setUserRole(null);
                setIsAdmin(false);
                return null;
            } catch (error) {
                lastError = error;
                console.warn(`Attempt ${attempt + 1}/${maxRetries} failed:`, error?.message || error);

                if (attempt < maxRetries - 1) {
                    // Wait before retrying
                    await new Promise(resolve => setTimeout(resolve, 1000 * (attempt + 1)));
                }
            }
        }

        // After all retries failed
        console.error('Error fetching user role after retries:', lastError?.message || lastError);
        setUserRole(null);
        setIsAdmin(false);
        return null;
    };

    useEffect(() => {
        const initializeAuth = async () => {
            try {
                const { data: { session }, error: sessionError } = await supabase.auth.getSession();

                if (sessionError) {
                    console.error('Error getting session:', sessionError?.message || sessionError);
                }

                const currentUser = session ? session.user : null;
                setUser(currentUser);
                if (currentUser) {
                    await fetchUserRole(currentUser);
                }
            } catch (error) {
                console.error('Auth initialization error:', error?.message || error);
                // Continue loading even if auth fails
            } finally {
                setLoading(false);
            }
        };

        initializeAuth();

        const { data: authListener } = supabase.auth.onAuthStateChange(
            async (event, session) => {
                try {
                    const currentUser = session ? session.user : null;
                    setUser(currentUser);
                    if (currentUser) {
                        await fetchUserRole(currentUser);
                    } else {
                        setUserRole(null);
                    }
                } catch (error) {
                    console.error('Auth state change error:', error?.message || error);
                } finally {
                    setLoading(false);
                }
            }
        );

        return () => {
            if (authListener?.subscription) {
                authListener.subscription.unsubscribe();
            }
        };
    }, [supabase]);

    const signIn = async (email, password) => {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) return { user: null, role: null, error };

        const role = await fetchUserRole(data.user);
        return { user: data.user, role, error: null };
    };

    const value = {
        user,
        loading,
        userRole,
        isAdmin,
        signIn,
        signOut: () => supabase.auth.signOut(),
        refreshRole: () => fetchUserRole(user),
    };

    return (
        <AuthContext.Provider value={value}>
            {!loading && children}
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
