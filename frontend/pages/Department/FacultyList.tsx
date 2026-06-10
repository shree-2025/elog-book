import React, { useEffect, useState } from 'react';
import {
  Users, Search, Plus, Pencil, Trash2, ChevronLeft, ChevronRight, UserPlus, Eye, GraduationCap
} from 'lucide-react';
import { UserService } from '../../services/userService';
import { useNotification } from '../../components/common/GlobalErrorHandler';
import { Modal } from '../../components/common/Modal';
import { User, UserRole } from '../../types';


interface FacultyListProps {
  user: User;
}

const FacultyList: React.FC<FacultyListProps> = ({ user }) => {
  const [faculty, setFaculty] = useState<User[]>([]);
  const [students, setStudents] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFaculty, setSelectedFaculty] = useState<User | null>(null);
  const [showStudentModal, setShowStudentModal] = useState(false);
  const { addNotification } = useNotification();


  const departmentName = user.department || "";

  useEffect(() => {
    fetchFaculty();
  }, []);

  const fetchFaculty = async () => {
    setLoading(true);
    try {
      const allUsers = await UserService.getUsers();

      const deptFaculty = allUsers.filter(u =>
        u.department === departmentName &&
        [UserRole.FACULTY, UserRole.HOD].includes(u.role)
      );
      setFaculty(deptFaculty);

      const deptStudents = allUsers.filter(u => u.role === UserRole.STUDENT);
      setStudents(deptStudents);
    } catch (e: any) {

      addNotification(e.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  const filteredFaculty = faculty.filter(f =>
    f.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    f.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="max-w-full mx-auto p-4 md:p-6 animate-fade-in space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-purple-50 rounded-2xl flex items-center justify-center text-purple-600 shadow-sm border border-purple-100">
            <Users size={24} />
          </div>
          <div>
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">Faculty List</h1>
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
              className="w-full pl-12 pr-4 py-2.5 bg-white border border-slate-200 rounded-2xl text-[13px] font-medium focus:ring-2 focus:ring-purple-500 outline-none shadow-sm transition-all"
            />
          </div>

          <div className="w-full sm:min-w-[140px] sm:w-auto">
            <select
              className="w-full bg-white border border-slate-200 rounded-2xl px-4 py-2.5 text-[13px] font-bold text-slate-600 outline-none shadow-sm focus:ring-2 focus:ring-purple-500 transition-all"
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
                <th className="px-8 py-5">Faculty Member</th>
                <th className="px-8 py-5 text-center">Role / Designation</th>
                <th className="px-8 py-5 text-center">Status</th>
                <th className="px-8 py-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {loading ? (
                <tr>
                  <td colSpan={4} className="px-8 py-20 text-center">
                    <div className="flex flex-col items-center gap-3">
                      <div className="w-8 h-8 border-3 border-blue-600 border-t-transparent rounded-full animate-spin" />
                      <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Loading records...</span>
                    </div>
                  </td>
                </tr>
              ) : filteredFaculty.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-8 py-20 text-center">
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-widest italic">No faculty found in this department</span>
                  </td>
                </tr>
              ) : (
                filteredFaculty.map((f) => (
                  <tr key={f.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-8 py-5">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center text-blue-600 font-bold text-sm border border-blue-100 shadow-inner">
                          {f.name.charAt(0)}
                        </div>
                        <div>
                          <div className="font-bold text-slate-800 text-[14px]">{f.name}</div>
                          <div className="text-[11px] text-slate-400 font-medium">{f.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-8 py-5 text-center">
                      <span className={`px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider ${f.role === 'HOD' ? 'bg-purple-50 text-purple-600 border border-purple-100' : 'bg-blue-50 text-blue-600 border border-blue-100'
                        }`}>
                        {f.role === 'HOD' ? 'Head of Dept.' : (f as any).designation || 'Faculty'}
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
                        <button
                          onClick={() => {
                            setSelectedFaculty(f);
                            setShowStudentModal(true);
                          }}
                          className="flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-600 rounded-xl hover:bg-blue-100 transition-all font-bold text-[11px] uppercase tracking-wider shadow-sm"
                        >
                          <Eye size={16} />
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
            Total {filteredFaculty.length} Faculty Members
          </p>
          <div className="flex items-center gap-2">
            <button className="p-2 text-slate-300 cursor-not-allowed"><ChevronLeft size={18} /></button>
            <button className="w-8 h-8 flex items-center justify-center bg-blue-600 text-white rounded-lg text-xs font-bold shadow-md">1</button>
            <button className="p-2 text-slate-300 cursor-not-allowed"><ChevronRight size={18} /></button>
          </div>
        </div>
      </div>

      {/* Student List Modal */}
      <Modal
        isOpen={showStudentModal}
        onClose={() => setShowStudentModal(false)}
        title={`Students under ${selectedFaculty?.name}`}
        maxWidth="max-w-2xl"
      >
        <div className="space-y-4">
          {selectedFaculty && (
            <>
              {students.filter(s =>
                (s as any).mentor_id === selectedFaculty.id ||
                (s as any).mentor_name === selectedFaculty.name ||
                (s as any).guideId === selectedFaculty.id ||
                (s as any).guide_name === selectedFaculty.name
              ).length > 0 ? (
                <div className="space-y-2">
                  {students.filter(s =>
                    (s as any).mentor_id === selectedFaculty.id ||
                    (s as any).mentor_name === selectedFaculty.name ||
                    (s as any).guideId === selectedFaculty.id ||
                    (s as any).guide_name === selectedFaculty.name
                  ).map((student) => (
                    <div key={student.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-emerald-50 flex items-center justify-center text-emerald-600 border border-emerald-100 shadow-sm">
                          <GraduationCap size={20} />
                        </div>
                        <div>
                          <p className="font-bold text-slate-800 text-[14px]">{student.name}</p>
                          <p className="text-[11px] text-slate-400 font-medium">{student.student_id || student.email}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="px-3 py-1 bg-white text-slate-600 rounded-lg text-[10px] font-black border border-slate-100 uppercase tracking-wider">
                          {(student as any).batch || '2024'}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-12 text-center">
                  <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center text-slate-300 mx-auto mb-4 border border-slate-100">
                    <GraduationCap size={32} />
                  </div>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-widest italic">No students assigned to this faculty</p>
                </div>
              )}
            </>
          )}
        </div>
      </Modal>
    </div>

  );
};

export default FacultyList;
