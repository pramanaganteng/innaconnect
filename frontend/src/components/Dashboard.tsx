import React from 'react';
import {
  Bell, Upload, LayoutGrid, Calendar as CalendarIcon,
  FileText, Users, ChevronRight, MoreVertical, User,
  CheckCircle, Plus, LayoutDashboard
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import DepartmentSheetsList from '../components/DepartmentSheetsList';

const Dashboard = () => {
  const { user } = useAuth();
  return (
    <div className="w-full max-w-[480px] mx-auto px-4 pt-6 pb-0 bg-[#f7f9fa] min-h-screen relative overflow-x-hidden">
      {/* Header */}
      <header className="flex items-center justify-between mb-8">
        <div className="w-10 h-10 rounded-full overflow-hidden border-2 border-white shadow-[0_2px_8px_rgba(0,0,0,0.1)] bg-[#331acc] flex items-center justify-center">
          {user?.profilePicture ? (
            <img src={`http://localhost:3000/uploads/profiles/${user.profilePicture}`} alt="Profile" className="w-full h-full object-cover" />
          ) : (
            <span className="text-white font-bold text-sm">{user?.fullName?.charAt(0)}</span>
          )}
        </div>
        <h1 className="text-[1.1rem] font-bold text-[#331acc] m-0">Inna Connect</h1>
        <button className="relative w-10 h-10 rounded-full bg-white flex items-center justify-center text-[#331acc] border-none shadow-[0_2px_8px_rgba(0,0,0,0.05)] cursor-pointer">
          <Bell size={20} />
          <span className="absolute top-[10px] right-[12px] w-2 h-2 bg-red-500 rounded-full border-2 border-white" />
        </button>
      </header>

      {/* Greeting */}
      <section className="mb-6">
        <h2 className="text-[1.8rem] font-semibold text-gray-900 leading-tight mb-2">
          Good Morning,<br />{user?.fullName?.split(' ')[0]}
        </h2>
        <p className="text-gray-500 text-[0.95rem]">Here is what's happening at the hotel today.</p>
      </section>

      {/* Quick Actions */}
      <div className="flex gap-4 mb-8">
        <button className="flex-[2] flex items-center justify-center gap-2 py-[0.85rem] px-4 rounded-[20px] font-semibold text-[0.9rem] border-none cursor-pointer transition-transform active:scale-[0.98] bg-[#4a6723] text-white">
          <Upload size={18} />
          Upload Function Sheet
        </button>
        <button className="flex-1 flex items-center justify-center gap-2 py-[0.85rem] px-4 rounded-[20px] font-semibold text-[0.9rem] border-none cursor-pointer transition-transform active:scale-[0.98] bg-[#331acc] text-white">
          <LayoutGrid size={18} />
          View All
        </button>
      </div>

      {/* Stats Grid */}
      <section className="grid grid-cols-2 gap-4 mb-8">
        <div className="bg-white rounded-[24px] p-5 shadow-[0_4px_15px_rgba(0,0,0,0.03)] border border-black/[0.04]">
          <div className="flex justify-between items-start mb-4">
            <span className="text-[0.7rem] font-semibold text-gray-500 tracking-[0.5px] leading-tight">TODAY'S<br />EVENTS</span>
            <div className="w-8 h-8 rounded-full flex items-center justify-center bg-[#f0edff]">
              <CalendarIcon size={16} className="text-[#331acc]" />
            </div>
          </div>
          <h3 className="text-[2rem] font-bold text-gray-900">12</h3>
        </div>

        <div className="bg-white rounded-[24px] p-5 shadow-[0_4px_15px_rgba(0,0,0,0.03)] border border-black/[0.04]">
          <div className="flex justify-between items-start mb-4">
            <span className="text-[0.7rem] font-semibold text-gray-500 tracking-[0.5px]">THIS WEEK</span>
            <div className="w-8 h-8 rounded-full flex items-center justify-center bg-[#f2f9e6]">
              <CalendarIcon size={16} className="text-[#5a7c2a]" />
            </div>
          </div>
          <h3 className="text-[2rem] font-bold text-gray-900">48</h3>
        </div>

        <div className="bg-white rounded-[24px] p-5 shadow-[0_4px_15px_rgba(0,0,0,0.03)] border border-black/[0.04]">
          <div className="flex justify-between items-start mb-4">
            <span className="text-[0.7rem] font-semibold text-gray-500 tracking-[0.5px]">SHEETS</span>
            <div className="w-8 h-8 rounded-full flex items-center justify-center bg-gray-100">
              <FileText size={16} className="text-gray-500" />
            </div>
          </div>
          <h3 className="text-[2rem] font-bold text-gray-900">312</h3>
        </div>

        <div className="bg-white rounded-[24px] p-5 shadow-[0_4px_15px_rgba(0,0,0,0.03)] border border-black/[0.04]">
          <div className="flex justify-between items-start mb-4">
            <span className="text-[0.7rem] font-semibold text-gray-500 tracking-[0.5px] leading-tight">TOTAL<br />USERS</span>
            <div className="w-8 h-8 rounded-full flex items-center justify-center bg-[#f0edff]">
              <Users size={16} className="text-[#331acc]" />
            </div>
          </div>
          <h3 className="text-[2rem] font-bold text-gray-900">24</h3>
        </div>
      </section>

      {/* Today's Schedule */}
      <section className="mb-8">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-[1.2rem] font-bold text-gray-900">Today's Schedule</h3>
          <a href="#" className="text-[0.85rem] text-[#331acc] font-semibold no-underline">View Calendar</a>
        </div>

        <div className="bg-white rounded-[24px] p-4 flex items-center gap-4 mb-3 shadow-[0_4px_15px_rgba(0,0,0,0.02)] border border-black/[0.03]">
          <div className="w-12 h-12 rounded-full flex flex-col items-center justify-center bg-[#331acc] text-white flex-shrink-0">
            <span className="text-[0.75rem] font-bold leading-none">09:00</span>
            <span className="text-[0.6rem] font-semibold">AM</span>
          </div>
          <div className="flex-1">
            <h4 className="text-base font-semibold text-gray-900 mb-1">Annual Tech Summit</h4>
            <p className="text-[0.8rem] text-gray-500">Grand Ballroom • 250 Pax</p>
          </div>
          <ChevronRight size={20} className="text-gray-400" />
        </div>

        <div className="bg-white rounded-[24px] p-4 flex items-center gap-4 mb-3 shadow-[0_4px_15px_rgba(0,0,0,0.02)] border border-black/[0.03]">
          <div className="w-12 h-12 rounded-full flex flex-col items-center justify-center bg-[#4a6723] text-white flex-shrink-0">
            <span className="text-[0.75rem] font-bold leading-none">01:30</span>
            <span className="text-[0.6rem] font-semibold">PM</span>
          </div>
          <div className="flex-1">
            <h4 className="text-base font-semibold text-gray-900 mb-1">Wedding Banquet</h4>
            <p className="text-[0.8rem] text-gray-500">Garden Pavilion • 120 Pax</p>
          </div>
          <ChevronRight size={20} className="text-gray-400" />
        </div>
      </section>

      {/* Recent Sheets */}
      <section className="mb-8">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-[1.2rem] font-bold text-gray-900">Recent Sheets</h3>
          {!isDepartment && (
            <button
              onClick={() => navigate('/sheets')}
              className="text-[0.85rem] text-[#331acc] font-semibold bg-none border-none cursor-pointer"
            >
              View More
            </button>
          )}
        </div>

        {recentSheets.length === 0 ? (
          <div className="bg-white rounded-[24px] p-8 text-center text-gray-400 shadow-[0_4px_15px_rgba(0,0,0,0.02)] border border-black/[0.03]">
            <FileText size={40} className="mx-auto mb-3 opacity-40" />
            <p className="text-[0.9rem]">
              {isDepartment ? 'Belum ada function sheet yang sudah diantar.' : 'Belum ada function sheet.'}
            </p>
          </div>
        ) : (
          recentSheets.map((sheet) => (
            <button
              key={sheet.id}
              onClick={() => (isDepartment ? openDetail(sheet) : navigate(`/sheets/${sheet.id}`))}
              className="w-full text-left bg-white rounded-[24px] p-4 flex items-center gap-4 mb-3 shadow-[0_4px_15px_rgba(0,0,0,0.02)] border border-black/[0.03] hover:bg-gray-50 transition-colors"
            >
              <div className="w-11 h-11 rounded-full flex items-center justify-center bg-gray-100 flex-shrink-0">
                <FileText size={20} className="text-[#331acc]" />
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="text-base font-semibold text-gray-900 mb-1 truncate">{sheet.title}</h4>
                <p className="text-[0.8rem] text-gray-500 truncate">
                  Uploaded by {sheet.createdBy?.fullName || '-'} •{' '}
                  {new Date(sheet.createdAt).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })}
                </p>
              </div>
              <ChevronRight size={20} className="text-gray-400 flex-shrink-0" />
            </button>
          ))
        )}
      </section>

      {/* Recent Activity */}
      <section className="mb-8">
        <h3 className="text-[1.2rem] font-bold text-gray-900 mb-4">Recent Activity</h3>

        <div className="bg-white rounded-[28px] p-6 shadow-[0_4px_20px_rgba(0,0,0,0.03)] border border-black/[0.03]">
          <div className="flex gap-4 items-start">
            <div className="w-11 h-11 rounded-full flex items-center justify-center bg-[#f0edff] flex-shrink-0">
              <User size={18} className="text-[#331acc]" />
            </div>
            <div className="flex-1 pt-1">
              <p className="text-[0.9rem] text-[#444] leading-[1.4] mb-1">
                <strong>Anna Wilson</strong> updated the Pax count for <span className="text-[#331acc] font-semibold">Tech Summit</span>
              </p>
              <p className="text-[0.75rem] text-gray-400">15 minutes ago</p>
            </div>
          </div>

          <div className="h-px bg-gray-100 my-4 ml-[3.75rem]" />

          <div className="flex gap-4 items-start">
            <div className="w-11 h-11 rounded-full flex items-center justify-center bg-[#f2f9e6] flex-shrink-0">
              <Upload size={18} className="text-[#4a6723]" />
            </div>
            <div className="flex-1 pt-1">
              <p className="text-[0.9rem] text-[#444] leading-[1.4] mb-1">
                <strong>Marketing Team</strong> uploaded a new <span className="text-[#331acc] font-semibold">Promotion Asset</span>
              </p>
              <p className="text-[0.75rem] text-gray-400">1 hour ago</p>
            </div>
          </div>

          <div className="h-px bg-gray-100 my-4 ml-[3.75rem]" />

          <div className="flex gap-4 items-start">
            <div className="w-11 h-11 rounded-full flex items-center justify-center bg-gray-100 flex-shrink-0">
              <CheckCircle size={18} className="text-gray-700" />
            </div>
            <div className="flex-1 pt-1">
              <p className="text-[0.9rem] text-[#444] leading-[1.4] mb-1">
                <strong>System</strong> automatically archived <strong>Old Sheets (Aug)</strong>
              </p>
              <p className="text-[0.75rem] text-gray-400">4 hours ago</p>
            </div>
          </div>
        </div>
      </section>

      {/* Bottom Spacer */}
      <div className="h-[100px]" />

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[480px] bg-white flex justify-around items-center pt-3 pb-6 rounded-tl-[24px] rounded-tr-[24px] shadow-[0_-10px_25px_rgba(0,0,0,0.05)] z-[100]">
        <div className="flex flex-col items-center gap-1 text-[#331acc] cursor-pointer w-[60px]">
          <LayoutDashboard size={24} />
          <span className="text-[0.65rem] font-semibold">Dash</span>
        </div>
        <div className="flex flex-col items-center gap-1 text-gray-400 cursor-pointer w-[60px]">
          <FileText size={24} />
          <span className="text-[0.65rem] font-semibold">Sheets</span>
        </div>

        <div className="relative w-[60px] flex justify-center">
          <button className="absolute -bottom-1 w-14 h-14 rounded-full bg-[#4a6723] text-white flex items-center justify-center border-4 border-white shadow-[0_4px_15px_rgba(74,103,35,0.4)] cursor-pointer transition-transform active:scale-95">
            <Plus size={32} />
          </button>
        </div>

        <div className="flex flex-col items-center gap-1 text-gray-400 cursor-pointer w-[60px]">
          <Users size={24} />
          <span className="text-[0.65rem] font-semibold">Users</span>
        </div>
        <div className="flex flex-col items-center gap-1 text-gray-400 cursor-pointer w-[60px]">
          <User size={24} />
          <span className="text-[0.65rem] font-semibold">Me</span>
        </div>
      </nav>
    </div>
  );
};

export default Dashboard;
