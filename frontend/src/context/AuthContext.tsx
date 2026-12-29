import React, { createContext, useContext, useState, useEffect } from 'react';
import { type User, type AuthContextType } from '../types'; // Adjust path based on your folders
import { API_BASE_URL } from '../config';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [user, setUser] = useState<User | null>(null);
    const [token, setToken] = useState<string | null>(null);
    const [balance, setBalance] = useState<number>(0);
    const [isLoading, setIsLoading] = useState<boolean>(true);

    const TOKEN_KEY = 'authToken';
    const USER_KEY = 'authUser';

    const refreshBalance = (overrideToken?: string) => {
        const activeToken = overrideToken || token || sessionStorage.getItem(TOKEN_KEY);
        if (!activeToken) {
            setBalance(0);
            return;
        }

        fetch(`${API_BASE_URL}/wallets`, {
            headers: {
                'Authorization': `Bearer ${activeToken}`,
                'Content-Type': 'application/json'
            }
        })
        .then(res => {
            if (!res.ok) throw new Error("Sync failed");
            return res.json();
        })
        .then(data => setBalance(Number(data.balance) || 0))
        .catch(err => {
            console.error("Failed to sync wallet state:", err);
            setBalance(0);
        });
    };

    // Run immediately on boot to check if the user was already logged in
    useEffect(() => {
        const savedToken = sessionStorage.getItem(TOKEN_KEY);
        const savedUser = sessionStorage.getItem(USER_KEY);

        if (savedToken && savedUser) {
            try {
                setToken(savedToken);
                setUser(JSON.parse(savedUser));
            } catch {
                sessionStorage.removeItem(TOKEN_KEY);
                sessionStorage.removeItem(USER_KEY);
                setIsLoading(false);
                return;
            }

            fetch(`${API_BASE_URL}/wallets`, {
      headers: { 
        'Authorization': `Bearer ${savedToken}`,
        'Content-Type': 'application/json'
      }
    })
      .then(res => {
        if (!res.ok) throw new Error("Sync failure");
        return res.json();
      })
      .then(data => {
        setBalance(data.balance); // Injects the true balance into the context cloud
        setIsLoading(false);      // Unlocks the screen rendering guard
      })
      .catch(err => {
        console.error("Failed to restore wallet balance on app boot:", err);
        setIsLoading(false);
      });
  } else {
    // No active user credentials found in browser cookies, clear down flags cleanly
    setIsLoading(false);
        }
        
    }, []);

    const login = async (email: string, password: string) => {
        try {
            const response = await fetch(`${API_BASE_URL}/auth/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });

            if (!response.ok) {
                throw new Error('Invalid email or password');
            }

            const data = await response.json(); // Expected response: { token, user }

            setBalance(0);
            setToken(data.token);
            setUser(data.user);

            sessionStorage.setItem(TOKEN_KEY, data.token);
            sessionStorage.setItem(USER_KEY, JSON.stringify(data.user));
            refreshBalance(data.token);
        } catch (error) {
            console.error("Login failed:", error);
            throw error; 
        }
    };

    const register = async (email: string, password: string, fullName: string) => {
    try {
        const response = await fetch(`${API_BASE_URL}/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password, fullName }),
        });

        // 1. If the response is a failure, handle text vs JSON dynamically
        if (!response.ok) {
            const contentType = response.headers.get("content-type");
            let errorMessage = "Registration failed.";

            if (contentType && contentType.includes("application/json")) {
                const errorData = await response.json();
                errorMessage = errorData || errorMessage;
            } else {
                // This captures the plain text "This email address is already registered."
                errorMessage = await response.text(); 
            }

            throw new Error(errorMessage);
        }

        // 2. If successful, parse the login token package payload
        const data = await response.json();

        setBalance(0);
        setToken(data.token);
        setUser(data.user);

        sessionStorage.setItem(TOKEN_KEY, data.token);
        sessionStorage.setItem(USER_KEY, JSON.stringify(data.user));
        refreshBalance(data.token);
    } catch (error) {
        console.error("Registration failed:", error);
        throw error; // Pass it along to Register.tsx to display in the UI banner
    }
};

    const logout = () => {
        setToken(null);
        setUser(null);
        setBalance(0);

        sessionStorage.removeItem(TOKEN_KEY);
        sessionStorage.removeItem(USER_KEY);
    };

    // 2. Calculated state: Clean, derivation that stays perfectly in sync with the user state
    const isAuthenticated = !!user; 

    return (
        <AuthContext.Provider value={{ user, token, balance, isAuthenticated, login, register, logout, isLoading, refreshBalance }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used inside an AuthProvider wrapper');
    }
    return context;
};