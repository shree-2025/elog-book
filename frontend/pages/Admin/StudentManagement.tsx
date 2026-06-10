import React, { useEffect, useState } from 'react';
import { 
  Users, Search, Filter, Plus, Pencil, Trash2, Eye, Upload, X, ChevronLeft, ChevronRight, Loader2
} from 'lucide-react';
import { UserService } from '../../services/userService';
import { DepartmentService, Department } from '../../services/departmentService';
import { BatchService, Batch } from '../../services/batchService';
import { Modal } from '../../components/common/Modal';
import { useError } from '../../components/common/GlobalErrorHandler';
import { User, UserRole } from '../../types';
import { toastService } from '../../services/toastService';
import ToastContainer from '../../components/common/Toast';
import { TablePagination } from '../../components/common/TablePagination';

interface StudentMember {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  department: string;
  batch?: string;
  batchId?: string;
  status: 'ACTIVE' | 'INACTIVE';
}

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5002/api';

const StudentManagementPage: React.FC = () => {
  const [students, setStudents] = useState<StudentMember[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [batches, setBatches] = useState<Batch[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDept, setSelectedDept] = useState('all');
  const [selectedBatch, setSelectedBatch] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  const [totalEntries, setTotalEntries] = useState(0);

  // Add Student Modal
  const [showAddModal, setShowAddModal] = useState(false);
  const [addForm, setAddForm] = useState({
    name: '',
    email: '',
    role: UserRole.STUDENT,
    department: '',
    batch: '',
    status: 'ACTIVE' as 'ACTIVE' | 'INACTIVE'
  });
  const [adding, setAdding] = useState(false);

  // Bulk Upload Modal
  const [showBulkModal, setShowBulkModal] = useState(false);
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  interface FailedEntry {
    row?: number;
    email?: string;
    error: string;
    data?: { name?: string; email?: string; department?: string; batch?: string; role?: string; status?: string };
  }

  const [uploadResults, setUploadResults] = useState<{
    successCount: number;
    errorCount: number;
    totalRows: number;
    errors: FailedEntry[];
  } | null>(null);

  // Delete Modal
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deletingUser, setDeletingUser] = useState<StudentMember | null>(null);
  const [deleting, setDeleting] = useState(false);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<StudentMember | null>(null);
  const [saving, setSaving] = useState(false);
  const { showError } = useError();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    role: UserRole.STUDENT,
    status: 'ACTIVE' as 'ACTIVE' | 'INACTIVE',
    batch: '',
    departmentId: ''
  });

  useEffect(() => {
    const loadInitialData = async () => {
      try {
        const [deptsData, batchesData] = await Promise.all([
          DepartmentService.getDepartments(),
          BatchService.getBatches()
        ]);
        setDepartments(deptsData);
        setBatches(batchesData);
      } catch (e: any) {
        toastService.error('Error', e.message || 'Failed to fetch filters data');
      }
    };
    loadInitialData();
  }, []);

  useEffect(() => {
    fetchData();
  }, [currentPage, searchQuery, selectedDept, selectedBatch, selectedStatus]);

  // Reset to page 1 when filter values change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, selectedDept, selectedBatch, selectedStatus]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await UserService.getUsers({
        roles: UserRole.STUDENT,
        page: currentPage,
        limit: itemsPerPage,
        search: searchQuery,
        department: selectedDept === 'all' ? undefined : selectedDept,
        batch: selectedBatch === 'all' ? undefined : selectedBatch,
        status: selectedStatus === 'all' ? undefined : selectedStatus
      });
      const dataList = Array.isArray(res) ? res : (res?.data || []);
      const total = Array.isArray(res) ? res.length : (res?.total || 0);
      const studentsOnly = dataList.map((u: any) => ({
        ...u,
        batch: u.batch,
        batchId: u.batch_id
      }));
      setStudents(studentsOnly);
      setTotalEntries(total);
    } catch (e: any) {
      toastService.error('Error', e.message || 'Failed to fetch students data');
    } finally {
      setLoading(false);
    }
  };

  const openAddModal = () => {
    setAddForm({
      name: '',
      email: '',
      role: UserRole.STUDENT,
      department: '',
      batch: '',
      status: 'ACTIVE'
    });
    setShowAddModal(true);
  };

  const handleAddStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!addForm.name.trim() || !addForm.email.trim()) {
      toastService.error('Validation Error', 'Name and email are required');
      return;
    }
    setAdding(true);
    try {
      const result = await UserService.createUser(addForm);
      toastService.success('Student Added', `Successfully added ${addForm.name}`);
      setShowAddModal(false);
      fetchData();
      if (result.defaultPassword) {
        toastService.info('Default Password', `Default password: ${result.defaultPassword}`);
      }
    } catch (e: any) {
      toastService.error('Error', e.message || 'Failed to create student');
    } finally {
      setAdding(false);
    }
  };

  const openBulkModal = () => {
    setUploadFile(null);
    setUploadResults(null);
    setShowBulkModal(true);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const allowedTypes = ['text/csv', 'application/vnd.ms-excel', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'];
      if (allowedTypes.includes(file.type) || file.name.endsWith('.csv') || file.name.endsWith('.xlsx') || file.name.endsWith('.xls')) {
        setUploadFile(file);
        setUploadResults(null);
      } else {
        toastService.error('Invalid File', 'Please upload a CSV or Excel file');
      }
    }
  };

  const handleBulkUpload = async () => {
    if (!uploadFile) {
      toastService.error('No File', 'Please select a file to upload');
      return;
    }
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', uploadFile);
      const response = await fetch(`${API_URL}/users/bulk-create`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` },
        body: formData
      });
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: 'Bulk upload failed' }));
        throw new Error(errorData.message || 'Bulk upload failed');
      }
      const result = await response.json();
      const totalRows = result.successCount + result.errorCount;
      setUploadResults({ ...result, totalRows });
      fetchData();
      if (result.successCount > 0) toastService.success('Upload Successful', `Successfully uploaded ${result.successCount} students`);
      if (result.errorCount > 0) toastService.warning('Partial Upload', `${result.errorCount} students failed to upload`);
    } catch (e: any) {
      toastService.error('Upload Failed', e.message || 'Bulk upload failed');
    } finally {
      setUploading(false);
    }
  };

  const downloadTemplate = () => {
    const deptNames = departments.map(d => d.name).join(', ');
    const batchNames = batches.map(b => b.name).join(', ');
    const sampleDept = departments[0]?.name || 'Anatomy';
    const sampleBatch = batches[0]?.name || '2023-24';

    const csvContent = `# INSTRUCTIONS FOR STUDENT BULK UPLOAD
# 1. Accepted formats: .csv or .xlsx
# 2. Required fields: name, email, role, department, batch
# 3. Role must be: STUDENT
# 4. Departments: ${deptNames}
# 5. Batches: ${batchNames}
# 6. Email must be unique. Existing emails will be skipped.
# 7. Default password will be generated and emailed to users.
# 8. Remove these instructions during upload.
#
name,email,role,department,batch,status
John Student,john.student@example.com,STUDENT,${sampleDept},${sampleBatch},ACTIVE
Jane Smith,jane.smith@example.com,STUDENT,${sampleDept},${sampleBatch},ACTIVE`;

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'student_template.csv';
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const downloadFailedEntries = () => {
    if (!uploadResults || uploadResults.errors.length === 0) return;
    const headers = ['name', 'email', 'role', 'department', 'batch', 'status', 'error_reason'];
    const rows = uploadResults.errors.map(err => {
      const d = err.data || {};
      return [
        d.name || '', d.email || '', d.role || '', d.department || '', d.batch || '', d.status || '', err.error
      ].map(v => `"${(v || '').replace(/"/g, '""')}"`).join(',');
    });
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'failed_students.csv';
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const openDeleteModal = (user: StudentMember) => {
    setDeletingUser(user);
    setShowDeleteModal(true);
  };

  const handleDelete = async () => {
    if (!deletingUser) return;
    setDeleting(true);
    try {
      await UserService.deleteUser(deletingUser.id);
      toastService.success('Student Deleted', `${deletingUser.name} removed successfully`);
      setShowDeleteModal(false);
      setDeletingUser(null);
      fetchData();
    } catch (e: any) {
      toastService.error('Delete Failed', e.message || 'Failed to delete student');
    } finally {
      setDeleting(false);
    }
  };

  const handleOpenEdit = (user: StudentMember) => {
    setEditingUser(user);
    
    // Find the batch ID if it's missing but we have the batch name
    let initialBatch = user.batchId || '';
    if (!initialBatch && user.batch) {
      const foundBatch = batches.find(b => b.name === user.batch);
      if (foundBatch) initialBatch = foundBatch.id.toString();
    }

    const dept = departments.find(d => d.name === user.department);
    setFormData({
      name: user.name,
      email: user.email,
      role: user.role,
      status: user.status,
      batch: initialBatch || user.batch || '',
      departmentId: dept?.id?.toString() || ''
    });
    setIsModalOpen(true);
  };

  const handleUpdateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;
    setSaving(true);
    try {
      const payload = {
        name: formData.name,
        email: formData.email,
        role: formData.role,
        status: formData.status,
        batch: formData.batch,
        departmentId: formData.departmentId
      };
      const res = await fetch(`${API_URL}/users/${editingUser.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(payload)
      });
      if (!res.ok) {
        const errorData = await res.json().catch(() => ({ message: 'Failed to update student' }));
        throw new Error(errorData.message || 'Failed to update student');
      }

      toastService.success('Student Updated', `Successfully updated ${formData.name}`);
      setIsModalOpen(false);
      fetchData();
    } catch (e: any) {
      toastService.error('Update Failed', e.message);
    } finally {
      setSaving(false);
    }
  };

  const filteredStudents = students;

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-brand-50 rounded-lg text-brand-600">
            <Users size={24} />
          </div>
          <div>
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">Student Management</h1>
            <p className="text-sm text-slate-500 font-medium">Manage and organize your institution's workforce and students</p>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          <button 
            onClick={openBulkModal}
            className="flex items-center gap-2 px-4 py-2 text-sm font-bold text-slate-600 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-all shadow-sm"
          >
            <Upload size={18} />
            Bulk Upload
          </button>
          <button 
            onClick={openAddModal}
            className="bg-brand-600 text-white px-4 py-2 rounded-xl hover:bg-brand-700 transition-all font-bold text-sm flex items-center gap-2 shadow-lg shadow-brand-100"
          >
            <Plus size={18} />
            Add Student
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        {/* Inline Filter Row */}
        <div className="bg-slate-50/50 border-b border-slate-200 p-4">
          <div className="flex flex-col lg:flex-row gap-4 items-center">
            {/* Search Bar */}
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input
                type="text"
                placeholder="Search by name, email, department..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-brand-500 outline-none shadow-sm"
              />
            </div>
            
            {/* Department Filter */}
            <div className="min-w-[160px]">
              <select
                value={selectedDept}
                onChange={(e) => setSelectedDept(e.target.value)}
                className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-bold text-slate-600 outline-none shadow-sm"
              >
                <option value="all">All Departments</option>
                {departments.map(d => <option key={d.id} value={d.name}>{d.name}</option>)}
              </select>
            </div>

            {/* Batch Filter */}
            <div className="min-w-[140px]">
              <select
                value={selectedBatch}
                onChange={(e) => setSelectedBatch(e.target.value)}
                className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-bold text-slate-600 outline-none shadow-sm"
              >
                <option value="all">All Batches</option>
                {batches.map(b => <option key={b.id} value={b.name}>{b.name}</option>)}
              </select>
            </div>
            
            {/* Status Filter */}
            <div className="min-w-[130px]">
              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-sm font-bold text-slate-600 outline-none shadow-sm"
              >
                <option value="all">Any Status</option>
                <option value="ACTIVE">Active</option>
                <option value="INACTIVE">Inactive</option>
              </select>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50 border-b border-slate-200">
                <th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest whitespace-nowrap">User</th>
                <th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest whitespace-nowrap">Department</th>
                <th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest text-center whitespace-nowrap">Status</th>
                <th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest text-right whitespace-nowrap">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr><td colSpan={4} className="px-6 py-12 text-center text-slate-400">Loading student records...</td></tr>
              ) : filteredStudents.length === 0 ? (
                <tr><td colSpan={4} className="px-6 py-12 text-center text-slate-400">No students found</td></tr>
              ) : (
                filteredStudents.map((user) => (
                  <tr key={user.id} className="hover:bg-slate-50/30 transition-colors group">
                    <td className="px-6 py-4 min-w-[200px]">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-brand-50 flex items-center justify-center text-brand-600 font-bold text-sm border border-brand-100 whitespace-nowrap">
                          {user.name.charAt(0)}
                        </div>
                        <div>
                          <div className="font-bold text-slate-900 leading-snug break-words">{user.name}</div>
                          <div className="text-xs text-slate-400">{user.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 min-w-[150px]">
                      <span className="font-bold text-slate-600 text-sm block leading-snug break-words">{user.department || '—'}</span>
                    </td>
                    <td className="px-6 py-4 text-center whitespace-nowrap">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase whitespace-nowrap ${user.status === 'ACTIVE' ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${user.status === 'ACTIVE' ? 'bg-emerald-500' : 'bg-red-500'}`} />
                        {user.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-2">
                        <button onClick={() => handleOpenEdit(user)} className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"><Pencil size={18} /></button>
                        <button onClick={() => openDeleteModal(user)} className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"><Trash2 size={18} /></button>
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

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={
          <div className="flex items-center gap-3">
            <span>Edit Student</span>
            {editingUser && (
              <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${editingUser.status === 'ACTIVE' ? 'bg-emerald-100 text-emerald-700 border border-emerald-200' : 'bg-red-100 text-red-700 border border-red-200'}`}>
                {editingUser.status}
              </span>
            )}
          </div>
        }
        maxWidth="max-w-xl"
      >
        <form onSubmit={handleUpdateUser} className="space-y-5 p-1">

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-700 ml-1 uppercase tracking-wider">Full Name</label>
              <input
                type="text"
                required
                maxLength={100}
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
                className="w-full bg-white border border-slate-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-brand-500 outline-none shadow-sm"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-700 ml-1 uppercase tracking-wider">Email</label>
              <input
                type="email"
                required
                maxLength={255}
                value={formData.email}
                onChange={(e) => setFormData({...formData, email: e.target.value})}
                className="w-full bg-white border border-slate-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-brand-500 outline-none shadow-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-700 ml-1 uppercase tracking-wider">Department</label>
              <select
                value={formData.departmentId}
                onChange={(e) => setFormData({...formData, departmentId: e.target.value})}
                className="w-full bg-white border border-slate-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-brand-500 outline-none shadow-sm"
              >
                <option value="">Select Department</option>
                {departments.map(d => (
                  <option key={d.id} value={d.id}>{d.name}</option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-700 ml-1 uppercase tracking-wider">Batch</label>
              <select
                value={formData.batch}
                onChange={(e) => setFormData({...formData, batch: e.target.value})}
                className="w-full bg-white border border-slate-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-brand-500 outline-none shadow-sm"
              >
                <option value="">Select Batch</option>
                {batches.map(b => (
                  <option key={b.id} value={b.id.toString()}>{b.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-slate-700 ml-1 uppercase tracking-wider">Status</label>
            <select
              value={formData.status}
              onChange={(e) => setFormData({...formData, status: e.target.value as 'ACTIVE' | 'INACTIVE'})}
              className="w-full bg-white border border-slate-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-brand-500 outline-none shadow-sm"
            >
              <option value="ACTIVE">ACTIVE</option>
              <option value="INACTIVE">INACTIVE</option>
            </select>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 mt-6">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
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

      {/* Add Student Modal */}
      <Modal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        title="Add New Student"
        maxWidth="max-w-xl"
      >
        <form onSubmit={handleAddStudent} className="space-y-5 p-1">
          <p className="text-xs text-slate-500 font-medium">Create a new student account</p>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-700 ml-1 uppercase tracking-wider">Full Name <span className="text-red-500">*</span></label>
              <input
                type="text"
                required
                maxLength={100}
                value={addForm.name}
                onChange={(e) => setAddForm({...addForm, name: e.target.value.replace(/[^a-zA-Z\s.]/g, '')})}
                className="w-full bg-white border border-slate-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-brand-500 outline-none shadow-sm"
                placeholder="Enter student name"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-700 ml-1 uppercase tracking-wider">Email <span className="text-red-500">*</span></label>
              <input
                type="email"
                required
                maxLength={255}
                value={addForm.email}
                onChange={(e) => setAddForm({...addForm, email: e.target.value})}
                className="w-full bg-white border border-slate-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-brand-500 outline-none shadow-sm"
                placeholder="student@example.com"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-700 ml-1 uppercase tracking-wider">Department <span className="text-red-500">*</span></label>
              <select
                value={addForm.department}
                onChange={(e) => setAddForm({...addForm, department: e.target.value})}
                className="w-full bg-white border border-slate-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-brand-500 outline-none shadow-sm"
                required
              >
                <option value="">Select Department</option>
                {departments.map(d => (
                  <option key={d.id} value={d.name}>{d.name}</option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-700 ml-1 uppercase tracking-wider">Batch <span className="text-red-500">*</span></label>
              <select
                value={addForm.batch}
                onChange={(e) => setAddForm({...addForm, batch: e.target.value})}
                className="w-full bg-white border border-slate-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-brand-500 outline-none shadow-sm"
                required
              >
                <option value="">Select Batch</option>
                {batches.map(b => (
                  <option key={b.id} value={b.id.toString()}>{b.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-slate-700 ml-1 uppercase tracking-wider">Status</label>
            <select
              value={addForm.status}
              onChange={(e) => setAddForm({...addForm, status: e.target.value as 'ACTIVE' | 'INACTIVE'})}
              className="w-full bg-white border border-slate-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-brand-500 outline-none shadow-sm"
            >
              <option value="ACTIVE">ACTIVE</option>
              <option value="INACTIVE">INACTIVE</option>
            </select>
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
              {adding ? 'Adding...' : 'Add Student'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Bulk Upload Modal */}
      <Modal
        isOpen={showBulkModal}
        onClose={() => setShowBulkModal(false)}
        title="Bulk Upload Students"
      >
        <div className="space-y-5 p-1">
          <p className="text-xs text-slate-500 font-medium">Upload multiple students from a CSV or Excel file</p>
          
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center text-blue-600 flex-shrink-0">
                <Upload size={16} />
              </div>
              <div className="flex-1">
                <h4 className="text-sm font-bold text-blue-900 mb-1">Download Template</h4>
                <p className="text-xs text-blue-700 mb-3">Ensure proper formatting using our CSV template</p>
                <button
                  onClick={downloadTemplate}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-bold text-xs transition-all flex items-center gap-2 w-fit"
                >
                  <Upload size={14} />
                  Download student_template.csv
                </button>
              </div>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700 ml-1">Upload File *</label>
            <div className="border-2 border-dashed border-slate-300 rounded-xl p-6 text-center hover:border-brand-400 transition-colors">
              <input
                type="file"
                accept=".csv,.xlsx,.xls"
                onChange={handleFileUpload}
                className="hidden"
                id="student-bulk-upload"
              />
              <label htmlFor="student-bulk-upload" className="cursor-pointer">
                <Upload size={32} className="mx-auto text-slate-400 mb-2" />
                <p className="text-sm text-slate-600 font-medium">
                  {uploadFile ? uploadFile.name : 'Click to upload or drag and drop'}
                </p>
                <p className="text-xs text-slate-400 mt-1">CSV, XLS, or XLSX (Max 10MB)</p>
              </label>
            </div>
          </div>

          {/* Upload Results */}
          {uploadResults && (
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
              <h4 className="text-sm font-bold text-slate-900">Upload Results</h4>

              {/* Summary cards */}
              <div className="grid grid-cols-3 gap-3">
                <div className="bg-white border border-slate-200 rounded-lg p-3 text-center">
                  <div className="text-lg font-black text-slate-700">{uploadResults.totalRows}</div>
                  <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Total Rows</div>
                </div>
                <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-3 text-center">
                  <div className="text-lg font-black text-emerald-700">{uploadResults.successCount}</div>
                  <div className="text-[10px] font-bold text-emerald-600 uppercase tracking-widest">Success</div>
                </div>
                <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-center">
                  <div className="text-lg font-black text-red-700">{uploadResults.errorCount}</div>
                  <div className="text-[10px] font-bold text-red-600 uppercase tracking-widest">Failed</div>
                </div>
              </div>

              {/* Failed entries */}
              {uploadResults.errors.length > 0 && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-bold text-red-600">Failed Entries ({uploadResults.errorCount})</p>
                    <button
                      onClick={downloadFailedEntries}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-red-600 text-white rounded-lg text-[10px] font-bold hover:bg-red-700 transition-all"
                    >
                      <Upload size={12} />
                      Download Failed CSV
                    </button>
                  </div>
                  <div className="bg-white border border-slate-200 rounded-lg overflow-hidden max-h-56 overflow-y-auto divide-y divide-slate-100">
                    {uploadResults.errors.map((err, index) => (
                      <div key={index} className="p-3 space-y-2">
                        <div className="flex flex-wrap gap-x-4 gap-y-1">
                          <div className="flex items-center gap-1.5">
                            <span className="text-[10px] font-bold text-slate-400 uppercase">Name</span>
                            <span className="text-xs text-slate-700 font-medium">{err.data?.name || '—'}</span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <span className="text-[10px] font-bold text-slate-400 uppercase">Email</span>
                            <span className="text-xs text-slate-700">{err.data?.email || err.email || '—'}</span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <span className="text-[10px] font-bold text-slate-400 uppercase">Dept</span>
                            <span className="text-xs text-slate-700">{err.data?.department || '—'}</span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <span className="text-[10px] font-bold text-slate-400 uppercase">Batch</span>
                            <span className="text-xs text-slate-700">{err.data?.batch || '—'}</span>
                          </div>
                        </div>
                        <div className="flex items-start gap-1.5 bg-red-50 rounded-lg px-3 py-2">
                          <span className="text-[10px] font-bold text-red-400 uppercase mt-0.5">Error</span>
                          <span className="text-xs text-red-700 leading-relaxed">{err.error}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 mt-6">
            <button
              type="button"
              onClick={() => setShowBulkModal(false)}
              className="px-6 py-2.5 text-sm font-bold text-slate-500 hover:text-slate-700 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleBulkUpload}
              disabled={!uploadFile || uploading || uploadResults !== null}
              className="px-8 py-2.5 bg-brand-600 text-white rounded-xl hover:bg-brand-700 font-bold text-sm shadow-lg shadow-brand-100 transition-all disabled:opacity-50 flex items-center gap-2"
            >
              {uploading ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  Uploading...
                </>
              ) : uploadResults !== null ? (
                <>
                  <Upload size={18} />
                  Upload Complete
                </>
              ) : (
                <>
                  <Upload size={18} />
                  Upload Students
                </>
              )}
            </button>
          </div>
        </div>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={showDeleteModal}
        onClose={() => { setShowDeleteModal(false); setDeletingUser(null); }}
        title="Delete Student"
      >
        <div className="space-y-5 p-1">
          <div className="flex items-start gap-4 bg-red-50 border border-red-200 rounded-xl p-4">
            <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center flex-shrink-0">
              <Trash2 size={20} className="text-red-600" />
            </div>
            <div>
              <h4 className="font-bold text-red-900 text-sm">Are you sure you want to delete this student?</h4>
              <p className="text-xs text-red-700 mt-1">This action cannot be undone. All student records will be permanently removed.</p>
            </div>
          </div>

          {deletingUser && (
            <div className="bg-white border border-slate-200 rounded-xl p-4 text-sm">
              <p className="font-bold text-slate-900">{deletingUser.name}</p>
              <p className="text-slate-500">{deletingUser.email}</p>
              <p className="text-slate-500 mt-1">{deletingUser.department} • {deletingUser.batch}</p>
            </div>
          )}

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
            <button
              onClick={() => { setShowDeleteModal(false); setDeletingUser(null); }}
              className="px-6 py-2.5 text-sm font-bold text-slate-500 hover:text-slate-700 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleDelete}
              disabled={deleting}
              className="px-8 py-2.5 bg-red-600 text-white rounded-xl hover:bg-red-700 font-bold text-sm shadow-lg transition-all disabled:opacity-50"
            >
              {deleting ? 'Deleting...' : 'Delete Student'}
            </button>
          </div>
        </div>
      </Modal>
      
      <ToastContainer />
    </div>
  );
};

export default StudentManagementPage;
