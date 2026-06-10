import React, { useEffect, useState } from 'react';
import {
  GraduationCap, Search, Plus, Pencil, Trash2, Upload, Filter, X, ChevronLeft, ChevronRight, Loader2
} from 'lucide-react';
import { AlumniService } from '../../services/alumniService';
import { BatchService, Batch } from '../../services/batchService';
import { Modal } from '../../components/common/Modal';
import { toastService } from '../../services/toastService';
import ToastContainer from '../../components/common/Toast';
import { TablePagination } from '../../components/common/TablePagination';

interface Alumni {
  id: string;
  name: string;
  email: string;
  batch_year: string;
  current_position: string;
  achievements?: string;
  linkedin_url?: string;
}

const AlumniManagementPage: React.FC = () => {
  const [alumniList, setAlumniList] = useState<Alumni[]>([]);
  const [batches, setBatches] = useState<Batch[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBatch, setSelectedBatch] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  const [totalEntries, setTotalEntries] = useState(0);
  
  // Add Alumni Modal
  const [showAddModal, setShowAddModal] = useState(false);
  const [addForm, setAddForm] = useState({
    name: '',
    email: '',
    batch_year: '',
    current_position: '',
    achievements: '',
    linkedin_url: ''
  });
  const [adding, setAdding] = useState(false);

  // Edit Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAlumni, setEditingAlumni] = useState<Alumni | null>(null);
  const [saving, setSaving] = useState(false);
  
  // Delete Modal
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deletingAlumni, setDeletingAlumni] = useState<Alumni | null>(null);
  const [deleting, setDeleting] = useState(false);

  // Bulk Upload Modal
  const [showBulkModal, setShowBulkModal] = useState(false);
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  interface FailedEntry {
    row?: number;
    email?: string;
    error: string;
    data?: { name?: string; email?: string; batch?: string; current_role?: string; achievements?: string; linkedin_url?: string };
  }
  const [uploadResults, setUploadResults] = useState<{
    successCount: number;
    errorCount: number;
    totalRows: number;
    errors: FailedEntry[];
  } | null>(null);
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    batch_year: '',
    current_position: '',
    achievements: '',
    linkedin_url: ''
  });

  useEffect(() => {
    const loadInitialData = async () => {
      try {
        const batchesData = await BatchService.getBatches();
        setBatches(batchesData);
      } catch (e: any) {
        toastService.error('Error', e.message || 'Failed to fetch batches filter');
      }
    };
    loadInitialData();
  }, []);

  useEffect(() => {
    fetchData();
  }, [currentPage, searchQuery, selectedBatch]);

  // Reset page to 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, selectedBatch]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await AlumniService.getAlumni({
        search: searchQuery,
        batch: selectedBatch === 'all' ? undefined : selectedBatch,
        page: currentPage,
        limit: itemsPerPage
      });
      const dataList = Array.isArray(res) ? res : (res?.data || []);
      const total = Array.isArray(res) ? res.length : (res?.total || 0);
      setAlumniList(dataList);
      setTotalEntries(total);
    } catch (e: any) {
      toastService.error('Error', e.message || 'Failed to fetch alumni list');
    } finally {
      setLoading(false);
    }
  };

  const openAddModal = () => {
    setAddForm({
      name: '',
      email: '',
      batch_year: '',
      current_position: '',
      achievements: '',
      linkedin_url: ''
    });
    setShowAddModal(true);
  };

  const handleAddAlumni = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!addForm.name.trim() || !addForm.email.trim()) {
      toastService.error('Validation Error', 'Name and email are required');
      return;
    }
    setAdding(true);
    try {
      await AlumniService.createAlumni(addForm);
      toastService.success('Alumni Added', `Successfully added ${addForm.name}`);
      setShowAddModal(false);
      fetchData();
    } catch (e: any) {
      toastService.error('Error', e.message || 'Failed to create alumni');
    } finally {
      setAdding(false);
    }
  };

  const handleOpenModal = (alumni?: Alumni) => {
    if (alumni) {
      setEditingAlumni(alumni);
      setFormData({
        name: alumni.name,
        email: alumni.email,
        batch_year: alumni.batch_year,
        current_position: alumni.current_position,
        achievements: alumni.achievements || '',
        linkedin_url: alumni.linkedin_url || ''
      });
    } else {
      setEditingAlumni(null);
      setFormData({
        name: '',
        email: '',
        batch_year: '',
        current_position: '',
        achievements: '',
        linkedin_url: ''
      });
    }
    setIsModalOpen(true);
  };

  const openDeleteModal = (alumni: Alumni) => {
    setDeletingAlumni(alumni);
    setShowDeleteModal(true);
  };

  const handleDelete = async () => {
    if (!deletingAlumni) return;
    setDeleting(true);
    try {
      await AlumniService.deleteAlumni(deletingAlumni.id);
      toastService.success('Alumni Deleted', `${deletingAlumni.name} removed successfully`);
      setShowDeleteModal(false);
      setDeletingAlumni(null);
      fetchData();
    } catch (e: any) {
      toastService.error('Delete Failed', e.message || 'Failed to delete alumni');
    } finally {
      setDeleting(false);
    }
  };

  const handleSaveAlumni = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editingAlumni) {
        await AlumniService.updateAlumni(editingAlumni.id, formData);
        toastService.success('Alumni Updated', `Successfully updated ${formData.name}`);
      } else {
        await AlumniService.createAlumni(formData);
        toastService.success('Alumni Added', `Successfully added ${formData.name}`);
      }
      setIsModalOpen(false);
      fetchData();
    } catch (e: any) {
      toastService.error('Error', e.message || 'Failed to save alumni');
    } finally {
      setSaving(false);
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
      const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5002/api'}/alumni/bulk-upload`, {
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
      if (result.successCount > 0) toastService.success('Upload Successful', `Successfully uploaded ${result.successCount} alumni`);
      if (result.errorCount > 0) toastService.warning('Partial Upload', `${result.errorCount} alumni failed to upload`);
    } catch (e: any) {
      toastService.error('Upload Failed', e.message || 'Bulk upload failed');
    } finally {
      setUploading(false);
    }
  };

  const downloadTemplate = () => {
    const batchNames = batches.map(b => b.name).join(', ');
    const sampleBatch = batches[0]?.name || '2020';

    const csvContent = `# INSTRUCTIONS FOR ALUMNI BULK UPLOAD
# 1. Accepted formats: .csv or .xlsx
# 2. Required fields: name, email, batch, current_role
# 3. Optional fields: achievements, linkedin_url
# 4. Batch: ${batchNames}
# 5. Email must be unique. Existing emails will be skipped.
# 6. Remove these instructions during upload.
#
name,email,batch,current_role,achievements,linkedin_url
Dr. Rahul Sharma,rahul.sharma@example.com,${sampleBatch},Senior Resident Surgery,Gold Medalist in Surgery,https://linkedin.com/in/rahulsharma
Dr. Priya Patel,priya.patel@example.com,${sampleBatch},Cardiology Fellow,Research Publications: 15,https://linkedin.com/in/priyapatel`;

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'alumni_template.csv';
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const downloadFailedEntries = () => {
    if (!uploadResults || uploadResults.errors.length === 0) return;
    const headers = ['name', 'email', 'batch', 'current_role', 'achievements', 'linkedin_url', 'error_reason'];
    const rows = uploadResults.errors.map(err => {
      const d = err.data || {};
      return [
        d.name || '', d.email || '', d.batch || '', d.current_role || '', d.achievements || '', d.linkedin_url || '', err.error
      ].map(v => `"${(v || '').replace(/"/g, '""')}"`).join(',');
    });
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'failed_alumni.csv';
    a.click();
    window.URL.revokeObjectURL(url);
  };

  

  return (
    <>
      <div className="space-y-5 animate-fade-in">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-brand-50 rounded-lg text-brand-600">
              <GraduationCap size={24} />
            </div>
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">Alumni Management</h1>
          </div>
          
          <div className="flex items-center gap-3">
            <button onClick={openBulkModal} className="bg-white border border-slate-200 text-slate-700 px-4 py-2 rounded-xl hover:bg-slate-50 transition-all font-bold text-sm flex items-center gap-2 shadow-sm">
              <Upload size={18} />
              Bulk Upload
            </button>
            <button onClick={openAddModal} className="bg-brand-600 text-white px-4 py-2 rounded-xl hover:bg-brand-700 transition-all font-bold text-sm flex items-center gap-2 shadow-lg shadow-brand-100">
              <Plus size={18} />
              Add Alumni
            </button>
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row gap-4 items-center">
          <div className="relative flex-1 w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input
              type="text"
              placeholder="Search by name, email or position..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50/50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-brand-500 outline-none transition-all"
            />
          </div>
          <div className="flex items-center gap-2 w-full md:w-auto bg-slate-50/50 border border-slate-200 rounded-xl px-3 py-2">
            <Filter size={16} className="text-slate-400" />
            <select
              value={selectedBatch}
              onChange={(e) => setSelectedBatch(e.target.value)}
              className="bg-transparent text-sm font-bold text-slate-600 outline-none min-w-[120px]"
            >
              <option value="all">All Batches</option>
              {batches.map(b => (
                <option key={b.id} value={b.name}>{b.name}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/50 border-b border-slate-200">
                  <th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Alumni</th>
                  <th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Batch</th>
                  <th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Current Role</th>
                  <th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading && alumniList.length === 0 ? (
                  <tr><td colSpan={4} className="px-6 py-12 text-center text-slate-400">Loading alumni records...</td></tr>
                ) : alumniList.length === 0 ? (
                  <tr><td colSpan={4} className="px-6 py-12 text-center text-slate-400">No alumni records found</td></tr>
                ) : (
                  alumniList.map((alumni) => (
                    <tr key={alumni.id} className="hover:bg-slate-50/30 transition-colors group">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-brand-50 flex items-center justify-center text-brand-600 font-bold text-sm border border-brand-100">
                            {alumni.name.charAt(0)}
                          </div>
                          <div>
                            <div className="font-bold text-slate-900">{alumni.name}</div>
                            <div className="text-xs text-slate-400">{alumni.email}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="px-2.5 py-1 bg-blue-50 text-blue-700 rounded-full text-[11px] font-bold">
                          {alumni.batch_year}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="font-bold text-slate-700 text-sm">{alumni.current_position}</div>
                        {alumni.achievements && (
                          <div className="text-[10px] text-slate-400 truncate max-w-[200px]">{alumni.achievements}</div>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-end gap-2">
                          <button 
                            onClick={() => handleOpenModal(alumni)}
                            className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                          >
                            <Pencil size={18} />
                          </button>
                          <button 
                            onClick={() => openDeleteModal(alumni)}
                            className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                          >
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
        </div>

        {/* Pagination */}
        <TablePagination
          currentPage={currentPage}
          totalEntries={totalEntries}
          entriesPerPage={itemsPerPage}
          onPageChange={setCurrentPage}
        />

        {/* Edit Alumni Modal */}
        <Modal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          title="Edit Alumni"
          maxWidth="max-w-xl"
        >
          <form onSubmit={handleSaveAlumni} className="space-y-5 p-1">

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-700 ml-1 uppercase tracking-wider">Full Name</label>
                <input
                  type="text"
                  required
                  maxLength={100}
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value.replace(/[^a-zA-Z\s.]/g, '')})}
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

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-700 ml-1 uppercase tracking-wider">Batch</label>
              <select
                value={formData.batch_year}
                onChange={(e) => setFormData({...formData, batch_year: e.target.value})}
                className="w-full bg-white border border-slate-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-brand-500 outline-none shadow-sm"
              >
                <option value="">Select Batch</option>
                {batches.map(b => (
                  <option key={b.id} value={b.name}>{b.name}</option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-700 ml-1 uppercase tracking-wider">Current Position</label>
              <input
                type="text"
                required
                maxLength={255}
                value={formData.current_position}
                onChange={(e) => setFormData({...formData, current_position: e.target.value})}
                className="w-full bg-white border border-slate-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-brand-500 outline-none shadow-sm"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-700 ml-1 uppercase tracking-wider">Notable Achievements</label>
              <textarea
                value={formData.achievements}
                onChange={(e) => setFormData({...formData, achievements: e.target.value})}
                className="w-full bg-white border border-slate-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-brand-500 outline-none shadow-sm h-24 resize-none"
                placeholder="Briefly mention key milestones..."
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-700 ml-1 uppercase tracking-wider">LinkedIn URL (Optional)</label>
              <input
                type="url"
                maxLength={500}
                value={formData.linkedin_url}
                onChange={(e) => setFormData({...formData, linkedin_url: e.target.value})}
                className="w-full bg-white border border-slate-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-brand-500 outline-none shadow-sm"
                placeholder="https://linkedin.com/in/..."
              />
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

        {/* Add Alumni Modal */}
        <Modal
          isOpen={showAddModal}
          onClose={() => setShowAddModal(false)}
          title="Add New Alumni"
          maxWidth="max-w-xl"
        >
          <form onSubmit={handleAddAlumni} className="space-y-5 p-1">
            <p className="text-xs text-slate-500 font-medium">Create a new alumni record</p>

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
                  placeholder="Dr. Rahul Sharma"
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
                  placeholder="rahul@example.com"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-700 ml-1 uppercase tracking-wider">Batch <span className="text-red-500">*</span></label>
              <select
                value={addForm.batch_year}
                onChange={(e) => setAddForm({...addForm, batch_year: e.target.value})}
                className="w-full bg-white border border-slate-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-brand-500 outline-none shadow-sm"
                required
              >
                <option value="">Select Batch</option>
                {batches.map(b => (
                  <option key={b.id} value={b.name}>{b.name}</option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-700 ml-1 uppercase tracking-wider">Current Position <span className="text-red-500">*</span></label>
              <input
                type="text"
                required
                maxLength={255}
                value={addForm.current_position}
                onChange={(e) => setAddForm({...addForm, current_position: e.target.value})}
                className="w-full bg-white border border-slate-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-brand-500 outline-none shadow-sm"
                placeholder="Senior Resident, Surgery"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-700 ml-1 uppercase tracking-wider">Notable Achievements</label>
              <textarea
                value={addForm.achievements}
                onChange={(e) => setAddForm({...addForm, achievements: e.target.value})}
                className="w-full bg-white border border-slate-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-brand-500 outline-none shadow-sm h-24 resize-none"
                placeholder="Briefly mention key milestones..."
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-700 ml-1 uppercase tracking-wider">LinkedIn URL (Optional)</label>
              <input
                type="url"
                maxLength={500}
                value={addForm.linkedin_url}
                onChange={(e) => setAddForm({...addForm, linkedin_url: e.target.value})}
                className="w-full bg-white border border-slate-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-brand-500 outline-none shadow-sm"
                placeholder="https://linkedin.com/in/..."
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
                {adding ? 'Adding...' : 'Add Alumni'}
              </button>
            </div>
          </form>
        </Modal>

        {/* Delete Confirmation Modal */}
        <Modal
          isOpen={showDeleteModal}
          onClose={() => { setShowDeleteModal(false); setDeletingAlumni(null); }}
          title="Delete Alumni"
        >
          <div className="space-y-5 p-1">
            <div className="flex items-start gap-4 bg-red-50 border border-red-200 rounded-xl p-4">
              <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center flex-shrink-0">
                <Trash2 size={20} className="text-red-600" />
              </div>
              <div>
                <h4 className="font-bold text-red-900 text-sm">Are you sure you want to delete this alumni record?</h4>
                <p className="text-xs text-red-700 mt-1">This action cannot be undone. All alumni records will be permanently removed.</p>
              </div>
            </div>

            {deletingAlumni && (
              <div className="bg-white border border-slate-200 rounded-xl p-4 text-sm">
                <p className="font-bold text-slate-900">{deletingAlumni.name}</p>
                <p className="text-slate-500">{deletingAlumni.email}</p>
                <p className="text-slate-500 mt-1">{deletingAlumni.batch_year} • {deletingAlumni.current_position}</p>
              </div>
            )}

            <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
              <button
                onClick={() => { setShowDeleteModal(false); setDeletingAlumni(null); }}
                className="px-6 py-2.5 text-sm font-bold text-slate-500 hover:text-slate-700 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                disabled={deleting}
                className="px-8 py-2.5 bg-red-600 text-white rounded-xl hover:bg-red-700 font-bold text-sm shadow-lg transition-all disabled:opacity-50"
              >
                {deleting ? 'Deleting...' : 'Delete Alumni'}
              </button>
            </div>
          </div>
        </Modal>

        {/* Bulk Upload Modal */}
        <Modal
          isOpen={showBulkModal}
          onClose={() => setShowBulkModal(false)}
          title="Bulk Upload Alumni"
        >
          <div className="space-y-5 p-1">
            <p className="text-xs text-slate-500 font-medium">Upload multiple alumni records from a CSV or Excel file</p>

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
                    Download alumni_template.csv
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
                  id="alumni-bulk-upload"
                />
                <label htmlFor="alumni-bulk-upload" className="cursor-pointer">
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
                              <span className="text-[10px] font-bold text-slate-400 uppercase">Batch</span>
                              <span className="text-xs text-slate-700">{err.data?.batch || '—'}</span>
                            </div>
                            <div className="flex items-center gap-1.5">
                              <span className="text-[10px] font-bold text-slate-400 uppercase">Position</span>
                              <span className="text-xs text-slate-700">{err.data?.current_role || '—'}</span>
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
                    Upload Alumni
                  </>
                )}
              </button>
            </div>
          </div>
        </Modal>
      </div>
      
      <ToastContainer />
    </>
  );
};

export default AlumniManagementPage;
