import React from 'react';
import { 
  Bell, Search, Calendar, Filter, MapPin, Tag,
  User, Building2, Briefcase, Eye, Download,
  LayoutGrid, FileText, Upload, Users, UserCircle
} from 'lucide-react';

const Sheets = () => {
  return (
    <div className="w-full max-w-[480px] mx-auto px-4 pt-6 pb-0 bg-[#f7f9fa] min-h-screen relative overflow-x-hidden">
      {/* Header */}
      <header className="flex items-center justify-between mb-6">
        <div className="w-10 h-10 rounded-full overflow-hidden border-2 border-white shadow-[0_2px_8px_rgba(0,0,0,0.1)]">
          <img src="https://i.pravatar.cc/150?img=11" alt="Profile" className="w-full h-full object-cover" />
        </div>
        <h1 className="text-[1.1rem] font-bold text-[#331acc] m-0">Inna Connect</h1>
        <button className="relative w-10 h-10 rounded-full bg-white flex items-center justify-center text-[#331acc] border-none shadow-[0_2px_8px_rgba(0,0,0,0.05)] cursor-pointer">
          <Bell size={20} />
          <span className="absolute top-[10px] right-[12px] w-2 h-2 bg-red-500 rounded-full border-2 border-white" />
        </button>
      </header>

      {/* Search Bar */}
      <div className="relative flex items-center mb-4">
        <Search className="absolute left-4 text-gray-400 pointer-events-none" size={18} />
        <input 
          type="text" 
          className="w-full py-[0.85rem] pr-4 pl-11 border border-gray-200 rounded-[20px] text-[0.95rem] outline-none transition-all duration-200 bg-white text-gray-900 shadow-[0_2px_8px_rgba(0,0,0,0.02)] focus:border-[#5a41ef] focus:shadow-[0_0_0_3px_rgba(90,65,239,0.1)] placeholder:text-gray-400"
          placeholder="Search function sheets..." 
        />
      </div>

      {/* Filter Chips */}
      <div className="flex gap-2 mb-8 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <button className="flex items-center gap-1.5 px-4 py-2 rounded-[20px] border-none bg-[#331acc] text-white text-[0.85rem] font-medium cursor-pointer whitespace-nowrap transition-all">
          <Calendar size={14} />
          Date
        </button>
        <button className="flex items-center gap-1.5 px-4 py-2 rounded-[20px] border border-gray-200 bg-white text-gray-600 text-[0.85rem] font-medium cursor-pointer whitespace-nowrap transition-all hover:border-[#331acc] hover:text-[#331acc]">
          <Tag size={14} />
          Type
        </button>
        <button className="flex items-center gap-1.5 px-4 py-2 rounded-[20px] border border-gray-200 bg-white text-gray-600 text-[0.85rem] font-medium cursor-pointer whitespace-nowrap transition-all hover:border-[#331acc] hover:text-[#331acc]">
          <MapPin size={14} />
          Venue
        </button>
        <button className="flex items-center gap-1.5 px-4 py-2 rounded-[20px] border border-gray-200 bg-white text-gray-600 text-[0.85rem] font-medium cursor-pointer whitespace-nowrap transition-all hover:border-[#331acc] hover:text-[#331acc]">
          <Filter size={14} />
        </button>
      </div>

      {/* Title */}
      <h2 className="text-[1.4rem] font-bold text-gray-900 mb-5">Active Sheets</h2>

      {/* Cards List */}
      <div className="flex flex-col gap-5">
        {/* Card 1 */}
        <div className="bg-white rounded-[28px] p-6 shadow-[0_4px_20px_rgba(0,0,0,0.03)] border border-black/[0.03]">
          <div className="flex justify-between items-center mb-4">
            <span className="text-[0.7rem] font-bold px-3 py-1.5 rounded-xl tracking-[0.5px] bg-green-100 text-green-800">CONFIRMED</span>
            <span className="text-[0.75rem] font-semibold text-gray-600">24 Oct, 2023</span>
          </div>
          <h3 className="text-[1.1rem] font-bold text-gray-900 mb-4">Corporate Gala Dinner</h3>
          
          <div className="flex flex-col gap-2.5 mb-6">
            <div className="flex items-center gap-3 text-[0.9rem] text-gray-600">
              <User size={16} className="text-[#331acc]" />
              <span>Anna Wilson</span>
            </div>
            <div className="flex items-center gap-3 text-[0.9rem] text-gray-600">
              <Building2 size={16} className="text-[#331acc]" />
              <span>Grand Ballroom A</span>
            </div>
            <div className="flex items-center gap-3 text-[0.9rem] text-gray-600">
              <Briefcase size={16} className="text-[#331acc]" />
              <span>Marketing Team</span>
            </div>
          </div>

          <div className="flex gap-4">
            <button className="flex-1 flex items-center justify-center gap-2 py-3 rounded-[24px] text-[0.85rem] font-bold cursor-pointer transition-all tracking-[0.5px] bg-[#331acc] text-white border border-[#331acc] active:bg-[#5a41ef]">
              <Eye size={16} />
              VIEW
            </button>
            <button className="flex-1 flex items-center justify-center gap-2 py-3 rounded-[24px] text-[0.85rem] font-bold cursor-pointer transition-all tracking-[0.5px] bg-white text-[#331acc] border border-[#331acc] active:bg-[#f5f3ff]">
              <Download size={16} />
              DOWNLOAD
            </button>
          </div>
        </div>

        {/* Card 2 */}
        <div className="bg-white rounded-[28px] p-6 shadow-[0_4px_20px_rgba(0,0,0,0.03)] border border-black/[0.03]">
          <div className="flex justify-between items-center mb-4">
            <span className="text-[0.7rem] font-bold px-3 py-1.5 rounded-xl tracking-[0.5px] bg-indigo-100 text-indigo-800">PENDING</span>
            <span className="text-[0.75rem] font-semibold text-gray-600">26 Oct, 2023</span>
          </div>
          <h3 className="text-[1.1rem] font-bold text-gray-900 mb-4">Tech Product Launch</h3>
          
          <div className="flex flex-col gap-2.5 mb-6">
            <div className="flex items-center gap-3 text-[0.9rem] text-gray-600">
              <User size={16} className="text-[#331acc]" />
              <span>David Chen</span>
            </div>
            <div className="flex items-center gap-3 text-[0.9rem] text-gray-600">
              <Building2 size={16} className="text-[#331acc]" />
              <span>Sky Lounge</span>
            </div>
            <div className="flex items-center gap-3 text-[0.9rem] text-gray-600">
              <Briefcase size={16} className="text-[#331acc]" />
              <span>Events Dept</span>
            </div>
          </div>

          <div className="flex gap-4">
            <button className="flex-1 flex items-center justify-center gap-2 py-3 rounded-[24px] text-[0.85rem] font-bold cursor-pointer transition-all tracking-[0.5px] bg-[#331acc] text-white border border-[#331acc]">
              <Eye size={16} />
              VIEW
            </button>
            <button className="flex-1 flex items-center justify-center gap-2 py-3 rounded-[24px] text-[0.85rem] font-bold cursor-pointer transition-all tracking-[0.5px] bg-white text-[#331acc] border border-[#331acc]">
              <Download size={16} />
              DOWNLOAD
            </button>
          </div>
        </div>

        {/* Card 3 */}
        <div className="bg-white rounded-[28px] p-6 shadow-[0_4px_20px_rgba(0,0,0,0.03)] border border-black/[0.03]">
          <div className="flex justify-between items-center mb-4">
            <span className="text-[0.7rem] font-bold px-3 py-1.5 rounded-xl tracking-[0.5px] bg-red-100 text-red-800">ACTION REQUIRED</span>
            <span className="text-[0.75rem] font-semibold text-gray-600">02 Nov, 2023</span>
          </div>
          <h3 className="text-[1.1rem] font-bold text-gray-900 mb-4">Medical Research Seminar</h3>
          
          <div className="flex flex-col gap-2.5 mb-6">
            <div className="flex items-center gap-3 text-[0.9rem] text-gray-600">
              <User size={16} className="text-[#331acc]" />
              <span>MedCorp Int.</span>
            </div>
            <div className="flex items-center gap-3 text-[0.9rem] text-gray-600">
              <Building2 size={16} className="text-[#331acc]" />
              <span>Conference Center</span>
            </div>
            <div className="flex items-center gap-3 text-[0.9rem] text-gray-600">
              <Briefcase size={16} className="text-[#331acc]" />
              <span>Maintenance Team</span>
            </div>
          </div>

          <div className="flex gap-4">
            <button className="flex-1 flex items-center justify-center gap-2 py-3 rounded-[24px] text-[0.85rem] font-bold cursor-pointer transition-all tracking-[0.5px] bg-[#331acc] text-white border border-[#331acc]">
              <Eye size={16} />
              VIEW
            </button>
            <button className="flex-1 flex items-center justify-center gap-2 py-3 rounded-[24px] text-[0.85rem] font-bold cursor-pointer transition-all tracking-[0.5px] bg-white text-[#331acc] border border-[#331acc]">
              <Download size={16} />
              DOWNLOAD
            </button>
          </div>
        </div>
      </div>

      {/* Bottom Spacer */}
      <div className="h-[100px]" />

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[480px] bg-white flex justify-around items-end pt-3 pb-6 rounded-tl-[24px] rounded-tr-[24px] shadow-[0_-10px_25px_rgba(0,0,0,0.05)] z-[100]">
        <div className="flex flex-col items-center gap-1 text-gray-400 cursor-pointer w-[60px]">
          <LayoutGrid size={24} />
          <span className="text-[0.65rem] font-semibold">Home</span>
        </div>
        
        <div className="relative w-[70px] flex justify-center">
          <div className="absolute -bottom-1 w-16 h-16 rounded-full bg-[#331acc] text-white flex flex-col items-center justify-center border-4 border-white shadow-[0_4px_15px_rgba(51,26,204,0.3)] gap-0.5">
            <FileText size={24} />
            <span className="text-[0.6rem] font-semibold">Sheets</span>
          </div>
        </div>
        
        <div className="flex flex-col items-center gap-1 text-gray-400 cursor-pointer w-[60px]">
          <Upload size={24} />
          <span className="text-[0.65rem] font-semibold">Upload</span>
        </div>
        <div className="flex flex-col items-center gap-1 text-gray-400 cursor-pointer w-[60px]">
          <Users size={24} />
          <span className="text-[0.65rem] font-semibold">Team</span>
        </div>
        <div className="flex flex-col items-center gap-1 text-gray-400 cursor-pointer w-[60px]">
          <UserCircle size={24} />
          <span className="text-[0.65rem] font-semibold">Me</span>
        </div>
      </nav>
    </div>
  );
};

export default Sheets;
