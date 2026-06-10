import React, { useEffect, useState } from 'react';
import { 
  Users, Search, UserPlus, Pencil, Trash2, ChevronLeft, ChevronRight, Briefcase
} from 'lucide-react';
import { UserService } from '../../services/userService';
import { useNotification } from '../../components/common/GlobalErrorHandler';
import { User, UserRole } from '../../types';

interface NonTeachingListProps {
  user: User;
}

const NonTeachingList: React.FC<NonTeachingListProps> = ({ user }) => {
  const [staff, setStaff] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const { addNotification } = useNotification();

  const departmentName = user.department || "";

  useEffect(() => {
    fetchStaff();
  }, []);

  const fetchStaff = async () => {
    setLoading(true);
    try {
      const allUsers = await UserService.getUsers();
      const deptStaff = allUsers.filter(u => 
        u.department === departmentName && 
        u.role === UserRole.NON_TEACHING
      );
      setStaff(deptStaff);
    } catch (e: any) {
      addNotification(e.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  const filteredStaff = staff.filter(s => 
    s.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    s.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="max-w-full mx-auto p-4 md:p-6 animate-fade-in space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-600 shadow-sm border border-slate-100">
            <Briefcase size={24} />
          </div>
          <div>
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">Non-Teaching Staff</h1>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 items-center w-full md:w-auto">
          <div className="relative w-full sm:w-[320px]">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input
              type="text"
              placeholder="Search by name or email..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-2.5 bg-white border border-slate-200 rounded-2xl text-[13px] font-medium focus:ring-2 focus:ring-slate-500 outline-none shadow-sm transition-all"
            />
          </div>

          <div className="w-full sm:min-w-[140px] sm:w-auto">
            <select
              className="w-full bg-white border border-slate-200 rounded-2xl px-4 py-2.5 text-[13px] font-bold text-slate-600 outline-none shadow-sm focus:ring-2 focus:ring-slate-500 transition-all"
            >
              <option value="all">All Status</option>
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Inactive</option>
            </select>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-[2rem] border border-slate-100 shadow-sm overflow-hidden">

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F8FAFC] text-[10px] font-black uppercase tracking-[0.15em] text-slate-400 border-b border-slate-100">
                <th className="px-8 py-5">Staff Member</th>
                <th className="px-8 py-5 text-center">Designation</th>
                <th className="px-8 py-5 text-center">Status</th>
                <th className="px-8 py-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {loading ? (
                <tr>
                  <td colSpan={4} className="px-8 py-20 text-center">
                    <div className="flex flex-col items-center gap-3">
                      <div className="w-8 h-8 border-3 border-slate-600 border-t-transparent rounded-full animate-spin" />
                      <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Loading records...</span>
                    </div>
                  </td>
                </tr>
              ) : filteredStaff.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-8 py-20 text-center">
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-widest italic">No non-teaching staff found</span>
                  </td>
                </tr>
              ) : (
                filteredStaff.map((s) => (
                  <tr key={s.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-8 py-5">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center text-slate-600 font-bold text-sm border border-slate-100 shadow-inner">
                          {s.name.charAt(0)}
                        </div>
                        <div>
                          <div className="font-bold text-slate-800 text-[14px]">{s.name}</div>
                          <div className="text-[11px] text-slate-400 font-medium">{s.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-8 py-5 text-center">
                      <span className="px-3 py-1 bg-slate-50 text-slate-600 rounded-lg text-[10px] font-black border border-slate-100 uppercase tracking-wider">
                        {(s as any).designation || 'Staff'}
                      </span>
                    </td>
                    <td className="px-8 py-5 text-center">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 text-emerald-600 rounded-full text-[10px] font-black border border-emerald-100">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
                        ACTIVE
                      </span>
                    </td>
                    <td className="px-8 py-5">
                      <div className="flex items-center justify-end gap-3">
                        <button className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-xl transition-all">
                          <Pencil size={18} />
                        </button>
                        <button className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-all">
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>

                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Footer info */}
        <div className="p-6 bg-slate-50/20 border-t border-slate-100 flex items-center justify-between">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
            Total {filteredStaff.length} Staff Members
          </p>
          <div className="flex items-center gap-2">
            <button className="p-2 text-slate-300 cursor-not-allowed"><ChevronLeft size={18} /></button>
            <button className="w-8 h-8 flex items-center justify-center bg-slate-800 text-white rounded-lg text-xs font-bold shadow-md">1</button>
            <button className="p-2 text-slate-300 cursor-not-allowed"><ChevronRight size={18} /></button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NonTeachingList;
