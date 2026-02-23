import React, { createContext, useContext, useState, useEffect } from 'react';

type Theme = 'light' | 'dark';
type Language = 'en' | 'es' | 'fr' | 'de' | 'ur';

interface ThemeContextType {
  theme: Theme;
  language: Language;
  toggleTheme: () => void;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

const translations: Record<Language, Record<string, string>> = {
  en: {
    welcome: 'Welcome',
    dashboard: 'Dashboard',
    startInterview: 'Start Interview',
    logout: 'Logout',
    login: 'Login',
    register: 'Register',
    // Add more translations as needed
  },
  es: {
    welcome: 'Bienvenido',
    dashboard: 'Panel',
    startInterview: 'Comenzar Entrevista',
    logout: 'Cerrar Sesión',
    login: 'Iniciar Sesión',
    register: 'Registrarse',
  },
  fr: {
    welcome: 'Bienvenue',
    dashboard: 'Tableau de Bord',
    startInterview: 'Commencer l\'Entrevue',
    logout: 'Se Déconnecter',
    login: 'Se Connecter',
    register: 'S\'inscrire',
  },
  de: {
    welcome: 'Willkommen',
    dashboard: 'Armaturenbrett',
    startInterview: 'Interview Starten',
    logout: 'Ausloggen',
    login: 'Anmelden',
    register: 'Registrieren',
  },
  ur: {
    welcome: 'خوش آمدید',
    dashboard: 'ڈیش بورڈ',
    startInterview: 'انٹرویو شروع کریں',
    logout: 'لاگ آوٹ',
    login: 'لاگ ان',
    register: 'رجسٹر',
  },
};

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setTheme] = useState<Theme>('light');
  const [language, setLanguage] = useState<Language>('en');

  useEffect(() => {
    const storedTheme = localStorage.getItem('theme') as Theme;
    const storedLanguage = localStorage.getItem('language') as Language;
    if (storedTheme) setTheme(storedTheme);
    if (storedLanguage) setLanguage(storedLanguage);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
  };

  const handleSetLanguage = (lang: Language) => {
    setLanguage(lang);
    localStorage.setItem('language', lang);
  };

  const t = (key: string): string => {
    return translations[language][key] || key;
  };

  return (
    <ThemeContext.Provider value={{ theme, language, toggleTheme, setLanguage: handleSetLanguage, t }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within ThemeProvider');
  }
  return context;
};
