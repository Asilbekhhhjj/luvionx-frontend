import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '../lib/supabase'; // 1-bosqichda yaratgan faylimiz

export type UserRole = 'owner' | 'admin' | 'teacher' | 'student';

export interface User {
  id: string;
  username: string;
  email: string;
  role: UserRole;
  avatar?: string;
  university?: string;
  faculty?: string;
  direction?: string;
  subjects?: string[];
  isBlocked?: boolean;
}

export interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  login: (usernameOrEmail: string, password: string) => Promise<void>;
  register: (username: string, email: string, password: string, role: UserRole) => Promise<void>;
  logout: () => void;
  faceIdLogin: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Sayt yuklanganda login holatini tekshirish
  useEffect(() => {
    const checkUser = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) {
        // 'users' jadvalidan foydalanuvchi ma'lumotlarini (roli va h.k.) olish
        const { data: profile } = await supabase
          .from('users')
          .select('*')
          .eq('email', session.user.email)
          .single();

        if (profile) {
          setUser(profile);
          setIsAuthenticated(true);
        }
      }
    };
    checkUser();
  }, []);

  const login = async (usernameOrEmail: string, password: string) => {
    let email = usernameOrEmail;

    // Agar foydalanuvchi username kiritgan bo'lsa, avval uning emailini topamiz
    if (!usernameOrEmail.includes('@')) {
      const { data: userData, error: findError } = await supabase
        .from('users')
        .select('email')
        .eq('username', usernameOrEmail)
        .single();
      
      if (findError || !userData) throw new Error('Foydalanuvchi topilmadi');
      email = userData.email;
    }

    // Supabase Auth orqali kirish
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) throw error;

    // Profil ma'lumotlarini yuklash
    const { data: profile } = await supabase
      .from('users')
      .select('*')
      .eq('email', email)
      .single();

    if (profile) {
      setUser(profile);
      setIsAuthenticated(true);
    }
  };

  const register = async (username: string, email: string, password: string, role: UserRole) => {
    // 1. Supabase Auth-da ro'yxatdan o'tkazish
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email,
      password,
    });

    if (authError) throw authError;

    // 2. 'users' jadvaliga qo'shimcha ma'lumotlarni qo'shish
    if (authData.user) {
      const { error: dbError } = await supabase
        .from('users')
        .insert([
          { 
            username, 
            email, 
            role,
            avatar: role === 'student' ? '👨‍🎓' : role === 'teacher' ? '👨‍🏫' : '🔐',
            university: "Alisher Navoiy nomidagi Toshkent davlat oʻzbek tili va adabiyoti universiteti"
          }
        ]);

      if (dbError) throw dbError;
      
      // Ro'yxatdan o'tgach avtomatik login
      await login(email, password);
    }
  };

  const logout = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setIsAuthenticated(false);
  };

  const faceIdLogin = async () => {
    // Hozircha demo holatda qoladi
    alert("Face ID ulanishi keyingi bosqichda qo'shiladi");
  };

  return (
    <AuthContext.Provider value={{ user, isAuthenticated, login, register, logout, faceIdLogin }}>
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