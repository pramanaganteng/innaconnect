import React, { useState } from 'react';
import { NavLink, useNavigate, Outlet } from 'react-router-dom';
import {
  LayoutDashboard, FileText, LogOut, Menu, X, Network, User, ChevronRight, MapPin, Building, Users
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Layout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navLinks = [
    { to: '/dashboard', icon: <LayoutDashboard size={20} />, label: 'Dashboard' },
    { to: '/sheets', icon: <FileText size={20} />, label: 'Function Sheets' },
  ];

  if (user?.role === 'ADMIN' || user?.role === 'MARKETING') {
    navLinks.push(
      { to: '/users', icon: <Users size={20} />, label: 'Akun Pengguna' },
      { to: '/departments', icon: <Building size={20} />, label: 'Departments' },
      { to: '/venues', icon: <MapPin size={20} />, label: 'Venues' }
    );
  }

  return (
    <div className="flex min-h-screen bg-slate-100">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed top-0 left-0 h-screen w-[260px] bg-white border-r border-gray-200
          flex flex-col z-50 transition-transform duration-300 ease-in-out flex-shrink-0
          lg:sticky lg:translate-x-0
          ${sidebarOpen ? 'translate-x-0 shadow-[4px_0_24px_rgba(0,0,0,0.1)]' : '-translate-x-full'}
        `}
      >
        {/* Brand */}
        <div className="flex items-center gap-3 px-4 py-5 border-b border-gray-100">
          <div className="w-10 h-10 bg-[#331acc] rounded-xl flex items-center justify-center flex-shrink-0">
            <Network size={22} color="white" />
          </div>
          <div>
            <div className="font-bold text-[0.95rem] text-[#331acc] leading-none">Inna Connect</div>
            <div className="text-[0.7rem] text-gray-400 mt-0.5">Hotel Management</div>
          </div>
          <button
            className="ml-auto flex bg-none border-none text-gray-400 cursor-pointer p-1 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          >
            <X size={20} />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-6 overflow-y-auto">
          <p className="text-[0.65rem] font-bold text-gray-400 tracking-[1.5px] px-2 mb-2 uppercase">Menu</p>
          {navLinks.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-xl text-[0.95rem] font-medium mb-1 no-underline transition-all duration-200
                ${isActive
                  ? 'bg-[#331acc] text-white'
                  : 'text-gray-500 hover:bg-[#f0edff] hover:text-[#331acc]'
                }`
              }
              onClick={() => setSidebarOpen(false)}
            >
              {link.icon}
              <span>{link.label}</span>
              <ChevronRight size={16} className="ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
            </NavLink>
          ))}
        </nav>

        {/* User info */}
        <div className="flex items-center gap-3 p-4 border-t border-gray-100 bg-gray-50">
          <div className="w-9 h-9 rounded-full bg-[#331acc] flex items-center justify-center flex-shrink-0 overflow-hidden ring-2 ring-[#331acc]/20">
            {user?.profilePicture ? (
              <img src={`http://localhost:3000/uploads/profiles/${user.profilePicture}`} alt="Profile" className="w-full h-full object-cover" />
            ) : (
              <User size={18} color="white" />
            )}
          </div>
          <div className="flex-1 min-w-0">
            <span className="block text-[0.85rem] font-semibold text-gray-900 whitespace-nowrap overflow-hidden text-ellipsis">
              {user?.fullName}
            </span>
            <span className="block text-[0.7rem] text-gray-400 uppercase tracking-[0.5px]">
              {user?.role}
            </span>
          </div>
          <button
            className="flex bg-none border-none text-gray-400 cursor-pointer p-1.5 rounded-lg transition-all duration-200 hover:bg-red-100 hover:text-red-500"
            onClick={handleLogout}
            title="Logout"
          >
            <LogOut size={18} />
          </button>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Topbar */}
        <header className="h-16 bg-white border-b border-gray-200 flex items-center px-6 gap-4 sticky top-0 z-30 flex-shrink-0">
          <button
            className="flex lg:hidden bg-none border-none text-gray-700 cursor-pointer p-1"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu size={24} />
          </button>
          <div className="flex lg:hidden items-center gap-2 font-bold text-base text-[#331acc]">
            <Network size={18} className="text-[#331acc]" />
            <span>Inna Connect</span>
          </div>
          <div className="ml-auto flex items-center gap-2">
            <div className="w-9 h-9 bg-[#331acc] rounded-full flex items-center justify-center overflow-hidden ring-2 ring-[#331acc]/20">
              {user?.profilePicture ? (
                <img src={`http://localhost:3000/uploads/profiles/${user.profilePicture}`} alt="Profile" className="w-full h-full object-cover" />
              ) : (
                <User size={16} color="white" />
              )}
            </div>
            <span className="text-[0.9rem] font-semibold text-gray-700">
              {user?.fullName?.split(' ')[0]}
            </span>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default Layout;
