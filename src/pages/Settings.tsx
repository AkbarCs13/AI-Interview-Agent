import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { Layout } from '../components/Layout';
import {
  Settings, User, Bell, Shield, Globe, Moon, Sun,
  Save, CheckCircle2, Key, Trash2, Download, Volume2, Camera
} from 'lucide-react';

export const SettingsPage: React.FC = () => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme, language, setLanguage } = useTheme();
  const [activeTab, setActiveTab] = useState('profile');
  const [name, setName] = useState(user?.name || '');
  const [email] = useState(user?.email || '');
  const [notifications, setNotifications] = useState({ email: true, browser: false, reminders: true, results: true });
  const [saved, setSaved] = useState(false);

  const dark = theme === 'dark';

  const handleSave = async () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const clearData = () => {
    if (confirm('Clear all interview history? This cannot be undone.')) {
      localStorage.removeItem('interviewSessions');
      localStorage.removeItem('scheduledInterviews');
      alert('Data cleared successfully!');
    }
  };

  const tabs = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'appearance', label: 'Appearance', icon: Moon },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'privacy', label: 'Privacy & Data', icon: Shield },
    { id: 'accessibility', label: 'Accessibility', icon: Globe },
  ];

  const card = `rounded-2xl border ${dark ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'} shadow-sm`;

  const Toggle = ({ value, onChange }: { value: boolean; onChange: (v: boolean) => void }) => (
    <div onClick={() => onChange(!value)} className={`h-6 w-11 rounded-full transition-colors cursor-pointer ${value ? 'bg-violet-600' : dark ? 'bg-gray-700' : 'bg-gray-300'}`}>
      <div className={`h-5 w-5 rounded-full bg-white shadow mt-0.5 transition-transform ${value ? 'translate-x-5' : 'translate-x-0.5'}`}></div>
    </div>
  );

  return (
    <Layout>
      <div className={`min-h-screen p-6 ${dark ? 'bg-gray-950' : 'bg-slate-50'}`}>
        <div className="mb-6">
          <h1 className={`text-2xl font-bold ${dark ? 'text-white' : 'text-gray-900'}`}>
            <Settings className="inline h-6 w-6 mr-2 text-violet-500" />
            Settings
          </h1>
          <p className={`text-sm mt-1 ${dark ? 'text-gray-400' : 'text-gray-500'}`}>Manage your account preferences</p>
        </div>

        <div className="flex gap-6">
          {/* Sidebar Tabs */}
          <div className={`${card} p-2 h-fit w-56 flex-shrink-0`}>
            {tabs.map(tab => (
              <button key={tab.id} onClick={() => setActiveTab(tab.id)}
                className={`flex w-full items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${activeTab === tab.id ? 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white' : dark ? 'text-gray-400 hover:bg-gray-800 hover:text-white' : 'text-gray-600 hover:bg-gray-100'}`}
              >
                <tab.icon className="h-4 w-4" /> {tab.label}
              </button>
            ))}
          </div>

          {/* Content */}
          <div className="flex-1 space-y-6">
            {/* Profile */}
            {activeTab === 'profile' && (
              <div className={`${card} p-6`}>
                <h2 className={`text-lg font-bold mb-6 ${dark ? 'text-white' : 'text-gray-900'}`}>Profile Information</h2>
                <div className="flex items-center gap-4 mb-6">
                  <div className="relative group">
                    <div className="h-20 w-20 rounded-2xl bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center shadow-lg overflow-hidden">
                      {user?.avatar ? (
                        <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
                      ) : (
                        <span className="text-3xl font-black text-white">{user?.name.charAt(0)}</span>
                      )}
                    </div>
                    <label htmlFor="photo-upload" className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity rounded-2xl cursor-pointer">
                      <div className="text-center">
                        <Camera className="w-5 h-5 text-white mx-auto" />
                        <span className="text-xs text-white font-medium block mt-1">Change Photo</span>
                      </div>
                    </label>
                    <input
                      id="photo-upload"
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          const reader = new FileReader();
                          reader.onload = (event) => {
                            const data = event.target?.result as string;
                            if (user) {
                              user.avatar = data;
                              const users = JSON.parse(localStorage.getItem('users') || '[]');
                              const idx = users.findIndex((u: any) => u.id === user.id);
                              if (idx >= 0) users[idx].avatar = data;
                              localStorage.setItem('users', JSON.stringify(users));
                              const current = JSON.parse(localStorage.getItem('currentUser') || '{}');
                              current.avatar = data;
                              localStorage.setItem('currentUser', JSON.stringify(current));
                              window.location.reload();
                            }
                          };
                          reader.readAsDataURL(file);
                        }
                      }}
                      className="hidden"
                    />
                  </div>
                  <div>
                    <p className={`font-bold text-lg ${dark ? 'text-white' : 'text-gray-900'}`}>Akbar Ali</p>
                    <p className={`text-sm ${dark ? 'text-gray-400' : 'text-gray-500'}`}>{user?.email}</p>
                    <span className={`inline-flex mt-1 text-xs px-2 py-0.5 rounded-full ${user?.role === 'admin' ? 'bg-rose-500/10 text-rose-500' : 'bg-violet-500/10 text-violet-500'}`}>
                      {user?.role === 'admin' ? '👑 Administrator' : '✨ Premium User'}
                    </span>
                  </div>
                </div>
                <div className="space-y-4">
                  <div>
                    <label className={`block text-sm font-medium mb-2 ${dark ? 'text-gray-300' : 'text-gray-700'}`}>Full Name</label>
                    <input value={name} onChange={e => setName(e.target.value)}
                      className={`w-full px-4 py-3 rounded-xl border outline-none text-sm transition-all focus:border-violet-500 ${dark ? 'bg-gray-800 border-gray-700 text-white' : 'bg-white border-gray-200 text-gray-900'}`}
                    />
                  </div>
                  <div>
                    <label className={`block text-sm font-medium mb-2 ${dark ? 'text-gray-300' : 'text-gray-700'}`}>Email Address</label>
                    <input value={email} disabled
                      className={`w-full px-4 py-3 rounded-xl border outline-none text-sm opacity-60 cursor-not-allowed ${dark ? 'bg-gray-800 border-gray-700 text-white' : 'bg-gray-50 border-gray-200 text-gray-900'}`}
                    />
                    <p className={`text-xs mt-1 ${dark ? 'text-gray-500' : 'text-gray-400'}`}>Email cannot be changed for security reasons</p>
                  </div>
                  <div>
                    <label className={`block text-sm font-medium mb-2 ${dark ? 'text-gray-300' : 'text-gray-700'}`}>Member Since</label>
                    <input value={user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'} disabled
                      className={`w-full px-4 py-3 rounded-xl border outline-none text-sm opacity-60 cursor-not-allowed ${dark ? 'bg-gray-800 border-gray-700 text-white' : 'bg-gray-50 border-gray-200 text-gray-900'}`}
                    />
                  </div>
                  <button onClick={handleSave} className={`flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-sm transition-all ${saved ? 'bg-emerald-500 text-white' : 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white hover:scale-105 shadow-lg'}`}>
                    {saved ? <><CheckCircle2 className="h-4 w-4" /> Saved!</> : <><Save className="h-4 w-4" /> Save Changes</>}
                  </button>
                </div>
              </div>
            )}

            {/* Appearance */}
            {activeTab === 'appearance' && (
              <div className={`${card} p-6`}>
                <h2 className={`text-lg font-bold mb-6 ${dark ? 'text-white' : 'text-gray-900'}`}>Appearance</h2>
                <div className="space-y-6">
                  <div>
                    <p className={`font-medium mb-3 ${dark ? 'text-gray-200' : 'text-gray-800'}`}>Theme</p>
                    <div className="grid grid-cols-2 gap-3">
                      <button onClick={() => dark && toggleTheme()} className={`flex items-center gap-3 p-4 rounded-xl border-2 transition-all ${!dark ? 'border-violet-500 bg-violet-500/10' : dark ? 'border-gray-700 hover:border-gray-600' : 'border-gray-200'}`}>
                        <div className="h-10 w-10 rounded-xl bg-white border border-gray-200 flex items-center justify-center shadow-sm">
                          <Sun className="h-5 w-5 text-amber-500" />
                        </div>
                        <div className="text-left">
                          <p className={`font-medium text-sm ${dark ? 'text-gray-300' : 'text-gray-900'}`}>Light</p>
                          <p className={`text-xs ${dark ? 'text-gray-500' : 'text-gray-400'}`}>Clean & bright</p>
                        </div>
                        {!dark && <CheckCircle2 className="ml-auto h-5 w-5 text-violet-500" />}
                      </button>
                      <button onClick={() => !dark && toggleTheme()} className={`flex items-center gap-3 p-4 rounded-xl border-2 transition-all ${dark ? 'border-violet-500 bg-violet-500/10' : 'border-gray-200 hover:border-gray-300'}`}>
                        <div className="h-10 w-10 rounded-xl bg-gray-900 flex items-center justify-center shadow-sm">
                          <Moon className="h-5 w-5 text-violet-400" />
                        </div>
                        <div className="text-left">
                          <p className={`font-medium text-sm ${dark ? 'text-gray-200' : 'text-gray-900'}`}>Dark</p>
                          <p className={`text-xs ${dark ? 'text-gray-400' : 'text-gray-500'}`}>Easy on eyes</p>
                        </div>
                        {dark && <CheckCircle2 className="ml-auto h-5 w-5 text-violet-500" />}
                      </button>
                    </div>
                  </div>
                  <div>
                    <p className={`font-medium mb-3 ${dark ? 'text-gray-200' : 'text-gray-800'}`}>Language</p>
                    <div className="grid grid-cols-3 gap-2">
                      {[
                        { value: 'en', label: '🇺🇸 English' },
                        { value: 'es', label: '🇪🇸 Español' },
                        { value: 'fr', label: '🇫🇷 Français' },
                        { value: 'de', label: '🇩🇪 Deutsch' },
                        { value: 'ur', label: '🇵🇰 اردو' },
                      ].map(lang => (
                        <button key={lang.value} onClick={() => setLanguage(lang.value as any)}
                          className={`py-2.5 px-3 rounded-xl text-sm font-medium transition-all ${language === lang.value ? 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white' : dark ? 'bg-gray-800 text-gray-300 hover:bg-gray-700' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
                        >
                          {lang.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Notifications */}
            {activeTab === 'notifications' && (
              <div className={`${card} p-6`}>
                <h2 className={`text-lg font-bold mb-6 ${dark ? 'text-white' : 'text-gray-900'}`}>Notification Preferences</h2>
                <div className="space-y-4">
                  {[
                    { key: 'email', label: 'Email Notifications', desc: 'Receive results and updates via email', icon: Bell },
                    { key: 'browser', label: 'Browser Notifications', desc: 'Push notifications in browser', icon: Bell },
                    { key: 'reminders', label: 'Interview Reminders', desc: '30 min before scheduled interview', icon: Bell },
                    { key: 'results', label: 'Result Analysis', desc: 'Detailed AI feedback after each session', icon: Bell },
                  ].map(item => (
                    <div key={item.key} className={`flex items-center justify-between p-4 rounded-xl ${dark ? 'bg-gray-800' : 'bg-gray-50'}`}>
                      <div className="flex items-center gap-3">
                        <item.icon className={`h-5 w-5 ${dark ? 'text-gray-400' : 'text-gray-500'}`} />
                        <div>
                          <p className={`font-medium text-sm ${dark ? 'text-white' : 'text-gray-900'}`}>{item.label}</p>
                          <p className={`text-xs ${dark ? 'text-gray-400' : 'text-gray-500'}`}>{item.desc}</p>
                        </div>
                      </div>
                      <Toggle value={notifications[item.key as keyof typeof notifications]} onChange={v => setNotifications(prev => ({ ...prev, [item.key]: v }))} />
                    </div>
                  ))}
                </div>
                <button onClick={handleSave} className={`mt-6 flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-sm transition-all ${saved ? 'bg-emerald-500 text-white' : 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white hover:scale-105 shadow-lg'}`}>
                  {saved ? <><CheckCircle2 className="h-4 w-4" /> Saved!</> : <><Save className="h-4 w-4" /> Save Preferences</>}
                </button>
              </div>
            )}

            {/* Privacy */}
            {activeTab === 'privacy' && (
              <div className="space-y-4">
                <div className={`${card} p-6`}>
                  <h2 className={`text-lg font-bold mb-4 ${dark ? 'text-white' : 'text-gray-900'}`}>
                    <Shield className="inline h-5 w-5 mr-2 text-violet-500" />
                    Privacy & Security
                  </h2>
                  <div className="space-y-3">
                    <button className={`flex items-center gap-3 w-full p-4 rounded-xl border transition-all ${dark ? 'border-gray-700 hover:bg-gray-800' : 'border-gray-200 hover:bg-gray-50'}`}>
                      <Key className={`h-5 w-5 ${dark ? 'text-gray-400' : 'text-gray-500'}`} />
                      <div className="text-left">
                        <p className={`font-medium text-sm ${dark ? 'text-white' : 'text-gray-900'}`}>Change Password</p>
                        <p className={`text-xs ${dark ? 'text-gray-400' : 'text-gray-500'}`}>Update your account password</p>
                      </div>
                    </button>
                    <button onClick={() => {
                      const data = { sessions: localStorage.getItem('interviewSessions'), scheduled: localStorage.getItem('scheduledInterviews') };
                      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
                      const url = URL.createObjectURL(blob); 
                      const a = document.createElement('a');
                      a.href = url; 
                      a.download = 'my-interview-data.json'; 
                      a.click();
                    }} className={`flex items-center gap-3 w-full p-4 rounded-xl border transition-all ${dark ? 'border-gray-700 hover:bg-gray-800' : 'border-gray-200 hover:bg-gray-50'}`}>
                      <Download className={`h-5 w-5 ${dark ? 'text-gray-400' : 'text-gray-500'}`} />
                      <div className="text-left">
                        <p className={`font-medium text-sm ${dark ? 'text-white' : 'text-gray-900'}`}>Export My Data</p>
                        <p className={`text-xs ${dark ? 'text-gray-400' : 'text-gray-500'}`}>Download all interview history</p>
                      </div>
                    </button>
                    <button onClick={clearData} className={`flex items-center gap-3 w-full p-4 rounded-xl border border-rose-500/30 bg-rose-500/5 hover:bg-rose-500/10 transition-all`}>
                      <Trash2 className="h-5 w-5 text-rose-500" />
                      <div className="text-left">
                        <p className="font-medium text-sm text-rose-500">Clear Interview History</p>
                        <p className="text-xs text-rose-400">Permanently delete all sessions</p>
                      </div>
                    </button>
                  </div>
                </div>
                <div className={`${card} p-6`}>
                  <h3 className={`font-bold mb-3 ${dark ? 'text-white' : 'text-gray-900'}`}>Danger Zone</h3>
                  <button onClick={logout} className="flex items-center gap-3 w-full p-4 rounded-xl border border-rose-500/30 bg-rose-500/5 hover:bg-rose-500/10 transition-all">
                    <Shield className="h-5 w-5 text-rose-500" />
                    <div className="text-left">
                      <p className="font-medium text-sm text-rose-500">Sign Out</p>
                      <p className="text-xs text-rose-400">Log out from all sessions</p>
                    </div>
                  </button>
                </div>
              </div>
            )}

            {/* Accessibility */}
            {activeTab === 'accessibility' && (
              <div className={`${card} p-6`}>
                <h2 className={`text-lg font-bold mb-6 ${dark ? 'text-white' : 'text-gray-900'}`}>
                  <Globe className="inline h-5 w-5 mr-2 text-violet-500" />
                  Accessibility & Audio
                </h2>
                <div className="space-y-4">
                  {[
                    { label: 'Text-to-Speech', desc: 'Read questions aloud automatically', icon: Volume2 },
                    { label: 'High Contrast Mode', desc: 'Increase visual contrast for better readability', icon: Sun },
                    { label: 'Reduced Motion', desc: 'Disable animations for accessibility', icon: Globe },
                  ].map(item => (
                    <div key={item.label} className={`flex items-center justify-between p-4 rounded-xl ${dark ? 'bg-gray-800' : 'bg-gray-50'}`}>
                      <div className="flex items-center gap-3">
                        <item.icon className={`h-5 w-5 ${dark ? 'text-gray-400' : 'text-gray-500'}`} />
                        <div>
                          <p className={`font-medium text-sm ${dark ? 'text-white' : 'text-gray-900'}`}>{item.label}</p>
                          <p className={`text-xs ${dark ? 'text-gray-400' : 'text-gray-500'}`}>{item.desc}</p>
                        </div>
                      </div>
                      <Toggle value={false} onChange={() => {}} />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
};
