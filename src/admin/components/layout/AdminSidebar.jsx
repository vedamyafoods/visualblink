import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  Kanban,
  Palette,
  Package,
  Layers,
  Grid,
  Sparkles,
  Calculator,
  Image as ImageIcon,
  Users,
  Truck,
  ShieldCheck,
  ChevronLeft,
  ChevronRight,
  Printer,
  UserCheck,
  ArrowLeftRight,
  X,
  LogOut,
  CreditCard,
  Share2,
  FileCode,
  Video,
  BookOpen,
  Images
} from 'lucide-react';
import { useAdmin } from '../../context/AdminContext';
import { useAuth } from '../../../context/AuthContext';
import { BRANDING } from '../../../config/branding';

export const AdminSidebar = ({ onSwitchToWebsite, isMobileOpen, onCloseMobileSidebar }) => {
  const { logout } = useAuth();
  const {
    activeTab,
    setActiveTab,
    sidebarCollapsed,
    setSidebarCollapsed,
    userRole,
    setUserRole,
    expressOrdersCount,
    pendingArtworkCount
  } = useAdmin();

  const navItems = [
    {
      group: "Operations",
      items: [
        { id: 'dashboard', label: 'Dashboard Overview', icon: LayoutDashboard },
        {
          id: 'orders',
          label: 'Orders & Tracking',
          icon: Kanban,
          badge: expressOrdersCount > 0 ? `${expressOrdersCount} Express` : null,
          badgeColor: 'bg-red-500 text-white animate-pulse'
        },
        {
          id: 'installments',
          label: 'Installments & Collections',
          icon: CreditCard,
          badge: 'Cashfree',
          badgeColor: 'bg-purple-600 text-white'
        },
        // Hiding Dedicated Design Assistance Hub per architecture consolidation
        // { 
        //   id: 'design_desk', 
        //   label: 'Custom Design Desk', 
        //   icon: Palette, 
        //   badge: pendingArtworkCount > 0 ? `${pendingArtworkCount} Pending` : null,
        //   badgeColor: 'bg-amber-500 text-white'
        // },
      ]
    },
    {
      group: "Catalog & Pricing",
      items: [
        { id: 'catalog', label: 'Product Catalog', icon: Package },
        {
          id: 'social_media',
          label: 'Social Media & Digital',
          icon: Share2,
          badge: 'Services',
          badgeColor: 'bg-purple-600 text-white'
        },
        {
          id: 'growth_plans',
          label: 'Growth Studio Plans',
          icon: Sparkles,
          badge: 'Packages',
          badgeColor: 'bg-gradient-to-r from-purple-600 to-pink-600 text-white'
        },
        {
          id: 'instagram_reels',
          label: 'Instagram Reels',
          icon: Video,
          badge: 'Homepage',
          badgeColor: 'bg-gradient-to-r from-pink-600 to-purple-600 text-white'
        },
        {
          id: 'our_works',
          label: 'Our Works Gallery',
          icon: Images,
          badge: 'Portfolio',
          badgeColor: 'bg-gradient-to-r from-[#025afc] to-cyan-500 text-white'
        },
        {
          id: 'blogs',
          label: 'Blogs & Articles',
          icon: BookOpen,
          badge: 'SEO',
          badgeColor: 'bg-indigo-600 text-white'
        },
        {
          id: 'templates',
          label: 'Templates',
          icon: FileCode,
          badge: 'CDR Files',
          badgeColor: 'bg-emerald-600 text-white'
        },
        {
          id: 'category_manager',
          label: 'Categories & Subcats',
          icon: Grid,
          badge: 'Catalog',
          badgeColor: 'bg-blue-600 text-white'
        },
        // { id: 'print_matrix', label: 'Options & Finishes Matrix', icon: Layers, badge: 'Global', badgeColor: 'bg-blue-600 text-white' },
        { id: 'homepage_customizer', label: 'Homepage Studio', icon: Sparkles, badge: 'Live', badgeColor: 'bg-gradient-to-r from-[#025afc] to-amber-500 text-white' },
        { id: 'pricing', label: 'Pricing Engine', icon: Calculator },
        { id: 'cloudinary', label: 'Cloudinary Asset Hub', icon: ImageIcon },
      ]
    },
    {
      group: "Management",
      items: [
        { id: 'crm', label: 'Customer Directory', icon: Users },
        { id: 'logistics', label: 'Dispatch & Logistics', icon: Truck },
        { id: 'rbac', label: 'RBAC & Security', icon: ShieldCheck },
      ]
    }
  ];

  const handleSelectTab = (tabId) => {
    setActiveTab(tabId);
    if (onCloseMobileSidebar) onCloseMobileSidebar();
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white text-slate-800 border-r border-slate-200/85 select-none shadow-sm">
      {/* Brand Header */}
      <div className="h-16 flex items-center justify-between px-4 border-b border-slate-100 shrink-0">
        <div className="flex items-center gap-3 overflow-hidden">
          {(!sidebarCollapsed || isMobileOpen) ? (
            <div className="flex flex-col">
              <img src={BRANDING.logoUrl} alt={BRANDING.logoAlt} className="h-8 w-auto object-contain" />
              <span className="text-[9px] uppercase font-bold tracking-widest text-blue-600 mt-1">
                Backoffice Ops v2.4
              </span>
            </div>
          ) : (
            <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0">
              <img src={BRANDING.logoUrl} alt={BRANDING.logoAlt} className="h-6 w-auto object-contain" />
            </div>
          )}
        </div>

        {/* Desktop Collapse Button */}
        <button
          onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
          className="hidden lg:flex p-1.5 rounded-lg bg-slate-50 text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
          title={sidebarCollapsed ? "Expand Sidebar" : "Collapse Sidebar"}
        >
          {sidebarCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>

        {/* Mobile Close Button */}
        {isMobileOpen && (
          <button
            onClick={onCloseMobileSidebar}
            className="lg:hidden p-1.5 rounded-lg bg-slate-50 text-slate-400 hover:text-slate-700"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Role Indicator Banner */}
      {(!sidebarCollapsed || isMobileOpen) && (
        <div className="px-4 py-2 bg-slate-50 border-b border-slate-100 flex items-center justify-between text-[14px] text-slate-600 shrink-0">
          <div className="flex items-center gap-1.5">
            <UserCheck className="w-3.5 h-3.5 text-emerald-600" />
            <span className="font-medium text-slate-500 text-[14px]">Role:</span>
          </div>
          <select
            value={userRole}
            onChange={(e) => setUserRole(e.target.value)}
            className="bg-white border border-slate-200 rounded px-2 py-0.5 text-[14px] text-blue-600 font-bold focus:outline-none focus:border-blue-500 cursor-pointer shadow-3xs"
          >
            <option value="Super Admin">Super Admin</option>
            <option value="Production Manager">Production Mgr</option>
            <option value="In-House Designer">Designer</option>
          </select>
        </div>
      )}

      {/* Navigation Links */}
      <div className="flex-1 overflow-y-auto py-4 px-3 space-y-6 custom-scrollbar">
        {navItems.map((group, idx) => (
          <div key={idx} className="space-y-1">
            {(!sidebarCollapsed || isMobileOpen) && (
              <h3 className="px-3 text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                {group.group}
              </h3>
            )}
            {group.items.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleSelectTab(item.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-[14px] font-semibold transition-all group relative cursor-pointer ${isActive
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-500/25'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                    }`}
                  title={sidebarCollapsed && !isMobileOpen ? item.label : undefined}
                >
                  <Icon className={`w-4 h-4 shrink-0 transition-colors ${isActive ? 'text-white' : 'text-slate-400 group-hover:text-blue-600'}`} />

                  {(!sidebarCollapsed || isMobileOpen) && (
                    <span className="truncate flex-1 text-left">{item.label}</span>
                  )}

                  {item.badge && (
                    <span className={`text-[9px] px-1.5 py-0.2 rounded-full font-bold shadow-sm ${item.badgeColor} ${sidebarCollapsed && !isMobileOpen ? 'absolute -top-1 -right-1 px-1' : ''}`}>
                      {sidebarCollapsed && !isMobileOpen ? '!' : item.badge}
                    </span>
                  )}

                  {/* Active Indicator Line */}
                  {isActive && (
                    <div className="absolute right-0 top-2 bottom-2 w-1 bg-sky-300 rounded-l" />
                  )}
                </button>
              );
            })}
          </div>
        ))}
      </div>

      {/* Bottom Storefront Switcher */}
      <div className="p-3 border-t border-slate-100 bg-slate-50/50 space-y-2 shrink-0">
        <button
          onClick={() => {
            if (onCloseMobileSidebar) onCloseMobileSidebar();
            if (typeof onSwitchToWebsite === 'function') {
              onSwitchToWebsite();
            }
            window.location.href = "/";
          }}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-[14px] font-bold bg-white hover:bg-slate-100 text-blue-600 transition-colors border border-slate-200 cursor-pointer shadow-3xs"
        >
          <ArrowLeftRight className="w-3.5 h-3.5" />
          {(!sidebarCollapsed || isMobileOpen) && <span>Customer Website</span>}
        </button>
        <button
          onClick={async () => {
            if (onCloseMobileSidebar) onCloseMobileSidebar();
            await logout();
            window.location.href = "/admin"; // Force reload to login UI
          }}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-[14px] font-bold bg-white hover:bg-red-50 text-red-600 transition-colors border border-red-100 hover:border-red-200 cursor-pointer shadow-3xs group"
          title="Sign Out"
        >
          <LogOut className="w-3.5 h-3.5 group-hover:scale-110 transition-transform" />
          {(!sidebarCollapsed || isMobileOpen) && <span>Secure Sign Out</span>}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Persistent Sidebar */}
      <motion.aside
        animate={{ width: sidebarCollapsed ? 76 : 260 }}
        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
        className="hidden lg:block relative h-screen z-30 shrink-0"
      >
        {sidebarContent}
      </motion.aside>

      {/* Mobile Drawer Overlay Sidebar */}
      <AnimatePresence>
        {isMobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={onCloseMobileSidebar}
              className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs"
            />

            {/* Slide-in Drawer */}
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              className="relative w-72 max-w-[85vw] h-full z-10"
            >
              {sidebarContent}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};
