import React, { useEffect, useState } from 'react';
import { User, UserRole } from '../../types';
import { 
  Building2, Users, FileText, Clock, User as UserIcon, 
  X, Pencil, Search, ChevronLeft, ChevronRight, Plus, Eye
} from 'lucide-react';
import { DepartmentService, Department } from '../../services/departmentService';
import { UserService } from '../../services/userService';
import { Modal } from '../../components/common/Modal';
import { useError } from '../../components/common/GlobalErrorHandler';
import { TablePagination } from '../../components/common/TablePagination';

interface DepartmentDetails extends Department {
  hod_name?: string;
  hod_email?: string;
  student_count?: number;
  faculty_count?: number;
  status?: 'ACTIVE' | 'INACTIVE';
  stats?: {
    students: number;
    faculty: number;
    logs: { total: number; pending: number };
  };
}

interface StaffUser {
  id: string | number;
  name: string;
  email: string;
  role: string;
}

interface DepartmentPageProps {
  user: User;
}

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5002/api';
const authHeaders = () => ({
  'Content-Type': 'application/json',
  Authorization: `Bearer ${localStorage.getItem('token')}`,
});

const DepartmentPage: React.FC<DepartmentPageProps> = ({ user }) => {
  const [departments, setDepartments] = useState<DepartmentDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  const [totalEntries, setTotalEntries] = useState(0);
  const { showError } = useError();

  // View Modal
  const [viewDept, setViewDept] = useState<DepartmentDetails | null>(null);
  const [fetchingDetails, setFetchingDetails] = useState(false);

  // Edit Modal
  const [editDept, setEditDept] = useState<DepartmentDetails | null>(null);
  const [staffList, setStaffList] = useState<StaffUser[]>([]);
  const [editForm, setEditForm] = useState({ name: '', code: '', description: '', hodId: '', status: 'ACTIVE' as 'ACTIVE' | 'INACTIVE' });
  const [saving, setSaving] = useState(false);
  const [showHodConfirm, setShowHodConfirm] = useState(false);
  const [pendingHodId, setPendingHodId] = useState('');

  // Add Modal
  const [showAddModal, setShowAddModal] = useState(false);
  const [addForm, setAddForm] = useState({ name: '', code: '', description: '', hodId: '', status: 'ACTIVE' as 'ACTIVE' | 'INACTIVE' });
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    fetchDepartments();
  }, [currentPage, searchQuery]);

  // Reset page to 1 when search query changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery]);

  const fetchDepartments = async () => {
    setLoading(true);
    try {
      const res = await DepartmentService.getDepartments({
        search: searchQuery,
        page: currentPage,
        limit: itemsPerPage
      });
      const deptList = Array.isArray(res) ? res : (res?.data || []);
      const total = Array.isArray(res) ? res.length : (res?.total || 0);
      setDepartments(deptList as DepartmentDetails[]);
      setTotalEntries(total);
    } catch (e: any) {
      showError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchDeptDetails = async (deptId: number) => {
    setFetchingDetails(true);
    try {
      const res = await fetch(`${API_URL}/departments/${deptId}/details`, { headers: authHeaders() });
      if (!res.ok) throw new Error('Failed to load department details');
      const data = await res.json();
      setViewDept({
        ...data.department,
        stats: data.stats,
      });
    } catch (e: any) {
      showError(e.message);
    } finally {
      setFetchingDetails(false);
    }
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!addForm.name.trim()) return;
    setAdding(true);
    try {
      await DepartmentService.createDepartment({
        name: addForm.name,
        code: addForm.code,
        description: addForm.description,
        hod_id: addForm.hodId ? Number(addForm.hodId) : null,
        status: addForm.status
      } as any);
      setShowAddModal(false);
      setAddForm({ name: '', code: '', description: '', hodId: '', status: 'ACTIVE' });
      fetchDepartments();
    } catch (e: any) {
      showError(e.message);
    } finally {
      setAdding(false);
    }
  };

  const openAddModal = async () => {
    setAddForm({ name: '', code: '', description: '', hodId: '', status: 'ACTIVE' });
    try {
      const users = await UserService.getUsers();
      // Show only faculty and HODs for selection in add modal (though HOD field is hidden, keeping list clean)
      setStaffList(users.filter((u: any) => ['FACULTY', 'HOD'].includes(u.role)) as StaffUser[]);
      setShowAddModal(true);
    } catch (e) {
      showError('Failed to load staff list');
    }
  };

  const openEditModal = async (dept: DepartmentDetails) => {
    setEditDept(dept);
    setEditForm({
      name: dept.name,
      code: dept.code || '',
      description: dept.description || '',
      hodId: dept.hod_id?.toString() || '',
      status: (dept.status as 'ACTIVE' | 'INACTIVE') || 'ACTIVE'
    });
    setShowHodConfirm(false);
    setPendingHodId('');

    try {
      const users = await UserService.getUsers();
      // Filter for faculty from the same department only (case-insensitive and trimmed)
      setStaffList(users.filter((u: any) =>
        ['FACULTY', 'HOD'].includes(u.role) &&
        u.department?.trim().toLowerCase() === dept.name?.trim().toLowerCase()
      ) as StaffUser[]);
    } catch (e) {
      showError('Failed to load staff list');
    }
  };

  const handleEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editDept) return;
    setSaving(true);
    try {
      await DepartmentService.updateDepartment(editDept.id, {
        name: editForm.name,
        code: editForm.code,
        description: editForm.description,
        hodId: editForm.hodId ? Number(editForm.hodId) : null,
        status: editForm.status
      } as any);
      setEditDept(null);
      fetchDepartments();
    } catch (e: any) {
      showError(e.message);
    } finally {
      setSaving(false);
    }
  };

  const filteredDepartments = departments;
  const paginatedDepartments = departments;

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">Department Management</h1>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input
              type="text"
              placeholder="Search departments..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-brand-500 outline-none w-64 shadow-sm"
            />
          </div>
          <button 
            onClick={openAddModal}
            className="flex items-center gap-2 px-4 py-2.5 bg-brand-600 text-white rounded-xl hover:bg-brand-700 font-bold text-sm shadow-lg shadow-brand-100 transition-all"
          >
            <Plus size={18} />
            Add Department
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50/50 border-b border-slate-200">
                <th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest whitespace-nowrap">Department</th>
                <th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest whitespace-nowrap">Code</th>
                <th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest text-center whitespace-nowrap">Students</th>
                <th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest text-center whitespace-nowrap">Faculty</th>
                <th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest whitespace-nowrap">HOD</th>
                <th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest text-center whitespace-nowrap">Status</th>
                <th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest text-center whitespace-nowrap">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr><td colSpan={7} className="px-6 py-12 text-center text-slate-400 text-sm">Loading departments...</td></tr>
              ) : paginatedDepartments.length === 0 ? (
                <tr><td colSpan={7} className="px-6 py-12 text-center text-slate-400 text-sm">No departments found</td></tr>
              ) : (
                paginatedDepartments.map((dept) => (
                  <tr key={dept.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4 min-w-[220px]">
                      <div className="font-bold text-slate-900 leading-snug break-words">{dept.name}</div>
                      <div className="text-xs text-slate-500 truncate max-w-xs">{dept.description || 'No description'}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="px-2 py-1 bg-brand-50 text-brand-700 rounded-md text-[10px] font-bold uppercase whitespace-nowrap">{dept.code || '-'}</span>
                    </td>
                    <td className="px-6 py-4 text-center whitespace-nowrap">
                      <div className="flex items-center justify-center">
                        <div className="flex items-center gap-1 text-blue-600 whitespace-nowrap">
                          <Users size={16} />
                          <span className="font-bold text-sm">{dept.student_count || 0}</span>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-center whitespace-nowrap">
                      <div className="flex items-center justify-center">
                        <div className="flex items-center gap-1 text-indigo-600 whitespace-nowrap">
                          <BookOpen size={16} className="text-indigo-600" />
                          <span className="font-bold text-sm">{dept.faculty_count || 0}</span>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 font-medium text-slate-700 whitespace-nowrap">{dept.hod_name || 'Unassigned'}</td>
                    <td className="px-6 py-4 text-center whitespace-nowrap">
                      <span className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-widest whitespace-nowrap ${
                        dept.status === 'ACTIVE' ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' : 'bg-red-50 text-red-600 border border-red-100'
                      }`}>
                        {dept.status || 'ACTIVE'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center justify-center gap-2">
                        <button 
                          onClick={() => fetchDeptDetails(dept.id)}
                          className="p-2 text-slate-400 hover:text-brand-600 hover:bg-brand-50 rounded-lg transition-all"
                          title="View Details"
                        >
                          <Eye size={18} />
                        </button>
                        <button 
                          onClick={() => openEditModal(dept)}
                          className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                          title="Edit"
                        >
                          <Pencil size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination */}
      <TablePagination
        currentPage={currentPage}
        totalEntries={totalEntries}
        entriesPerPage={itemsPerPage}
        onPageChange={setCurrentPage}
      />

      {/* View Modal */}
      <Modal
        isOpen={!!viewDept}
        onClose={() => setViewDept(null)}
        title="Department Overview"
        maxWidth="max-w-2xl"
      >
        {viewDept && (
          <div className="space-y-6 p-1">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-brand-50 flex items-center justify-center text-brand-600 shadow-sm">
                <Building2 size={24} />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-xl font-black text-slate-900 tracking-tight">{viewDept.name}</h3>
                  <span className="px-2 py-0.5 bg-brand-50 text-brand-700 rounded text-[10px] font-bold uppercase">{viewDept.code}</span>
                </div>
                <p className="text-sm text-slate-500 font-medium">{viewDept.description || 'No description provided.'}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <StatItem 
                label="Students" 
                value={viewDept.stats?.students || 0} 
                icon={<Users size={18} className="text-blue-600" />} 
                bgColor="bg-blue-50"
              />
              <StatItem 
                label="Faculty" 
                value={viewDept.stats?.faculty || 0} 
                icon={<BookOpen size={18} className="text-indigo-600" />} 
                bgColor="bg-indigo-50"
              />
              <StatItem 
                label="Logs Total" 
                value={viewDept.stats?.logs?.total || 0} 
                icon={<FileText size={18} className="text-emerald-600" />} 
                bgColor="bg-emerald-50"
              />
              <StatItem 
                label="Logs Pending" 
                value={viewDept.stats?.logs?.pending || 0} 
                icon={<Clock size={18} className="text-amber-600" />} 
                bgColor="bg-amber-50"
              />
            </div>

            <div className="space-y-3">
              <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Assigned HOD</h4>
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-slate-400 shadow-sm border border-slate-100">
                  <UserIcon size={20} />
                </div>
                <div>
                  <div className="font-bold text-slate-900">{viewDept.hod_name || 'No HOD Assigned'}</div>
                  <div className="text-xs text-slate-500">{viewDept.hod_email || '—'}</div>
                </div>
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Edit Modal */}
      <Modal
        isOpen={!!editDept}
        onClose={() => setEditDept(null)}
        title={
          <div className="flex items-center justify-between gap-4">
            <span>Edit Department</span>
            {editDept && (
              <span className={`px-4 py-1.5 rounded-full text-xs font-bold whitespace-nowrap ${
                editForm.status === 'ACTIVE'
                  ? 'bg-emerald-100 text-emerald-700'
                  : 'bg-red-100 text-red-700'
              }`}>
                {editForm.status}
              </span>
            )}
          </div>
        }
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleEdit} className="space-y-5 p-1">

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Department Name *</label>
              <input
                type="text"
                required
                maxLength={100}
                value={editForm.name}
                onChange={(e) => setEditForm({...editForm, name: e.target.value})}
                className="w-full bg-white border border-slate-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-brand-500 outline-none shadow-sm"
                placeholder="e.g. Anatomy"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Code</label>
              <input
                type="text"
                maxLength={10}
                value={editForm.code}
                onChange={(e) => setEditForm({...editForm, code: e.target.value})}
                className="w-full bg-white border border-slate-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-brand-500 outline-none shadow-sm uppercase"
                placeholder="e.g. AN"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Status</label>
              <select
                value={editForm.status}
                onChange={(e) => setEditForm({...editForm, status: e.target.value as 'ACTIVE' | 'INACTIVE'})}
                className="w-full bg-white border border-slate-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-brand-500 outline-none shadow-sm"
              >
                <option value="ACTIVE">ACTIVE</option>
                <option value="INACTIVE">INACTIVE</option>
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Description</label>
            <textarea
              maxLength={500}
              value={editForm.description}
              onChange={(e) => setEditForm({...editForm, description: e.target.value})}
              className="w-full bg-white border border-slate-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-brand-500 outline-none shadow-sm h-24 resize-none"
              placeholder="Enter department description..."
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Assign HOD</label>
            <select
              value={editForm.hodId}
              onChange={(e) => {
                const newHodId = e.target.value;
                if (editDept && newHodId !== editDept.hod_id?.toString()) {
                  setPendingHodId(newHodId);
                  setShowHodConfirm(true);
                } else {
                  setEditForm({...editForm, hodId: newHodId});
                }
              }}
              className="w-full bg-white border border-slate-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-brand-500 outline-none shadow-sm"
            >
              <option value="">No HOD Assigned</option>
              {staffList.map(staff => (
                <option key={staff.id} value={staff.id}>{staff.name} ({staff.email})</option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Status</label>
            <select
              value={editForm.status}
              onChange={(e) => setEditForm({...editForm, status: e.target.value as 'ACTIVE' | 'INACTIVE'})}
              className="w-full bg-white border border-slate-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-brand-500 outline-none shadow-sm"
            >
              <option value="ACTIVE">Active</option>
              <option value="INACTIVE">Inactive</option>
            </select>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 mt-6">
            <button
              type="button"
              onClick={() => setEditDept(null)}
              className="px-6 py-2.5 text-sm font-bold text-slate-500 hover:text-slate-700 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-8 py-2.5 bg-brand-600 text-white rounded-xl hover:bg-brand-700 font-bold text-sm shadow-lg shadow-brand-100 transition-all disabled:opacity-50"
            >
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </Modal>

      {/* HOD Change Confirmation Modal */}
      <Modal
        isOpen={showHodConfirm}
        onClose={() => {
          setShowHodConfirm(false);
          setPendingHodId('');
        }}
        title="Confirm HOD Change"
        maxWidth="max-w-md"
      >
        <div className="space-y-4">
          <p className="text-slate-700">Are you sure you want to update the assignment of HOD?</p>
          <div className="flex justify-end gap-3 pt-4">
            <button
              onClick={() => {
                setShowHodConfirm(false);
                setPendingHodId('');
              }}
              className="px-6 py-2.5 text-sm font-bold text-slate-500 hover:text-slate-700 transition-colors"
            >
              No
            </button>
            <button
              onClick={() => {
                setEditForm({...editForm, hodId: pendingHodId});
                setShowHodConfirm(false);
                setPendingHodId('');
              }}
              className="px-6 py-2.5 bg-brand-600 text-white rounded-xl hover:bg-brand-700 font-bold text-sm shadow-lg shadow-brand-100 transition-all"
            >
              Yes
            </button>
          </div>
        </div>
      </Modal>

      {/* Add Department Modal */}
      <Modal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        title="Add New Department"
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleAdd} className="space-y-5 p-1">

          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Department Name *</label>
            <input
              type="text"
              required
              maxLength={100}
              value={addForm.name}
              onChange={(e) => setAddForm({...addForm, name: e.target.value})}
              className="w-full bg-white border border-slate-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-brand-500 outline-none shadow-sm"
              placeholder="e.g. Anatomy"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Code</label>
              <input
                type="text"
                maxLength={10}
                value={addForm.code}
                onChange={(e) => setAddForm({...addForm, code: e.target.value})}
                className="w-full bg-white border border-slate-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-brand-500 outline-none shadow-sm uppercase"
                placeholder="e.g. AN"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Status</label>
              <select
                value={addForm.status}
                onChange={(e) => setAddForm({...addForm, status: e.target.value as 'ACTIVE' | 'INACTIVE'})}
                className="w-full bg-white border border-slate-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-brand-500 outline-none shadow-sm"
              >
                <option value="ACTIVE">ACTIVE</option>
                <option value="INACTIVE">INACTIVE</option>
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Description</label>
            <textarea
              maxLength={500}
              value={addForm.description}
              onChange={(e) => setAddForm({...addForm, description: e.target.value})}
              className="w-full bg-white border border-slate-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-brand-500 outline-none shadow-sm h-24 resize-none"
              placeholder="Enter department description..."
            />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 mt-6">
            <button
              type="button"
              onClick={() => setShowAddModal(false)}
              className="px-6 py-2.5 text-sm font-bold text-slate-500 hover:text-slate-700 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={adding}
              className="px-8 py-2.5 bg-brand-600 text-white rounded-xl hover:bg-brand-700 font-bold text-sm shadow-lg shadow-brand-100 transition-all disabled:opacity-50"
            >
              {adding ? 'Adding...' : 'Add Department'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

const StatItem = ({ label, value, icon, bgColor }: { label: string; value: number | string; icon: React.ReactNode; bgColor: string }) => (
  <div className={`p-4 rounded-2xl ${bgColor} border border-white/50 shadow-sm flex flex-col items-center justify-center text-center`}>
    <div className="p-2 bg-white/80 rounded-lg shadow-inner mb-2">
      {icon}
    </div>
    <div className="text-xl font-black text-slate-900">{value}</div>
    <div className="text-[9px] font-bold text-slate-500 uppercase tracking-widest mt-0.5">{label}</div>
  </div>
);

const BookOpen = ({ size, className }: { size: number; className?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
    <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
  </svg>
);

export default DepartmentPage;
