import React, { useState, useEffect } from 'react';
import {
  Menu,
  Search,
  Download,
  ExternalLink,
  Bell,
  LogOut,
  ChevronRight,
  ChevronLeft,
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
  const [sidebarExpanded, setSidebarExpanded] = useState(false);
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

      {/* Floating Dark-Forest Pill Sidebar Rail (V22 Style, stationary while workspace scrolls) */}
      <aside
        className={`${
          sidebarExpanded ? 'w-64' : 'w-[74px]'
        } h-[calc(100vh-24px)] my-3 ml-3 rounded-[28px] bg-[#0F241B] text-white shadow-[0_24px_50px_-14px_rgba(15,36,27,0.55)] border border-white/10 transition-all duration-300 flex flex-col shrink-0 relative z-40`}
      >
        {/* Brand + Expand Toggle */}
        <div className="px-3.5 py-4 border-b border-white/10 flex items-center justify-between gap-2">
          <button
            onClick={() => setSidebarExpanded((v) => !v)}
            className="flex items-center gap-2.5 min-w-0 cursor-pointer group"
            title={sidebarExpanded ? 'Collapse Rail' : 'Expand Sidebar'}
          >
            <img
              src="/logo.jpg"
              alt="GRAMSETU Logo"
              className="w-9 h-9 rounded-full object-cover bg-white border-2 border-[#A7F3D0]/70 shadow-sm shrink-0"
            />
            {sidebarExpanded && (
              <div className="min-w-0 text-left">
                <div className="font-serif-display text-sm font-extrabold text-white leading-tight truncate">
                  GRAMSETU
                </div>
                <div className="text-[10px] text-[#A7F3D0] font-medium truncate">
                  {panelSubtitle}
                </div>
              </div>
            )}
          </button>

          <button
            onClick={() => setSidebarExpanded((v) => !v)}
            className="w-6 h-6 rounded-full bg-white/10 hover:bg-[#A7F3D0] hover:text-[#0F241B] flex items-center justify-center transition-colors cursor-pointer shrink-0"
            title={sidebarExpanded ? 'Collapse' : 'Expand'}
          >
            {sidebarExpanded ? (
              <ChevronLeft className="w-3.5 h-3.5" />
            ) : (
              <ChevronRight className="w-3.5 h-3.5" />
            )}
          </button>
        </div>

        {/* Sidebar Search (when expanded) */}
        {sidebarExpanded && (
          <div className="px-3 pt-3">
            <div className="flex items-center gap-2 bg-white/10 border border-white/10 rounded-xl px-3 py-2">
              <Search className="w-3.5 h-3.5 text-white/60 shrink-0" />
              <input
                type="text"
                value={sidebarSearch}
                onChange={(e) => setSidebarSearch(e.target.value)}
                placeholder="Search sections..."
                className="w-full text-xs bg-transparent outline-none text-white placeholder:text-white/50"
              />
            </div>
          </div>
        )}

        {/* Menu Items */}
        <nav className="flex-1 overflow-y-auto px-2.5 py-3 space-y-1.5">
          {filteredMenu.map((item) => {
            const Icon = item.icon;
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveSection(item.id)}
                title={!sidebarExpanded ? item.label : undefined}
                className={`group relative w-full flex items-center ${
                  sidebarExpanded ? 'justify-between px-3 py-2.5' : 'justify-center py-2.5'
                } rounded-2xl text-xs font-semibold transition-all cursor-pointer ${
                  active
                    ? 'bg-[#A7F3D0] text-[#0F241B] shadow-[0_0_22px_rgba(167,243,208,0.5)]'
                    : 'text-white/70 hover:bg-white/10 hover:text-white'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Icon className="w-4 h-4 shrink-0" />
                  {sidebarExpanded && <span className="truncate">{item.label}</span>}
                </div>

                {item.badge > 0 && (
                  <span
                    className={`${
                      sidebarExpanded
                        ? 'px-1.5 py-0.5 text-[10px]'
                        : 'absolute top-1 right-1 w-4 h-4 flex items-center justify-center text-[9px]'
                    } rounded-full font-extrabold bg-[#D97706] text-white`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Bottom Exit Pill */}
        <div className="p-2.5 border-t border-white/10">
          <button
            onClick={onNavigateHome}
            title="Exit to Website"
            className={`w-full flex items-center ${
              sidebarExpanded ? 'justify-start gap-2.5 px-3' : 'justify-center'
            } py-2.5 rounded-2xl bg-white/10 hover:bg-red-500/80 text-white text-xs font-semibold transition-colors cursor-pointer`}
          >
            <LogOut className="w-4 h-4 shrink-0" />
            {sidebarExpanded && <span>Exit to Storefront</span>}
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
        {/* Floating Glassmorphic Top Header */}
        <header className="bg-white/75 backdrop-blur-md border border-white/90 rounded-2xl mx-4 mt-3 px-5 py-2.5 flex flex-wrap items-center justify-between gap-3 sticky top-3 z-30 shadow-[0_8px_28px_-10px_rgba(27,67,50,0.12)]">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarExpanded((v) => !v)}
              className="p-2 rounded-xl hover:bg-[#E8F3EC] text-[#1B4332] cursor-pointer transition-colors"
              title="Toggle Sidebar Labels"
            >
              <Menu className="w-4 h-4" />
            </button>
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
