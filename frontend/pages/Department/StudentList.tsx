import React, { useEffect, useState } from 'react';
import {
  Users, Search, UserPlus, Pencil, Trash2, ChevronLeft, ChevronRight, GraduationCap, Eye, UserCheck, Clock, CheckCircle2, XCircle
} from 'lucide-react';
import { UserService } from '../../services/userService';
import { LogService } from '../../services/logService';
import { useNotification } from '../../components/common/GlobalErrorHandler';
import { Modal } from '../../components/common/Modal';
import { User, UserRole, LogStatus } from '../../types';


interface StudentListProps {
  user: User;
}

const StudentList: React.FC<StudentListProps> = ({ user }) => {
  const [students, setStudents] = useState<User[]>([]);
  const [faculty, setFaculty] = useState<User[]>([]);
  const [allFaculty, setAllFaculty] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [modalSearchQuery, setModalSearchQuery] = useState('');
  const [selectedStudent, setSelectedStudent] = useState<User | null>(null);
  const [studentLogs, setStudentLogs] = useState<any[]>([]);
  const [showLogsModal, setShowLogsModal] = useState(false);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [assignRole, setAssignRole] = useState<'guide' | 'coguide1' | 'coguide2' | 'coguide3'>('guide');

  const { addNotification } = useNotification();




  const departmentName = user.department || "";

  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    setLoading(true);
    try {
      const allUsers = await UserService.getUsers();
      const deptStudents = allUsers.filter(u =>
        u.department === departmentName &&
        u.role === UserRole.STUDENT
      );
      setStudents(deptStudents);

      // Fetch ALL faculty for co-guide options across departments
      const organizationFaculty = await UserService.getAllFaculty();
      setAllFaculty(organizationFaculty);

      const deptFaculty = organizationFaculty.filter(u => u.department === departmentName);
      setFaculty(deptFaculty);
    } catch (e: any) {


      addNotification(e.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleViewLogs = async (student: User) => {
    setSelectedStudent(student);
    setLoading(true);
    try {
      const logs = await LogService.getLogs(student);
      setStudentLogs(logs);
      setShowLogsModal(true);
    } catch (e: any) {
      addNotification('Failed to fetch logs', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleAssignMentor = async (facultyId: string) => {
    if (!selectedStudent) return;
    try {
      await UserService.assignMentor(selectedStudent.id, facultyId, assignRole);
      addNotification(`${assignRole === 'guide' ? 'Guide' : 'Co-Guide'} assigned successfully`, 'success');
      setShowAssignModal(false);
      fetchStudents();
    } catch (e: any) {
      addNotification(e.message, 'error');
    }
  };


  const filteredStudents = students.filter(s =>
    s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="max-w-full mx-auto p-4 md:p-6 animate-fade-in space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-emerald-50 rounded-2xl flex items-center justify-center text-emerald-600 shadow-sm border border-emerald-100">
            <GraduationCap size={24} />
          </div>
          <div>
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">Student List</h1>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 items-center w-full md:w-auto">
          <div className="relative w-full sm:w-[320px]">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input
              type="text"
              placeholder="Search by name, email or registration no..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-2.5 bg-white border border-slate-200 rounded-2xl text-[13px] font-medium focus:ring-2 focus:ring-emerald-500 outline-none shadow-sm transition-all"
            />
          </div>

          <div className="w-full sm:min-w-[140px] sm:w-auto">
            <select
              className="w-full bg-white border border-slate-200 rounded-2xl px-4 py-2.5 text-[13px] font-bold text-slate-600 outline-none shadow-sm focus:ring-2 focus:ring-emerald-500 transition-all"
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
              <tr className="bg-[#F8FAFC] text-[10px] font-black uppercase tracking-[0.15em] text-slate-400 border-b border-slate-100 whitespace-nowrap">
                <th className="px-4 py-5">Student Details</th>
                <th className="px-4 py-5 text-center">Batch</th>
                <th className="px-4 py-5 text-center">Guide</th>
                <th className="px-4 py-5 text-center">Co-Guide 1</th>
                <th className="px-4 py-5 text-center">Co-Guide 2</th>
                <th className="px-4 py-5 text-center">Co-Guide 3</th>
                <th className="px-4 py-5 text-center">Logs</th>
                <th className="px-4 py-5 text-right">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-50">
              {loading ? (
                <tr>
                  <td colSpan={8} className="px-4 py-20 text-center">
                    <div className="flex flex-col items-center gap-3">
                      <div className="w-8 h-8 border-3 border-emerald-600 border-t-transparent rounded-full animate-spin" />
                      <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Loading records...</span>
                    </div>
                  </td>
                </tr>
              ) : filteredStudents.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-20 text-center">
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-widest italic">No students registered in this department</span>
                  </td>
                </tr>
              ) : (
                filteredStudents.map((s) => (
                  <tr key={s.id} className="hover:bg-slate-50/50 transition-colors whitespace-nowrap">
                    <td className="px-4 py-5">
                      <div>
                        <div className="font-bold text-slate-800 text-[14px]">{s.name}</div>
                        <div className="text-[11px] text-slate-400 font-medium">{s.email}</div>
                      </div>
                    </td>
                    <td className="px-4 py-5 text-center">
                      <span className="px-3 py-1 bg-slate-50 text-slate-600 rounded-lg text-[10px] font-black border border-slate-100 uppercase tracking-wider whitespace-nowrap">
                        {(s as any).batch || '2024'}
                      </span>
                    </td>
                    <td className="px-4 py-5 text-center">
                      {(s as any).guide_name ? (
                        <span className="text-[12px] font-bold text-slate-700 whitespace-nowrap">{(s as any).guide_name}</span>
                      ) : (
                        <span className="text-[12px] font-bold text-slate-300">-</span>
                      )}
                    </td>
                    <td className="px-4 py-5 text-center">
                      {((s as any).co_guide_name || (s as any).co_guide1_name) ? (
                        <span className="text-[11px] font-bold text-slate-700 whitespace-nowrap">{(s as any).co_guide_name || (s as any).co_guide1_name}</span>
                      ) : (
                        <span className="text-[11px] font-bold text-slate-300">-</span>
                      )}
                    </td>
                    <td className="px-4 py-5 text-center">
                      {((s as any).co_guide2_name || (s as any).co_guide_name_2) ? (
                        <span className="text-[11px] font-bold text-slate-700 whitespace-nowrap">{(s as any).co_guide2_name || (s as any).co_guide_name_2}</span>
                      ) : (
                        <span className="text-[11px] font-bold text-slate-300">-</span>
                      )}
                    </td>
                    <td className="px-4 py-5 text-center">
                      {((s as any).co_guide3_name || (s as any).co_guide_name_3) ? (
                        <span className="text-[11px] font-bold text-slate-700 whitespace-nowrap">{(s as any).co_guide3_name || (s as any).co_guide_name_3}</span>
                      ) : (
                        <span className="text-[11px] font-bold text-slate-300">-</span>
                      )}
                    </td>
                    <td className="px-4 py-5 text-center">
                      <div className="flex flex-col items-center whitespace-nowrap">
                        <span className="text-[14px] font-black text-slate-700">{(s as any).total_logs || 0}</span>
                        <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Submitted</span>
                      </div>
                    </td>
                    <td className="px-4 py-5">
                      <div className="flex items-center justify-end gap-3 whitespace-nowrap">
                        <button
                          onClick={() => { setSelectedStudent(s); setAssignRole('guide'); setShowAssignModal(true); }}
                          className="flex items-center gap-2 px-4 py-2 bg-emerald-50 text-emerald-600 rounded-xl hover:bg-emerald-100 transition-all font-bold text-[11px] uppercase tracking-wider shadow-sm whitespace-nowrap"
                        >
                          <UserPlus size={16} />
                        </button>
                        <button
                          onClick={() => handleViewLogs(s)}
                          className="flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-600 rounded-xl hover:bg-blue-100 transition-all font-bold text-[11px] uppercase tracking-wider shadow-sm whitespace-nowrap"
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
            Total {filteredStudents.length} Students
          </p>
          <div className="flex items-center gap-2">
            <button className="p-2 text-slate-300 cursor-not-allowed"><ChevronLeft size={18} /></button>
            <button className="w-8 h-8 flex items-center justify-center bg-emerald-600 text-white rounded-lg text-xs font-bold shadow-md">1</button>
            <button className="p-2 text-slate-300 cursor-not-allowed"><ChevronRight size={18} /></button>
          </div>
        </div>
      </div>

      {/* View Logs Modal */}
      <Modal
        isOpen={showLogsModal}
        onClose={() => setShowLogsModal(false)}
        title={`Log Statistics - ${selectedStudent?.name}`}
        maxWidth="max-w-3xl"
      >
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 bg-blue-50 rounded-2xl border border-blue-100 text-center">
              <p className="text-[10px] font-black text-blue-400 uppercase tracking-widest mb-1">Total Logs</p>
              <p className="text-3xl font-black text-blue-600">{studentLogs.length}</p>
            </div>
            <div className="p-4 bg-amber-50 rounded-2xl border border-amber-100 text-center">
              <p className="text-[10px] font-black text-amber-400 uppercase tracking-widest mb-1">Pending</p>
              <p className="text-3xl font-black text-amber-600">
                {studentLogs.filter(l => l.status === LogStatus.PENDING_FACULTY || l.status === LogStatus.PENDING_HOD).length}
              </p>
            </div>
            <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-100 text-center">
              <p className="text-[10px] font-black text-emerald-400 uppercase tracking-widest mb-1">Approved</p>
              <p className="text-3xl font-black text-emerald-600">
                {studentLogs.filter(l => l.status === LogStatus.APPROVED).length}
              </p>
            </div>
          </div>

          <div className="bg-slate-50 rounded-2xl border border-slate-100 overflow-hidden">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-white/50 text-[9px] font-black uppercase tracking-widest text-slate-400">
                  <th className="px-6 py-4">Title / Activity</th>
                  <th className="px-6 py-4 text-center">Date</th>
                  <th className="px-6 py-4 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {studentLogs.slice(0, 10).map((log) => (
                  <tr key={log.id} className="text-[12px]">
                    <td className="px-6 py-4 font-bold text-slate-700">
                      {log.title}
                      <p className="text-[10px] text-slate-400 font-medium">{log.activityName}</p>
                    </td>
                    <td className="px-6 py-4 text-center text-slate-500 font-medium">
                      {new Date(log.date).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <span className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase ${log.status === LogStatus.APPROVED ? 'bg-emerald-100 text-emerald-600' :
                        log.status === LogStatus.REJECTED ? 'bg-rose-100 text-rose-600' : 'bg-amber-100 text-amber-600'
                        }`}>
                        {log.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </Modal>

      <Modal
        isOpen={showAssignModal}
        onClose={() => { setShowAssignModal(false); setModalSearchQuery(''); }}
        title={`Assign Mentor for ${selectedStudent?.name}`}
        maxWidth="max-w-md"
      >
        <div className="space-y-5">
          {/* Role Tabs */}
          <div className="flex p-1 bg-slate-100 rounded-xl overflow-x-auto custom-scrollbar no-scrollbar">
            {(['guide', 'coguide1', 'coguide2', 'coguide3'] as const).map((role) => {
              const getAssignedMentor = () => {
                if (!selectedStudent) return null;
                switch (role) {
                  case 'guide':
                    return (selectedStudent as any).guide_name;
                  case 'coguide1':
                    return (selectedStudent as any).co_guide_name || (selectedStudent as any).co_guide1_name;
                  case 'coguide2':
                    return (selectedStudent as any).co_guide2_name || (selectedStudent as any).co_guide_name_2;
                  case 'coguide3':
                    return (selectedStudent as any).co_guide3_name || (selectedStudent as any).co_guide_name_3;
                  default:
                    return null;
                }
              };

              const assignedMentor = getAssignedMentor();

              return (
                <button
                  key={role}
                  onClick={() => setAssignRole(role)}
                  className={`flex-none px-4 py-2 text-[10px] font-black uppercase tracking-widest rounded-lg transition-all whitespace-nowrap ${assignRole === role ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'
                    }`}
                >
                  {role === 'guide' ? 'Guide' : `Co-Guide ${role.slice(-1)}`}
                  {assignedMentor && (
                    <span className="ml-2 px-2 py-0.5 bg-emerald-100 text-emerald-600 rounded text-[8px] font-black">
                      {assignedMentor}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Search Input in Modal */}
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
            <input
              type="text"
              placeholder="Search faculty candidates..."
              value={modalSearchQuery}
              onChange={(e) => setModalSearchQuery(e.target.value)}
              className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-100 rounded-2xl text-[13px] font-medium focus:ring-2 focus:ring-blue-500 outline-none transition-all"
            />
          </div>

          <div>
            <div className="space-y-3 max-h-[400px] overflow-y-auto pr-1 custom-scrollbar">
              {allFaculty
                .filter(f => {
                  // Get already assigned mentors for this student
                  if (!selectedStudent) return true;

                  const assignedGuide = (selectedStudent as any).guide_name;
                  const assignedCoGuide1 = (selectedStudent as any).co_guide_name || (selectedStudent as any).co_guide1_name;
                  const assignedCoGuide2 = (selectedStudent as any).co_guide2_name || (selectedStudent as any).co_guide_name_2;
                  const assignedCoGuide3 = (selectedStudent as any).co_guide3_name || (selectedStudent as any).co_guide_name_3;

                  // Exclude already assigned mentors from the list
                  if (assignedGuide && f.name === assignedGuide) return false;
                  if (assignedCoGuide1 && f.name === assignedCoGuide1) return false;
                  if (assignedCoGuide2 && f.name === assignedCoGuide2) return false;
                  if (assignedCoGuide3 && f.name === assignedCoGuide3) return false;

                  // For Guide, only same department
                  if (assignRole === 'guide') return f.department === departmentName;
                  // For Co-Guides, allow all departments
                  return true;
                })
                .filter(f =>
                  f.name.toLowerCase().includes(modalSearchQuery.toLowerCase()) ||
                  (f.department || '').toLowerCase().includes(modalSearchQuery.toLowerCase())
                )
                .map((f) => (
                  <button
                    key={f.id}
                    onClick={() => handleAssignMentor(f.id)}
                    className="w-full flex items-center justify-between p-4 bg-white hover:bg-blue-50/50 rounded-2xl border border-slate-100 hover:border-blue-200 transition-all text-left group"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center text-slate-400 border border-slate-100 shadow-sm group-hover:bg-white group-hover:text-blue-600">
                        <Users size={18} />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-bold text-slate-800 text-[14px]">{f.name}</p>
                          {f.department === departmentName && (
                            <span className="px-2 py-0.5 bg-blue-50 text-blue-600 rounded text-[8px] font-black uppercase tracking-tighter">Same Dept</span>
                          )}
                          {(f.role === UserRole.HOD || f.role?.toString().toUpperCase() === 'HOD' || f.designation?.toUpperCase().includes('HOD')) && (
                            <span className="px-2 py-0.5 bg-purple-50 text-purple-600 rounded text-[8px] font-black uppercase tracking-tighter">HOD</span>
                          )}

                        </div>
                        <p className="text-[10px] text-slate-400 font-medium flex items-center gap-1">
                          <span className="opacity-60 italic">{f.department || 'No Department'}</span>
                        </p>
                      </div>
                    </div>
                    <div className="w-8 h-8 rounded-lg border-2 border-slate-100 flex items-center justify-center group-hover:border-blue-500 group-hover:bg-blue-50 transition-all">
                      <div className="w-4 h-4 rounded-sm bg-transparent group-hover:bg-blue-500 transition-all shadow-sm" />
                    </div>
                  </button>
                ))}
            </div>
          </div>
        </div>
      </Modal>


    </div>

  );
};

export default StudentList;
