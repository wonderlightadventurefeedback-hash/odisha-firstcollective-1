import React, { useState, useEffect } from 'react';
import {
  Search,
  Download,
  ExternalLink,
  Bell,
  LogOut,
  X,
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

  useEffect(() => {
    const t1 = setTimeout(() => setIntroPhase('docking'), 380);
    const t2 = setTimeout(() => setIntroPhase('done'), 1050);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, []);

  const filteredMenu = menuItems.filter((item) =>
    item.label.toLowerCase().includes(sidebarSearch.toLowerCase())
  );

  return (
    <div className="h-screen overflow-hidden bg-gradient-to-br from-[#E4F2EA] via-[#F5F9F6] to-[#FAF5EB] flex text-[#1A2421] relative">
      {/* Intro Splash Animation: Logo starts in center -> glides to top-left corner -> reveals Dashboard */}
      {introPhase !== 'done' && (
        <div
          className={`fixed inset-0 z-[90] pointer-events-none transition-opacity duration-600 ${
            introPhase === 'docking' ? 'opacity-0' : 'opacity-100'
          } bg-gradient-to-br from-[#E4F2EA] via-[#F5F9F6] to-[#FAF5EB]`}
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
              className="w-12 h-12 rounded-full object-cover bg-white border-2 border-[#1B4332] shadow-xl"
            />
            <div
              className={`transition-opacity duration-300 ${
                introPhase === 'center' ? 'opacity-100' : 'opacity-0'
              }`}
            >
              <div className="font-serif-display text-lg font-extrabold text-[#1B4332] leading-none">
                GRAMSETU
              </div>
              <div className="text-[10px] font-bold uppercase tracking-widest text-[#2D6A4F] mt-0.5">
                {panelTitle}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Slim Floating Dark-Forest Pill Sidebar (stationary while workspace scrolls) */}
      {sidebarOpen && (
        <aside className="w-52 h-[calc(100vh-24px)] my-3 ml-3 rounded-[24px] bg-[#0F241B] text-white shadow-[0_24px_50px_-14px_rgba(15,36,27,0.55)] border border-white/10 transition-all duration-300 flex flex-col shrink-0 relative z-40">
          {/* Brand + Close Button */}
          <div className="px-3 py-3.5 border-b border-white/10 flex items-center justify-between gap-2">
            <button
              onClick={() => setSidebarOpen(false)}
              className="flex items-center gap-2 min-w-0 cursor-pointer"
              title="Close Sidebar"
            >
              <img
                src="/logo.jpg"
                alt="GRAMSETU Logo"
                className="w-8 h-8 rounded-full object-cover bg-white border-2 border-[#A7F3D0]/70 shadow-sm shrink-0"
              />
              <div className="min-w-0 text-left">
                <div className="font-serif-display text-xs font-extrabold text-white leading-tight truncate">
                  GRAMSETU
                </div>
                <div className="text-[9px] text-[#A7F3D0] font-medium truncate">
                  {panelSubtitle}
                </div>
              </div>
            </button>

            <button
              onClick={() => setSidebarOpen(false)}
              className="w-6 h-6 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors cursor-pointer shrink-0"
              title="Close Sidebar"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Slim Sidebar Search */}
          <div className="px-2.5 pt-2.5">
            <div className="flex items-center gap-1.5 bg-white/10 border border-white/10 rounded-xl px-2.5 py-1.5">
              <Search className="w-3 h-3 text-white/60 shrink-0" />
              <input
                type="text"
                value={sidebarSearch}
                onChange={(e) => setSidebarSearch(e.target.value)}
                placeholder="Search..."
                className="w-full text-[11px] bg-transparent outline-none text-white placeholder:text-white/50"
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
                      ? 'bg-[#A7F3D0] text-[#0F241B] shadow-[0_0_18px_rgba(167,243,208,0.45)]'
                      : 'text-white/75 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </div>

                  {item.badge > 0 && (
                    <span className="px-1.5 py-0.5 text-[9px] rounded-full font-extrabold bg-[#D97706] text-white shrink-0">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Bottom Exit Pill */}
          <div className="p-2 border-t border-white/10">
            <button
              onClick={onNavigateHome}
              title="Exit to Website"
              className="w-full flex items-center justify-center gap-2 py-2 rounded-xl bg-white/10 hover:bg-red-500/80 text-white text-[11px] font-semibold transition-colors cursor-pointer"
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
        <header className="bg-white/75 backdrop-blur-md border border-white/90 rounded-2xl mx-4 mt-3 px-5 py-2.5 flex flex-wrap items-center justify-between gap-3 sticky top-3 z-30 shadow-[0_8px_28px_-10px_rgba(27,67,50,0.12)]">
          <div className="flex items-center gap-3">
            {!sidebarOpen && (
              <button
                onClick={() => setSidebarOpen(true)}
                className="flex items-center gap-2 p-1 pr-2.5 rounded-full bg-[#0F241B] text-white hover:bg-[#1B4332] transition-all cursor-pointer shadow-sm"
                title="Open Sidebar"
              >
                <img
                  src="/logo.jpg"
                  alt="Open Sidebar"
                  className="w-7 h-7 rounded-full object-cover bg-white border border-[#A7F3D0]"
                />
                <span className="text-[11px] font-bold text-[#A7F3D0]">Menu</span>
              </button>
            )}
            <div>
              <h1 className="text-sm font-extrabold text-[#1A2421] leading-tight">
                {panelTitle}
              </h1>
              <p className="text-[10px] text-[#5C6B63] hidden sm:block">{panelSubtitle}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {extraHeaderAction}

            <button
              onClick={onExportData}
              className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/80 border border-[#E2DDD2] hover:bg-white text-xs font-semibold text-[#1A2421] cursor-pointer transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              Export Data
            </button>

            <button
              onClick={onNavigateHome}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#1B4332] hover:bg-[#143326] text-white text-xs font-bold cursor-pointer transition-colors shadow-xs"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              View Website
            </button>

            <button className="relative p-2 rounded-full bg-white/80 hover:bg-white text-[#43524B] cursor-pointer border border-[#EAE5DA]">
              <Bell className="w-4 h-4" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#D97706]" />
            </button>

            {/* Profile Pill */}
            <div className="flex items-center gap-2.5 pl-2.5 border-l border-[#E2DDD2]">
              <div className="w-8 h-8 rounded-full bg-[#1B4332] text-[#A7F3D0] flex items-center justify-center text-xs font-extrabold shadow-xs">
                {profileInitials}
              </div>
              <div className="hidden md:block leading-tight">
                <div className="text-xs font-bold text-[#1A2421]">{profileName}</div>
                <div className="text-[10px] font-semibold tracking-wider uppercase text-[#5C6B63]">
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
