import React, { useState } from 'react';
import {
  Menu,
  Search,
  Download,
  ExternalLink,
  Bell,
  LogOut,
  Sparkles,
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

  const filteredMenu = menuItems.filter((item) =>
    item.label.toLowerCase().includes(sidebarSearch.toLowerCase())
  );

  return (
    <div className="h-screen overflow-hidden bg-[#F6F7F9] flex text-[#1A2421]">
      {/* Left Sidebar (stationary while main content scrolls) */}
      <aside
        className={`${
          sidebarOpen ? 'w-64' : 'w-0 overflow-hidden'
        } h-full transition-all duration-200 bg-white border-r border-slate-200 flex flex-col shrink-0`}
      >
        {/* Brand */}
        <div className="px-4 py-4 border-b border-slate-100 flex items-center gap-2.5">
          <img
            src="/logo.jpg"
            alt="GRAMSETU AI Logo"
            className="w-9 h-9 rounded-xl object-cover bg-white border border-slate-200 p-0.5 shadow-xs shrink-0"
          />
          <div className="min-w-0">
            <div className="font-serif-display text-base font-bold text-[#1B4332] leading-tight truncate">
              Rural<span className="text-[#D97706]">Setu</span>
            </div>
            <div className="text-[11px] text-slate-500 font-medium truncate">
              {panelSubtitle}
            </div>
          </div>
        </div>

        {/* Sidebar Search */}
        <div className="p-3">
          <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2">
            <Search className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <input
              type="text"
              value={sidebarSearch}
              onChange={(e) => setSidebarSearch(e.target.value)}
              placeholder="Search sections..."
              className="w-full text-xs bg-transparent outline-none text-slate-700 placeholder:text-slate-400"
            />
          </div>
        </div>

        {/* Menu Items */}
        <nav className="flex-1 overflow-y-auto px-3 pb-6 space-y-1">
          {filteredMenu.map((item) => {
            const Icon = item.icon;
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveSection(item.id)}
                className={`w-full flex items-center justify-between px-2.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                  active
                    ? 'bg-[#E8F3EC] text-[#1B4332]'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                      active
                        ? 'bg-[#1B4332] text-white'
                        : 'bg-slate-900 text-white'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                  </span>
                  <span className="truncate">{item.label}</span>
                </div>
                {item.badge > 0 && (
                  <span className="bg-[#D97706] text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
        {/* Top Bar */}
        <header className="bg-white border-b border-slate-200 px-5 py-3 flex flex-wrap items-center justify-between gap-3 sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen((v) => !v)}
              className="p-2 rounded-lg hover:bg-slate-100 text-slate-600 cursor-pointer"
              title="Toggle Sidebar"
            >
              <Menu className="w-4 h-4" />
            </button>
            <h1 className="text-sm font-bold text-slate-900">{panelTitle}</h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {extraHeaderAction}

            <button
              onClick={onExportData}
              className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              Export Data
            </button>

            <button
              onClick={onNavigateHome}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#1B4332] hover:bg-[#143326] text-white text-xs font-bold cursor-pointer transition-colors shadow-2xs"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              View Website
            </button>

            <button className="relative p-2 rounded-full hover:bg-slate-100 text-slate-600 cursor-pointer">
              <Bell className="w-4 h-4" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-red-500" />
            </button>

            {/* Profile Pill matching reference UI */}
            <div className="flex items-center gap-2.5 pl-2 border-l border-slate-200">
              <div className="w-8 h-8 rounded-full bg-[#1B4332] text-white flex items-center justify-center text-xs font-bold">
                {profileInitials}
              </div>
              <div className="hidden md:block leading-tight">
                <div className="text-xs font-bold text-slate-900">{profileName}</div>
                <div className="text-[10px] font-semibold tracking-wider uppercase text-slate-500">
                  {profileRole}
                </div>
              </div>
            </div>

            <button
              onClick={onNavigateHome}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-red-50 hover:bg-red-100 text-red-600 text-xs font-semibold cursor-pointer transition-colors"
              title="Exit Panel"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden lg:inline">Exit</span>
            </button>
          </div>
        </header>

        {/* Workspace */}
        <main className="flex-1 p-5 md:p-6 overflow-y-auto">{children}</main>
      </div>
    </div>
  );
}
