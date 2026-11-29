import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import agentImg from "../../assets/agent.png";
import {
  Home,
  Link2,
  Megaphone,
  BarChart2,
  Settings,
  Bell,
  ArrowRight,
  Sparkles,
  X,
} from "lucide-react";

export default function DashboardSidebar({
  activeTab,
  onSelectTab,
  onBackToWebsite,
  user,
  isOpenMobile,
  onCloseMobile,
  notifications = [],
  unreadCount = 0,
  onOpenNotifications,
  onDismissNotification,
}) {
  const navItems = [
    {
      id: "overview",
      targetTab: "overview",
      label: "Overview",
      icon: Home,
    },
    {
      id: "ad-accounts",
      targetTab: "ad-accounts",
      label: "Ad Accounts",
      icon: Link2,
    },
    {
      id: "campaigns",
      targetTab: "campaigns",
      label: "Campaigns",
      icon: Megaphone,
    },
    {
      id: "reports",
      targetTab: "reports",
      label: "Reports",
      icon: BarChart2,
    },
    {
      id: "notifications",
      targetTab: "notifications",
      label: "Notifications",
      icon: Bell,
      badge: unreadCount > 0 ? unreadCount : null,
    },
    {
      id: "settings",
      targetTab: "settings",
      label: "Settings",
      icon: Settings,
    },
  ];

  const handleItemClick = (targetTab) => {
    if (targetTab === "notifications") {
      if (onOpenNotifications) onOpenNotifications();
    } else {
      onSelectTab(targetTab);
    }
    if (onCloseMobile) onCloseMobile();
  };

  const isCurrentActive = (targetTab) => {
    if (targetTab === "overview") {
      return activeTab === "overview" || activeTab === "dashboard";
    }
    if (targetTab === "ad-accounts") {
      return activeTab === "ad-accounts" || activeTab === "manage-account";
    }
    if (targetTab === "campaigns") {
      return activeTab === "campaigns" || activeTab === "manage-ads";
    }
    return activeTab === targetTab;
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white border-r border-slate-200/80 font-['Plus_Jakarta_Sans',sans-serif] select-none justify-between">
      <div>
        {/* BRAND HEADER */}
        <div className="p-5 sm:p-6 pb-5 flex items-center justify-between">
          <div
            onClick={onBackToWebsite}
            className="flex items-center cursor-pointer group transition-all"
          >
            <img
              src="/ados-logo-dark.png"
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = "/ados-logo.png";
                e.currentTarget.classList.add("brightness-0");
              }}
              alt="ADOS Logo"
              className="h-8 sm:h-9 w-auto object-contain transition-transform duration-200 group-hover:scale-105 select-none"
            />
          </div>
          {onCloseMobile && (
            <button
              onClick={onCloseMobile}
              className="lg:hidden p-1.5 rounded-xl hover:bg-slate-100 text-slate-500 hover:text-slate-800 transition-colors cursor-pointer"
              aria-label="Close navigation"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* NAVIGATION LINKS */}
        <div className="px-3.5 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = isCurrentActive(item.targetTab);

            return (
              <button
                key={item.id}
                onClick={() => handleItemClick(item.targetTab)}
                className={`relative w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer group text-left ${
                  isActive
                    ? "text-[#2563eb] font-bold"
                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
                }`}
              >
                {isActive && (
                  <motion.div
                    layoutId="sidebar-active-tab-indicator"
                    className="absolute inset-0 bg-[#eff6ff] rounded-xl -z-10"
                    transition={{
                      type: "spring",
                      stiffness: 450,
                      damping: 32,
                    }}
                  />
                )}
                <Icon
                  className={`w-4 h-4 transition-colors shrink-0 relative z-10 ${
                    isActive ? "text-[#2563eb]" : "text-slate-400 group-hover:text-slate-600"
                  }`}
                />
                <span className="truncate relative z-10 flex-1">{item.label}</span>
                {item.badge && (
                  <motion.span
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="relative z-10 ml-auto px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-600 text-white leading-none shadow-xs"
                  >
                    {item.badge}
                  </motion.span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* SIDEBAR NOTIFICATIONS & AI AGENT */}
      <div className="p-3.5 space-y-2.5">
        {/* Animated Incoming Notification Card in Sidebar */}
        <AnimatePresence>
          {notifications && notifications.filter((n) => !n.read).length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 14, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.95 }}
              transition={{ type: "spring", stiffness: 380, damping: 26 }}
              className="p-3 rounded-2xl bg-gradient-to-br from-blue-50/90 to-indigo-50/70 border border-blue-200/80 shadow-xs text-xs relative overflow-hidden group"
            >
              <div className="flex items-center justify-between gap-1.5 mb-1.5">
                <div className="flex items-center gap-1.5 text-[11px] font-bold text-blue-900">
                  <span className="w-2 h-2 rounded-full bg-blue-600 animate-ping" />
                  <span>New Alert</span>
                </div>
                {onDismissNotification && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      const unread = notifications.find((n) => !n.read);
                      if (unread) onDismissNotification(unread.id);
                    }}
                    className="text-slate-400 hover:text-slate-600 p-0.5 rounded-md hover:bg-white/60 transition-colors cursor-pointer"
                    title="Dismiss"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {(() => {
                const latest = notifications.find((n) => !n.read) || notifications[0];
                return (
                  <div>
                    <h5 className="font-bold text-slate-800 text-[11px] truncate leading-tight">
                      {latest.title}
                    </h5>
                    <p className="text-slate-500 text-[10px] line-clamp-2 mt-0.5 leading-relaxed">
                      {latest.message}
                    </p>
                    <button
                      type="button"
                      onClick={onOpenNotifications}
                      className="mt-2 text-[10px] font-bold text-blue-600 hover:text-blue-800 flex items-center gap-1 cursor-pointer transition-colors"
                    >
                      <span>View details</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                );
              })()}
            </motion.div>
          )}
        </AnimatePresence>

        {/* BOTTOM "Better Ads. Bigger Results." CARD WITH AI AGENT LOGO */}
        <div className="p-4 rounded-2xl bg-gradient-to-b from-[#f0f7ff] to-[#f8faff] border border-blue-100/90 relative overflow-hidden group">
          <div className="flex items-center justify-between mb-2.5">
            <div className="w-10 h-10 rounded-xl bg-white border border-blue-200/70 p-1 flex items-center justify-center shadow-2xs group-hover:scale-105 transition-transform">
              <img
                src={agentImg}
                alt="ADOS AI Agent"
                className="w-full h-full object-contain"
              />
            </div>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-bold bg-blue-50 text-blue-700 border border-blue-200/60">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              AI Agent
            </span>
          </div>
          <h4 className="text-xs font-bold text-[#0f172a]">
            Better Ads. Bigger Results.
          </h4>
          <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">
            Connect your accounts and get real insights across all platforms.
          </p>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Persistent Sidebar with Smooth Sliding Entrance */}
      <motion.aside
        initial={{ x: -40, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ type: "spring", stiffness: 380, damping: 30 }}
        className="hidden lg:block w-60 shrink-0 h-screen sticky top-0 z-40"
      >
        {sidebarContent}
      </motion.aside>

      {/* Mobile Drawer Overlay */}
      {isOpenMobile && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            onClick={onCloseMobile}
            className="fixed inset-0 bg-black/40 backdrop-blur-xs transition-opacity"
          />
          <div className="relative w-64 max-w-[85vw] h-full shadow-2xl z-10 animate-slideRight">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
}
