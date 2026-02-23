import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Calendar,
  History,
  Trophy,
  Settings,
  LogOut,
  Moon,
  Sun,
  Globe,
  Brain,
  Shield,
  Play,
  ChevronLeft,
  ChevronRight,
  Bell,
  Search
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

interface LayoutProps {
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ children }) => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme, language, setLanguage } = useTheme();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);

  const navigation = [
    { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard, color: 'text-violet-400' },
    { name: 'Start Interview', href: '/interview/setup', icon: Play, color: 'text-emerald-400' },
    { name: 'Schedule', href: '/schedule', icon: Calendar, color: 'text-blue-400' },
    { name: 'History', href: '/history', icon: History, color: 'text-orange-400' },
    { name: 'Leaderboard', href: '/leaderboard', icon: Trophy, color: 'text-yellow-400' },
    { name: 'Settings', href: '/settings', icon: Settings, color: 'text-gray-400' },
  ];

  if (user?.role === 'admin') {
    navigation.push({ name: 'Admin Panel', href: '/admin', icon: Shield, color: 'text-red-400' });
  }

  const isActive = (path: string) => location.pathname === path;

  const dark = theme === 'dark';

  return (
    <div className={`min-h-screen flex ${dark ? 'bg-gray-950' : 'bg-slate-50'}`}>
      {/* Sidebar */}
      <aside className={`
        ${collapsed ? 'w-20' : 'w-64'} 
        fixed left-0 top-0 z-40 h-screen 
        ${dark ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'} 
        border-r transition-all duration-300 flex flex-col shadow-2xl
      `}>
        {/* Logo */}
        <div className={`flex items-center ${collapsed ? 'justify-center px-4' : 'px-5'} h-16 border-b ${dark ? 'border-gray-800' : 'border-gray-100'} flex-shrink-0`}>
          <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center shadow-lg flex-shrink-0">
            <Brain className="h-5 w-5 text-white" />
          </div>
          {!collapsed && (
            <div className="ml-3 overflow-hidden">
              <span className="font-bold text-sm bg-gradient-to-r from-violet-500 to-indigo-500 bg-clip-text text-transparent whitespace-nowrap">
                AI Interview Agent
              </span>
              <p className={`text-xs ${dark ? 'text-gray-500' : 'text-gray-400'} whitespace-nowrap`}>Enterprise Platform</p>
            </div>
          )}
        </div>

        {/* Collapse Toggle */}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className={`absolute -right-3 top-20 h-6 w-6 rounded-full ${dark ? 'bg-gray-700 text-gray-300 border-gray-600' : 'bg-white text-gray-600 border-gray-200'} border shadow-md flex items-center justify-center hover:scale-110 transition-transform z-50`}
        >
          {collapsed ? <ChevronRight className="h-3 w-3" /> : <ChevronLeft className="h-3 w-3" />}
        </button>

        {/* User Profile */}
        {!collapsed && (
          <div className={`px-4 py-3 border-b ${dark ? 'border-gray-800' : 'border-gray-100'} flex-shrink-0`}>
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center flex-shrink-0 shadow-lg overflow-hidden">
                {user?.avatar ? (
                  <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
                ) : (
                  <span className="text-white font-bold">{user?.name.charAt(0).toUpperCase()}</span>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className={`text-sm font-semibold truncate ${dark ? 'text-white' : 'text-gray-900'}`}>{user?.name}</p>
                <div className="flex items-center gap-1">
                  <div className="h-1.5 w-1.5 rounded-full bg-emerald-400"></div>
                  <p className={`text-xs truncate ${dark ? 'text-gray-400' : 'text-gray-500'}`}>{user?.role === 'admin' ? 'Administrator' : 'Premium User'}</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {collapsed && (
          <div className={`py-3 border-b ${dark ? 'border-gray-800' : 'border-gray-100'} flex justify-center flex-shrink-0`}>
            <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center shadow-lg overflow-hidden">
              {user?.avatar ? (
                <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
              ) : (
                <span className="text-white font-bold text-sm">{user?.name.charAt(0).toUpperCase()}</span>
              )}
            </div>
          </div>
        )}

        {/* Navigation */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {navigation.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.name}
                to={item.href}
                title={collapsed ? item.name : undefined}
                className={`
                  flex items-center ${collapsed ? 'justify-center px-2' : 'px-3'} py-2.5 rounded-xl text-sm font-medium transition-all duration-200 group relative
                  ${active
                    ? 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-lg shadow-violet-500/25'
                    : dark
                      ? 'text-gray-400 hover:bg-gray-800 hover:text-white'
                      : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                  }
                `}
              >
                <item.icon className={`h-5 w-5 flex-shrink-0 ${active ? 'text-white' : item.color}`} />
                {!collapsed && <span className="ml-3">{item.name}</span>}
                {!collapsed && active && (
                  <div className="ml-auto h-2 w-2 rounded-full bg-white/70"></div>
                )}
                {collapsed && (
                  <div className={`absolute left-full ml-2 px-2 py-1 rounded-lg text-xs whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50 ${dark ? 'bg-gray-700 text-white' : 'bg-gray-900 text-white'}`}>
                    {item.name}
                  </div>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Bottom Controls */}
        <div className={`border-t ${dark ? 'border-gray-800' : 'border-gray-100'} px-3 py-4 space-y-1 flex-shrink-0`}>
          {!collapsed && (
            <div className={`px-3 py-2 rounded-xl mb-2 ${dark ? 'bg-gray-800' : 'bg-gray-50'}`}>
              <div className="flex items-center gap-2">
                <Globe className={`h-4 w-4 flex-shrink-0 ${dark ? 'text-gray-400' : 'text-gray-500'}`} />
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value as any)}
                  className={`flex-1 bg-transparent text-xs outline-none font-medium ${dark ? 'text-gray-300' : 'text-gray-700'}`}
                >
                  <option value="en">🇺🇸 English</option>
                  <option value="es">🇪🇸 Español</option>
                  <option value="fr">🇫🇷 Français</option>
                  <option value="de">🇩🇪 Deutsch</option>
                  <option value="ur">🇵🇰 اردو</option>
                </select>
              </div>
            </div>
          )}

          <button
            onClick={toggleTheme}
            className={`flex w-full items-center ${collapsed ? 'justify-center px-2' : 'px-3'} py-2.5 rounded-xl text-sm font-medium transition-all ${dark ? 'text-gray-400 hover:bg-gray-800 hover:text-white' : 'text-gray-600 hover:bg-gray-100'}`}
          >
            {dark ? <Sun className="h-5 w-5 text-yellow-400" /> : <Moon className="h-5 w-5 text-slate-500" />}
            {!collapsed && <span className="ml-3">{dark ? 'Light Mode' : 'Dark Mode'}</span>}
          </button>

          <button
            onClick={logout}
            className={`flex w-full items-center ${collapsed ? 'justify-center px-2' : 'px-3'} py-2.5 rounded-xl text-sm font-medium transition-all text-red-500 hover:bg-red-500/10`}
          >
            <LogOut className="h-5 w-5 flex-shrink-0" />
            {!collapsed && <span className="ml-3">Sign Out</span>}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className={`flex-1 flex flex-col transition-all duration-300 ${collapsed ? 'ml-20' : 'ml-64'}`}>
        {/* Top Bar */}
        <header className={`h-16 flex items-center justify-between px-6 border-b flex-shrink-0 ${dark ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'} sticky top-0 z-30`}>
          <div className={`flex items-center gap-3 ${dark ? 'bg-gray-800' : 'bg-gray-100'} rounded-xl px-4 py-2 w-72`}>
            <Search className={`h-4 w-4 ${dark ? 'text-gray-400' : 'text-gray-500'}`} />
            <input
              type="text"
              placeholder="Search..."
              className={`bg-transparent text-sm outline-none w-full ${dark ? 'text-gray-300 placeholder-gray-500' : 'text-gray-700 placeholder-gray-400'}`}
            />
          </div>
          <div className="flex items-center gap-3">
            <button className={`relative h-9 w-9 rounded-xl flex items-center justify-center ${dark ? 'bg-gray-800 text-gray-400 hover:text-white' : 'bg-gray-100 text-gray-600 hover:text-gray-900'} transition-colors`}>
              <Bell className="h-5 w-5" />
              <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-violet-500"></span>
            </button>
            <div className={`text-sm font-medium px-3 py-1.5 rounded-xl ${dark ? 'bg-gray-800 text-gray-300' : 'bg-gray-100 text-gray-700'}`}>
              {new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  );
};
