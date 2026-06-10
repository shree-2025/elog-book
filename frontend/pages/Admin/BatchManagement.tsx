import React, { useEffect, useState } from 'react';
import { 
  Calendar, Search, Plus, Pencil, Trash2, X, ChevronLeft, ChevronRight, Save
} from 'lucide-react';
import { BatchService, Batch } from '../../services/batchService';
import { Modal } from '../../components/common/Modal';
import { toastService } from '../../services/toastService';
import ToastContainer from '../../components/common/Toast';
import { TablePagination } from '../../components/common/TablePagination';

const BatchManagementPage: React.FC = () => {
  const [batches, setBatches] = useState<Batch[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  const [totalEntries, setTotalEntries] = useState(0);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [batchToDelete, setBatchToDelete] = useState<Batch | null>(null);
  const [editingBatch, setEditingBatch] = useState<Batch | null>(null);
  const [batchName, setBatchName] = useState('');
  const [saving, setSaving] = useState(false);
  
  useEffect(() => {
    fetchBatches();
  }, [currentPage, searchQuery]);

  // Reset page to 1 when search changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery]);

  const fetchBatches = async () => {
    setLoading(true);
    try {
      const res = await BatchService.getBatches({
        search: searchQuery,
        page: currentPage,
        limit: itemsPerPage
      });
      const dataList = Array.isArray(res) ? res : (res?.data || []);
      const total = Array.isArray(res) ? res.length : (res?.total || 0);
      setBatches(dataList);
      setTotalEntries(total);
    } catch (e: any) {
      toastService.error('Error', e.message);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (batch?: Batch) => {
    if (batch) {
      setEditingBatch(batch);
      setBatchName(batch.name);
    } else {
      setEditingBatch(null);
      setBatchName('');
    }
    setIsModalOpen(true);
  };

  const handleSaveBatch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!batchName.trim()) return;

    setSaving(true);
    try {
      if (editingBatch) {
        await BatchService.updateBatch(editingBatch.id, { name: batchName.trim() });
        toastService.success('Updated', 'Batch updated successfully');
      } else {
        await BatchService.createBatch(batchName.trim());
        toastService.success('Created', 'New batch created successfully');
      }
      setIsModalOpen(false);
      fetchBatches();
    } catch (e: any) {
      toastService.error('Error', e.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteBatch = (batch: Batch) => {
    setBatchToDelete(batch);
    setIsDeleteModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!batchToDelete) return;
    setSaving(true);
    try {
      await BatchService.deleteBatch(batchToDelete.id);
      toastService.success('Deleted', 'Batch deleted successfully');
      setIsDeleteModalOpen(false);
      setBatchToDelete(null);
      fetchBatches();
    } catch (e: any) {
      toastService.error('Error', e.message);
    } finally {
      setSaving(false);
    }
  };

  const filteredBatches = batches;

  return (
    <>
      <div className="space-y-5 animate-fade-in">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-brand-50 rounded-lg text-brand-600">
              <Calendar size={24} />
            </div>
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">Batch Management</h1>
          </div>
          
          <div className="flex items-center gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <input
                type="text"
                placeholder="Search batches..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-brand-500 outline-none w-64 shadow-sm"
              />
            </div>
            <button
              onClick={() => handleOpenModal()}
              className="bg-brand-600 text-white px-4 py-2 rounded-xl hover:bg-brand-700 transition-all font-bold text-sm flex items-center gap-2 shadow-lg shadow-brand-100"
            >
              <Plus size={18} />
              New Batch
            </button>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50/50 border-b border-slate-200">
                <th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Batch Name</th>
                <th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest text-center">Status</th>
                <th className="px-6 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr><td colSpan={3} className="px-6 py-12 text-center text-slate-400">Loading batches...</td></tr>
              ) : filteredBatches.length === 0 ? (
                <tr><td colSpan={3} className="px-6 py-12 text-center text-slate-400">No batches found</td></tr>
              ) : (
                filteredBatches.map((batch) => (
                  <tr key={batch.id} className="hover:bg-slate-50/50 transition-colors group">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-blue-50 text-blue-600 rounded-lg group-hover:bg-blue-100 transition-colors">
                          <Calendar size={16} />
                        </div>
                        <span className="font-bold text-slate-700">{batch.name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-emerald-50 text-emerald-700 rounded-full text-[10px] font-bold uppercase">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                        {batch.status}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <button 
                          onClick={() => handleOpenModal(batch)}
                          className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                        >
                          <Pencil size={18} />
                        </button>
                         <button 
                          onClick={() => handleDeleteBatch(batch)}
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
          title={editingBatch ? "Edit Batch" : "Add New Batch"}
        >
          <form onSubmit={handleSaveBatch} className="space-y-6">
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700 ml-1">Batch Name</label>
              <input
                type="text"
                required
                value={batchName}
                onChange={(e) => setBatchName(e.target.value)}
                className="w-full bg-white border border-slate-200 rounded-xl p-3 text-sm focus:ring-2 focus:ring-brand-500 outline-none shadow-sm"
                placeholder="e.g. 2026"
              />
              <p className="text-[10px] text-slate-400 italic ml-1">Enter the academic year range in YYYY format.</p>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="flex-1 px-6 py-3 border border-slate-200 text-slate-500 rounded-xl hover:bg-slate-50 font-bold text-sm transition-all"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="flex-1 px-6 py-3 bg-brand-600 text-white rounded-xl hover:bg-brand-700 font-bold text-sm shadow-lg shadow-brand-100 transition-all flex items-center justify-center gap-2"
              >
                <Save size={18} />
                {saving ? 'Saving...' : 'Save Batch'}
              </button>
            </div>
          </form>
        </Modal>
      </div>
      
      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        title="Confirm Deletion"
        maxWidth="max-w-md"
      >
        <div className="space-y-4">
          <div className="flex items-center gap-3 p-4 bg-red-50 text-red-700 rounded-2xl border border-red-100">
            <Trash2 size={24} />
            <div>
              <h3 className="font-bold text-sm">Delete Batch?</h3>
              <p className="text-[11px] opacity-80">This action cannot be undone. All students associated with this batch might be affected.</p>
            </div>
          </div>
          
          <p className="text-sm text-slate-600 font-medium px-1">
            Are you sure you want to delete the batch <span className="font-black text-slate-900">"{batchToDelete?.name}"</span>?
          </p>

          <div className="flex items-center justify-end gap-3 pt-4">
            <button
              onClick={() => setIsDeleteModalOpen(false)}
              className="px-6 py-2.5 text-slate-400 font-bold text-[11px] uppercase tracking-widest hover:text-slate-600 transition-all"
            >
              Cancel
            </button>
            <button
              onClick={handleConfirmDelete}
              disabled={saving}
              className="px-8 py-2.5 bg-red-600 text-white font-bold rounded-xl text-[11px] uppercase tracking-widest hover:bg-red-700 transition-all shadow-lg shadow-red-100 flex items-center gap-2"
            >
              {saving ? (
                <>
                  <div className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Deleting...
                </>
              ) : 'Confirm Delete'}
            </button>
          </div>
        </div>
      </Modal>

      <ToastContainer />
    </>
  );
};

export default BatchManagementPage;
