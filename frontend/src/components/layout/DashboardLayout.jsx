import React, { useState, useEffect, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  Calendar,
  ChevronDown,
  Bell,
  Menu,
  Settings as SettingsIcon,
  LogOut,
  User,
  Check,
  X,
  Clock,
  CheckCheck,
  Sparkles,
} from "lucide-react";
import DashboardSidebar from "./DashboardSidebar";

export const DATE_RANGE_OPTIONS = [
  { id: "TODAY", label: "Today" },
  { id: "YESTERDAY", label: "Yesterday" },
  { id: "LAST_7_DAYS", label: "Last 7 days" },
  { id: "LAST_14_DAYS", label: "Last 14 days" },
  { id: "LAST_30_DAYS", label: "Last 30 days" },
  { id: "THIS_MONTH", label: "This month" },
  { id: "LAST_MONTH", label: "Last month" },
];

export default function DashboardLayout({
  children,
  user,
  onLogout,
  dateRange = "LAST_30_DAYS",
  onDateRangeChange,
  searchQuery = "",
  onSearchChange,
}) {
  const navigate = useNavigate();
  const location = useLocation();

  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [isDateRangeOpen, setIsDateRangeOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);

  // Live Notifications State
  const [notifications, setNotifications] = useState([
    {
      id: "notif-1",
      title: "Connected Accounts Synced",
      message: "Google Ads & Meta Ads telemetry metrics were refreshed successfully.",
      time: "2m ago",
      read: false,
      type: "success",
    },
    {
      id: "notif-2",
      title: "Snapchat Marketing API Ready",
      message: "Snapchat integration endpoint is active and ready for live campaign sync.",
      time: "45m ago",
      read: false,
      type: "info",
    },
    {
      id: "notif-3",
      title: "Budget Pacing Normal",
      message: "All active campaigns are spending within the allocated daily budgets.",
      time: "2h ago",
      read: true,
      type: "neutral",
    },
  ]);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const handleMarkAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const handleDismissNotification = (id) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  const dateMenuRef = useRef(null);
  const userMenuRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dateMenuRef.current && !dateMenuRef.current.contains(event.target)) {
        setIsDateRangeOpen(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(event.target)) {
        setIsUserMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const getActiveTab = () => {
    const path = location.pathname;
    if (path.includes("ad-accounts") || path.includes("manage-account")) return "ad-accounts";
    if (path.includes("campaigns") || path.includes("manage-ads")) return "campaigns";
    if (path.includes("reports")) return "reports";
    if (path.includes("settings")) return "settings";
    return "overview";
  };

  const activeTab = getActiveTab();

  const handleNavigateTab = (tabId) => {
    switch (tabId) {
      case "overview":
      case "dashboard":
        navigate("/dashboard");
        break;
      case "ad-accounts":
      case "manage-account":
        navigate("/ad-accounts");
        break;
      case "campaigns":
      case "manage-ads":
        navigate("/campaigns");
        break;
      case "reports":
        navigate("/reports");
        break;
      case "settings":
        navigate("/settings");
        break;
      case "notifications":
        setIsNotificationsOpen(true);
        break;
      default:
        navigate("/dashboard");
    }
  };

  const handleLogoutAction = () => {
    if (onLogout) {
      onLogout();
    } else {
      localStorage.removeItem("ados_token");
      localStorage.removeItem("ados_user");
      navigate("/");
    }
  };

  const selectedDateOption = DATE_RANGE_OPTIONS.find((o) => o.id === dateRange) || DATE_RANGE_OPTIONS[4];

  // Derive user name and initials
  const userName = user?.name || "John Doe";
  const userPlan = user?.plan || "Pro Plan";
  const userInitials = userName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="min-h-screen w-full bg-[#f8fafc] text-[#0f172a] font-['Nunito_Sans',sans-serif] flex selection:bg-blue-600 selection:text-white">
      {/* 1. SIDEBAR */}
      <DashboardSidebar
        activeTab={activeTab}
        onSelectTab={handleNavigateTab}
        onBackToWebsite={() => navigate("/")}
        user={user || { name: "Advertiser" }}
        isOpenMobile={isMobileSidebarOpen}
        onCloseMobile={() => setIsMobileSidebarOpen(false)}
        notifications={notifications}
        unreadCount={unreadCount}
        onOpenNotifications={() => setIsNotificationsOpen(true)}
        onDismissNotification={handleDismissNotification}
      />

      {/* 2. MAIN APP CANVAS */}
      <div className="flex-1 min-w-0 flex flex-col min-h-screen">
        {/* TOP HEADER */}
        <header className="sticky top-0 z-30 w-full bg-white/95 backdrop-blur-md border-b border-slate-200/80 transition-all">
          <div className="px-3 sm:px-6 lg:px-8 h-16 sm:h-18 flex items-center justify-between gap-2 sm:gap-4">
            {/* Left: Mobile menu toggle & Search input */}
            <div className="flex items-center gap-2 sm:gap-3 flex-1 min-w-0 max-w-xs sm:max-w-md">
              <button
                onClick={() => setIsMobileSidebarOpen(true)}
                className="lg:hidden p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 cursor-pointer shrink-0"
                aria-label="Open navigation menu"
              >
                <Menu className="w-5 h-5" />
              </button>

              <div className="relative w-full max-w-[140px] xs:max-w-[200px] sm:max-w-80">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  placeholder="Search anything..."
                  value={searchQuery}
                  onChange={(e) => onSearchChange && onSearchChange(e.target.value)}
                  className="w-full pl-9 pr-3.5 py-1.5 sm:py-2 rounded-xl bg-slate-50 border border-slate-200/80 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10 transition-all truncate"
                />
              </div>
            </div>

            {/* Right: Date Range Selector, Notification Bell, User Menu */}
            <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
              {/* Date Range Dropdown */}
              <div className="relative" ref={dateMenuRef}>
                <button
                  type="button"
                  onClick={() => setIsDateRangeOpen(!isDateRangeOpen)}
                  className="px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-xl bg-white border border-slate-200/80 hover:border-slate-300 text-xs font-semibold text-slate-700 flex items-center gap-1.5 sm:gap-2 cursor-pointer shadow-2xs hover:bg-slate-50/50 transition-all"
                >
                  <Calendar className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                  <span className="hidden xs:inline">{selectedDateOption.label}</span>
                  <motion.span
                    animate={{ rotate: isDateRangeOpen ? 180 : 0 }}
                    transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                    className="flex items-center shrink-0"
                  >
                    <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                  </motion.span>
                </button>

                <AnimatePresence>
                  {isDateRangeOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: -6, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -4, scale: 0.97 }}
                      transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                      className="absolute right-0 mt-1.5 w-48 bg-white/95 backdrop-blur-xl rounded-2xl shadow-[0_18px_42px_-12px_rgba(15,23,42,0.16)] border border-slate-200/90 p-1.5 z-50 text-xs"
                    >
                      {DATE_RANGE_OPTIONS.map((option) => (
                        <button
                          key={option.id}
                          type="button"
                          onClick={() => {
                            if (onDateRangeChange) onDateRangeChange(option.id);
                            setIsDateRangeOpen(false);
                          }}
                          className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-left cursor-pointer transition-colors ${
                            dateRange === option.id
                              ? "bg-blue-50 text-blue-600 font-bold"
                              : "text-slate-700 hover:bg-slate-50"
                          }`}
                        >
                          <span>{option.label}</span>
                          {dateRange === option.id && <Check className="w-3.5 h-3.5" />}
                        </button>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Notification Bell (Red dot removed per user instruction) */}
              <button
                type="button"
                onClick={() => setIsNotificationsOpen(true)}
                className="p-2 sm:p-2.5 rounded-full hover:bg-slate-100 text-slate-600 relative cursor-pointer transition-colors"
                aria-label="View notifications"
                title="Notifications"
              >
                <Bell className="w-4 h-4" />
              </button>

              {/* User Profile Pill */}
              <div className="relative" ref={userMenuRef}>
                <button
                  type="button"
                  onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                  className="flex items-center gap-1.5 sm:gap-2.5 p-1 sm:pl-1.5 sm:pr-2.5 rounded-full hover:bg-slate-100 transition-colors cursor-pointer select-none"
                >
                  <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-blue-100 text-[#2563eb] font-bold text-xs flex items-center justify-center shrink-0">
                    {userInitials}
                  </div>
                  <div className="hidden sm:flex flex-col text-left">
                    <span className="text-xs font-bold text-[#0f172a] leading-tight">
                      {userName}
                    </span>
                    <span className="text-[10px] text-slate-400 font-medium leading-none">
                      {userPlan}
                    </span>
                  </div>
                  <motion.span
                    animate={{ rotate: isUserMenuOpen ? 180 : 0 }}
                    transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                    className="flex items-center shrink-0"
                  >
                    <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                  </motion.span>
                </button>

                <AnimatePresence>
                  {isUserMenuOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: -6, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -4, scale: 0.97 }}
                      transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                      className="absolute right-0 mt-1.5 w-52 bg-white/95 backdrop-blur-xl rounded-2xl shadow-[0_18px_42px_-12px_rgba(15,23,42,0.16)] border border-slate-200/90 p-1.5 z-50 text-xs"
                    >
                      <div className="px-3 py-2 border-b border-slate-100">
                        <p className="font-bold text-slate-900 truncate">{userName}</p>
                        <p className="text-[10px] text-slate-400 truncate">{user?.email || "user@ados.io"}</p>
                      </div>

                      <button
                        onClick={() => {
                          setIsUserMenuOpen(false);
                          navigate("/settings");
                        }}
                        className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-slate-700 hover:bg-slate-50 font-medium cursor-pointer text-left mt-1"
                      >
                        <SettingsIcon className="w-3.5 h-3.5 text-slate-400" />
                        Settings
                      </button>

                      <div className="border-t border-slate-100 my-1" />

                      <button
                        onClick={() => {
                          setIsUserMenuOpen(false);
                          handleLogoutAction();
                        }}
                        className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-red-600 hover:bg-red-50 font-semibold cursor-pointer text-left"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        Sign Out
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </header>

        {/* MAIN BODY */}
        <main className="flex-1 w-full max-w-[1400px] mx-auto p-3.5 sm:p-6 lg:p-8 overflow-x-hidden">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            className="w-full"
          >
            {children}
          </motion.div>
        </main>
      </div>

      {/* 3. ANIMATED SLIDE-OUT NOTIFICATION SIDEBAR DRAWER */}
      <AnimatePresence>
        {isNotificationsOpen && (
          <div className="fixed inset-0 z-50 overflow-hidden">
            {/* Backdrop Blur Overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setIsNotificationsOpen(false)}
              className="fixed inset-0 bg-slate-900/25 backdrop-blur-xs cursor-pointer"
            />

            {/* Sliding Sidebar Drawer with Spring Animation */}
            <motion.aside
              initial={{ x: "100%", opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: "100%", opacity: 0 }}
              transition={{ type: "spring", stiffness: 350, damping: 32 }}
              className="fixed top-0 right-0 h-full w-full max-w-sm sm:max-w-md bg-white shadow-2xl border-l border-slate-200/90 z-50 flex flex-col justify-between overflow-hidden"
            >
              {/* Drawer Header */}
              <div className="p-4 sm:p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50/70">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center shadow-2xs">
                    <Bell className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                      <span>Notifications</span>
                      {unreadCount > 0 && (
                        <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-600 text-white leading-none">
                          {unreadCount}
                        </span>
                      )}
                    </h3>
                    <p className="text-[11px] text-slate-500">Live platform alerts & campaign syncs</p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  {unreadCount > 0 && (
                    <button
                      onClick={handleMarkAllRead}
                      className="text-xs font-semibold text-blue-600 hover:text-blue-800 transition-colors cursor-pointer px-2 py-1 rounded-lg hover:bg-blue-50 flex items-center gap-1"
                      title="Mark all as read"
                    >
                      <CheckCheck className="w-3.5 h-3.5" />
                      <span>Mark all read</span>
                    </button>
                  )}
                  <button
                    onClick={() => setIsNotificationsOpen(false)}
                    className="p-1.5 rounded-xl hover:bg-slate-200/70 text-slate-400 hover:text-slate-700 transition-colors cursor-pointer"
                    aria-label="Close notification panel"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Notification Cards List with Staggered Entrance Animations */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {notifications.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-64 text-center p-6 text-slate-400">
                    <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 mb-3">
                      <Bell className="w-6 h-6" />
                    </div>
                    <p className="font-bold text-slate-700 text-sm">No notifications</p>
                    <p className="text-xs text-slate-400 mt-1">You are all caught up with all platforms.</p>
                  </div>
                ) : (
                  notifications.map((notif, index) => (
                    <motion.div
                      key={notif.id}
                      initial={{ opacity: 0, x: 25 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      transition={{ duration: 0.25, delay: index * 0.05 }}
                      className={`p-3.5 rounded-2xl border transition-all ${
                        notif.read
                          ? "bg-slate-50/70 border-slate-200/60 text-slate-600"
                          : "bg-blue-50/40 border-blue-200/90 shadow-2xs text-slate-900"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                          {!notif.read && (
                            <span className="w-2 h-2 rounded-full bg-blue-600 shrink-0" />
                          )}
                          <h4 className="text-xs font-bold leading-tight text-slate-900">
                            {notif.title}
                          </h4>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <span className="text-[10px] text-slate-400 font-medium">
                            {notif.time}
                          </span>
                          <button
                            onClick={() => handleDismissNotification(notif.id)}
                            className="text-slate-300 hover:text-slate-600 p-0.5 rounded cursor-pointer transition-colors"
                            title="Dismiss"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                      <p className="text-[11px] text-slate-500 mt-1.5 leading-relaxed">
                        {notif.message}
                      </p>
                    </motion.div>
                  ))
                )}
              </div>

              {/* Drawer Footer */}
              <div className="p-3.5 border-t border-slate-100 bg-slate-50/60 flex items-center justify-between text-[11px] text-slate-500">
                <span>{notifications.length} platform events</span>
                {notifications.length > 0 && (
                  <button
                    onClick={() => setNotifications([])}
                    className="text-slate-400 hover:text-slate-700 cursor-pointer font-semibold transition-colors"
                  >
                    Clear all
                  </button>
                )}
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
