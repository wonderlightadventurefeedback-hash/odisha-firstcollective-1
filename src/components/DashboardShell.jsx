import React, { useState, useEffect } from 'react';
import {
  Search,
  Download,
  ExternalLink,
  Bell,
  LogOut,
  X,
  Sun,
  Moon,
} from 'lucide-react';

export default function DashboardShell({
  panelTitle,
  panelSubtitle,
  menuItems,
  activeSection,
  setActiveSection,
  profileName,
  profileRole,
  profileInitials,
  onNavigateHome,
  onExportData,
  extraHeaderAction,
  children,
}) {
  const [sidebarSearch, setSidebarSearch] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [introPhase, setIntroPhase] = useState('center'); // 'center' -> 'docking' -> 'done'
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem('gs_dash_theme') === 'dark' ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  });
  const [waveTarget, setWaveTarget] = useState(null); // null | 'dark' | 'light'

  useEffect(() => {
    const t1 = setTimeout(() => setIntroPhase('docking'), 380);
    const t2 = setTimeout(() => setIntroPhase('done'), 1050);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, []);

  const toggleTheme = () => {
    const next = theme === 'light' ? 'dark' : 'light';
    setWaveTarget(next);
    setTimeout(() => {
      setTheme(next);
      try {
        localStorage.setItem('gs_dash_theme', next);
      } catch {
        // ignore
      }
    }, 240);
    setTimeout(() => {
      setWaveTarget(null);
    }, 680);
  };

  const isDark = theme === 'dark';

  const filteredMenu = menuItems.filter((item) =>
    item.label.toLowerCase().includes(sidebarSearch.toLowerCase())
  );

  return (
    <div
      className={`h-screen overflow-hidden flex relative transition-colors duration-300 ${
        isDark
          ? 'dash-dark bg-[#050507] text-white'
          : 'dash-light bg-gradient-to-br from-white via-[#F0F7FF] to-[#DBEAFE] text-[#0F172A]'
      }`}
    >
      {/* Top-Right to Bottom Wave Overlay on Theme Switch */}
      {waveTarget && (
        <div
          className={`fixed inset-0 z-[110] pointer-events-none animate-theme-wave ${
            waveTarget === 'dark'
              ? 'bg-[#050507]'
              : 'bg-gradient-to-br from-white via-[#EFF6FF] to-[#BFDBFE]'
          }`}
        />
      )}

      {/* Intro Splash Animation: Logo starts in center -> glides to top-left corner -> reveals Dashboard */}
      {introPhase !== 'done' && (
        <div
          className={`fixed inset-0 z-[90] pointer-events-none transition-opacity duration-600 ${
            introPhase === 'docking' ? 'opacity-0' : 'opacity-100'
          } ${
            isDark
              ? 'bg-[#050507]'
              : 'bg-gradient-to-br from-white via-[#F0F7FF] to-[#DBEAFE]'
          }`}
        >
          <div
            className={`fixed transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] flex items-center gap-3 ${
              introPhase === 'center'
                ? 'top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 scale-125'
                : 'top-[28px] left-[28px] translate-x-0 translate-y-0 scale-100'
            }`}
          >
            <img
              src="/logo.jpg"
              alt="GRAMSETU"
              className={`w-12 h-12 rounded-full object-cover bg-white border-2 shadow-xl ${
                isDark ? 'border-white' : 'border-[#1D4ED8]'
              }`}
            />
            <div
              className={`transition-opacity duration-300 ${
                introPhase === 'center' ? 'opacity-100' : 'opacity-0'
              }`}
            >
              <div
                className={`font-serif-display text-lg font-extrabold leading-none ${
                  isDark ? 'text-white' : 'text-[#1E3A8A]'
                }`}
              >
                GRAMSETU
              </div>
              <div
                className={`text-[10px] font-bold uppercase tracking-widest mt-0.5 ${
                  isDark ? 'text-slate-400' : 'text-[#2563EB]'
                }`}
              >
                {panelTitle}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Slim Floating Pill Sidebar (stationary while workspace scrolls) */}
      {sidebarOpen && (
        <aside
          className={`w-52 h-[calc(100vh-24px)] my-3 ml-3 rounded-[24px] transition-all duration-300 flex flex-col shrink-0 relative z-40 border ${
            isDark
              ? 'bg-[#0B0D12] text-white border-white/10 shadow-[0_24px_50px_-14px_rgba(0,0,0,0.85)]'
              : 'bg-gradient-to-b from-[#DCFCE7] to-[#BBF7D0] text-[#14532D] border-[#86EFAC] shadow-[0_24px_50px_-14px_rgba(22,163,74,0.2)]'
          }`}
        >
          {/* Brand + Close Button */}
          <div
            className={`px-3 py-3.5 border-b flex items-center justify-between gap-2 ${
              isDark ? 'border-white/10' : 'border-[#86EFAC]/70'
            }`}
          >
            <button
              onClick={() => setSidebarOpen(false)}
              className="flex items-center gap-2 min-w-0 cursor-pointer"
              title="Close Sidebar"
            >
              <img
                src="/logo.jpg"
                alt="GRAMSETU Logo"
                className={`w-8 h-8 rounded-full object-cover bg-white border-2 shadow-sm shrink-0 ${
                  isDark ? 'border-white/80' : 'border-[#16A34A]/60'
                }`}
              />
              <div className="min-w-0 text-left">
                <div
                  className={`font-serif-display text-xs font-extrabold leading-tight truncate ${
                    isDark ? 'text-white' : 'text-[#14532D]'
                  }`}
                >
                  GRAMSETU
                </div>
                <div
                  className={`text-[9px] font-medium truncate ${
                    isDark ? 'text-slate-400' : 'text-[#166534]'
                  }`}
                >
                  {panelSubtitle}
                </div>
              </div>
            </button>

            <button
              onClick={() => setSidebarOpen(false)}
              className={`w-6 h-6 rounded-full flex items-center justify-center transition-colors cursor-pointer shrink-0 ${
                isDark
                  ? 'bg-white/10 hover:bg-white/20 text-white'
                  : 'bg-[#15803D]/15 hover:bg-[#15803D]/25 text-[#14532D]'
              }`}
              title="Close Sidebar"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Slim Sidebar Search */}
          <div className="px-2.5 pt-2.5">
            <div
              className={`flex items-center gap-1.5 border rounded-xl px-2.5 py-1.5 ${
                isDark
                  ? 'bg-white/10 border-white/10'
                  : 'bg-white/75 border-[#86EFAC]'
              }`}
            >
              <Search
                className={`w-3 h-3 shrink-0 ${
                  isDark ? 'text-white/60' : 'text-[#166534]'
                }`}
              />
              <input
                type="text"
                value={sidebarSearch}
                onChange={(e) => setSidebarSearch(e.target.value)}
                placeholder="Search..."
                className={`w-full text-[11px] bg-transparent outline-none ${
                  isDark
                    ? 'text-white placeholder:text-white/50'
                    : 'text-[#14532D] placeholder:text-[#166534]/60'
                }`}
              />
            </div>
          </div>

          {/* Menu Items */}
          <nav className="flex-1 overflow-y-auto px-2 py-2.5 space-y-1">
            {filteredMenu.map((item) => {
              const Icon = item.icon;
              const active = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveSection(item.id)}
                  className={`w-full flex items-center justify-between px-2.5 py-2 rounded-xl text-[11px] font-semibold transition-all cursor-pointer ${
                    active
                      ? isDark
                        ? 'bg-white text-black shadow-md'
                        : 'bg-[#15803D] text-white shadow-md'
                      : isDark
                      ? 'text-white/75 hover:bg-white/10 hover:text-white'
                      : 'text-[#14532D]/85 hover:bg-[#15803D]/10 hover:text-[#14532D]'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </div>

                  {item.badge > 0 && (
                    <span className="px-1.5 py-0.5 text-[9px] rounded-full font-extrabold bg-[#2563EB] text-white shrink-0">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Bottom Exit Pill */}
          <div
            className={`p-2 border-t ${
              isDark ? 'border-white/10' : 'border-[#86EFAC]/70'
            }`}
          >
            <button
              onClick={onNavigateHome}
              title="Exit to Website"
              className={`w-full flex items-center justify-center gap-2 py-2 rounded-xl text-[11px] font-semibold transition-colors cursor-pointer ${
                isDark
                  ? 'bg-white/10 hover:bg-red-500/80 text-white'
                  : 'bg-[#15803D]/15 hover:bg-red-500 hover:text-white text-[#14532D]'
              }`}
            >
              <LogOut className="w-3.5 h-3.5 shrink-0" />
              <span>Exit</span>
            </button>
          </div>
        </aside>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
        {/* Floating Glassmorphic Top Header */}
        <header
          className={`backdrop-blur-md border rounded-2xl mx-4 mt-3 px-5 py-2.5 flex flex-wrap items-center justify-between gap-3 sticky top-3 z-30 transition-colors ${
            isDark
              ? 'bg-[#0F1117]/90 border-white/10 shadow-[0_8px_28px_-10px_rgba(0,0,0,0.8)]'
              : 'bg-white/85 border-blue-100 shadow-[0_8px_28px_-10px_rgba(30,58,138,0.12)]'
          }`}
        >
          <div className="flex items-center gap-3">
            {!sidebarOpen && (
              <button
                onClick={() => setSidebarOpen(true)}
                className={`flex items-center gap-2 p-1 pr-2.5 rounded-full transition-all cursor-pointer shadow-sm ${
                  isDark
                    ? 'bg-white text-black hover:bg-slate-200'
                    : 'bg-[#1E3A8A] text-white hover:bg-[#1D4ED8]'
                }`}
                title="Open Sidebar"
              >
                <img
                  src="/logo.jpg"
                  alt="Open Sidebar"
                  className="w-7 h-7 rounded-full object-cover bg-white border border-white/60"
                />
                <span className="text-[11px] font-bold">Menu</span>
              </button>
            )}
            <div>
              <h1
                className={`text-sm font-extrabold leading-tight ${
                  isDark ? 'text-white' : 'text-[#0F172A]'
                }`}
              >
                {panelTitle}
              </h1>
              <p
                className={`text-[10px] hidden sm:block ${
                  isDark ? 'text-slate-400' : 'text-slate-500'
                }`}
              >
                {panelSubtitle}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {extraHeaderAction}

            <button
              onClick={onExportData}
              className={`hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-semibold cursor-pointer transition-colors ${
                isDark
                  ? 'bg-[#161922] border-white/10 text-slate-200 hover:bg-[#1F2430]'
                  : 'bg-white border-blue-100 text-slate-700 hover:bg-blue-50'
              }`}
            >
              <Download className="w-3.5 h-3.5" />
              Export Data
            </button>

            <button
              onClick={onNavigateHome}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-white text-xs font-bold cursor-pointer transition-colors shadow-xs ${
                isDark
                  ? 'bg-[#2563EB] hover:bg-[#1D4ED8]'
                  : 'bg-[#1E3A8A] hover:bg-[#1D4ED8]'
              }`}
            >
              <ExternalLink className="w-3.5 h-3.5" />
              View Website
            </button>

            {/* Dark / Light Mode Wave Toggle Button */}
            <button
              onClick={toggleTheme}
              title={isDark ? 'Switch to Light Mode (White & Blue)' : 'Switch to Dark Mode (Black)'}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-bold cursor-pointer transition-all ${
                isDark
                  ? 'bg-white text-black border-white hover:bg-slate-200'
                  : 'bg-[#0F172A] text-white border-[#0F172A] hover:bg-[#1E293B]'
              }`}
            >
              {isDark ? <Sun className="w-3.5 h-3.5 text-amber-500" /> : <Moon className="w-3.5 h-3.5 text-blue-300" />}
              <span className="hidden sm:inline">{isDark ? 'Light' : 'Dark'}</span>
            </button>

            <button
              className={`relative p-2 rounded-full cursor-pointer border ${
                isDark
                  ? 'bg-[#161922] border-white/10 text-slate-300 hover:bg-[#1F2430]'
                  : 'bg-white border-blue-100 text-slate-600 hover:bg-blue-50'
              }`}
            >
              <Bell className="w-4 h-4" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#2563EB]" />
            </button>

            {/* Profile Pill */}
            <div
              className={`flex items-center gap-2.5 pl-2.5 border-l ${
                isDark ? 'border-white/10' : 'border-blue-100'
              }`}
            >
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-extrabold shadow-xs ${
                  isDark ? 'bg-white text-black' : 'bg-[#1E3A8A] text-white'
                }`}
              >
                {profileInitials}
              </div>
              <div className="hidden md:block leading-tight">
                <div className={`text-xs font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                  {profileName}
                </div>
                <div
                  className={`text-[10px] font-semibold tracking-wider uppercase ${
                    isDark ? 'text-slate-400' : 'text-slate-500'
                  }`}
                >
                  {profileRole}
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Workspace */}
        <main
          className={`flex-1 px-4 md:px-6 py-5 overflow-y-auto transition-all duration-700 ${
            introPhase === 'center'
              ? 'opacity-0 translate-y-3'
              : 'opacity-100 translate-y-0'
          }`}
        >
          {children}
        </main>
      </div>
    </div>
  );
}
