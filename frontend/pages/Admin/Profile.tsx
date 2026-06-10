import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useNotification } from '../../components/common/GlobalErrorHandler';
import { User, UserRole } from '../../types';
import { UserService } from '../../services/userService';
import { OrganizationService } from '../../services/organizationService';
import { User as UserIcon, Mail, Building, UserCheck, Loader2, Lock, Save, Upload, GraduationCap, Award, Camera, Edit3, Eye, EyeOff, BookOpen, ArrowLeft } from 'lucide-react';

interface ProfileData {
    id: number;
    name: string;
    email: string;
    role: string;
    department: string;
    mentor_name: string | null;
    co_guide_name: string | null;
    date_of_birth: string | null;
    mbbs_year_of_passing: string | null;
    mbbs_college: string | null;
    mbbs_university: string | null;
    medical_registration_no: string | null;
    permanent_address: string | null;
    mobile_no: string | null;
    date_of_joining_pg: string | null;
    profile_photo: string | null;
    batch: string | null;
    enrollment_number: string | null;
    organizationName?: string;
    organizationUniversity?: string;
    designation?: string;
}

const AdminProfile: React.FC = () => {
    const navigate = useNavigate();
    const { showSuccess, showError } = useNotification();
    const [user, setUser] = useState<User | null>(null);
    const [profileData, setProfileData] = useState<ProfileData | null>(null);
    const [loading, setLoading] = useState(true);
    const [updating, setUpdating] = useState(false);
    const [uploadingPhoto, setUploadingPhoto] = useState(false);

    // Organization State (Admin Only)
    const [orgData, setOrgData] = useState<any>(null);
    const [selectedLogo, setSelectedLogo] = useState<File | null>(null);
    const [logoPreview, setLogoPreview] = useState<string | null>(null);
    const [selectedLogbookLogo, setSelectedLogbookLogo] = useState<File | null>(null);
    const [logbookLogoPreview, setLogbookLogoPreview] = useState<string | null>(null);

    // Edit states
    const [activeTab, setActiveTab] = useState<'ORGANIZATION' | 'SECURITY'>('ORGANIZATION');
    const [isEditing, setIsEditing] = useState(false);
    const [form, setForm] = useState<Partial<ProfileData>>({});
    const [selectedPhoto, setSelectedPhoto] = useState<File | null>(null);
    const [photoPreview, setPhotoPreview] = useState<string | null>(null);

    // Password Reset State
    const [oldPassword, setOldPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showOldPassword, setShowOldPassword] = useState(false);
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [updatingPassword, setUpdatingPassword] = useState(false);

    useEffect(() => {
        // Get user from localStorage
        const userData = localStorage.getItem('user');
        if (userData) {
            const parsedUser = JSON.parse(userData);
            setUser(parsedUser);
            fetchProfile(parsedUser);
            if (parsedUser.role === UserRole.ADMIN) {
                fetchOrganization();
            }
        } else {
            navigate('/login');
        }
    }, []);

    const fetchProfile = async (currentUser: User) => {
        try {
            const data = await UserService.getProfile();
            setProfileData(data);
            setForm(data);
            if (data.profile_photo) {
                const apiBase = (import.meta.env.VITE_API_URL || 'http://localhost:5002/api').replace('/api', '');
                setPhotoPreview(`${apiBase}${data.profile_photo}`);
            }
        } catch (err: any) {
            console.error('Failed to load profile:', err);
            showError('Failed to load profile data');
        } finally {
            setLoading(false);
        }
    };

    const fetchOrganization = async () => {
        try {
            const data = await OrganizationService.getOrganization();
            setOrgData(data);
            if (data.logo_url) {
                const apiBase = (import.meta.env.VITE_API_URL || 'http://localhost:5002/api').replace('/api', '');
                setLogoPreview(`${apiBase}${data.logo_url}`);
            }
            if (data.logbook_logo_url) {
                const apiBase = (import.meta.env.VITE_API_URL || 'http://localhost:5002/api').replace('/api', '');
                setLogbookLogoPreview(`${apiBase}${data.logbook_logo_url}`);
            }
        } catch (err: any) {
            console.error('Failed to load organization:', err);
        }
    };

    const handleOrgUpdate = async (e: React.FormEvent) => {
        if (e && typeof e.preventDefault === 'function') e.preventDefault();
        if (!orgData) return;
        setUpdating(true);
        try {
            const formData = new FormData();
            formData.append('name', orgData.name);
            formData.append('university_name', orgData.university_name || '');
            formData.append('affiliation', orgData.affiliation || '');
            formData.append('contact_email', orgData.contact_email || '');
            formData.append('contact_phone', orgData.contact_phone || '');
            formData.append('address', orgData.address || '');
            if (selectedLogo) formData.append('logo', selectedLogo);
            if (selectedLogbookLogo) formData.append('logbook_logo', selectedLogbookLogo);

            await OrganizationService.updateOrganization(formData);
            await fetchOrganization();

            // Dispatch custom event for other components (like Sidebar) to refresh
            window.dispatchEvent(new CustomEvent('organizationUpdated'));

            setIsEditing(false);
            showSuccess('Organization Identity Updated');
        } catch (err: any) {
            showError(err.message || 'Failed to update identity');
        } finally {
            setUpdating(false);
        }
    };

    const handleUpdateProfile = async (e?: React.FormEvent) => {
        if (e && typeof e.preventDefault === 'function') {
            e.preventDefault();
        }

        setUpdating(true);
        try {
            let formData: FormData | any;

            if (selectedPhoto) {
                formData = new FormData();
                Object.entries(form).forEach(([key, value]) => {
                    if (value !== undefined && value !== null) {
                        formData.append(key, value.toString());
                    }
                });
                formData.append('profile_photo', selectedPhoto);
            } else {
                formData = form;
            }

            await UserService.updateProfile(formData);
            await fetchProfile(user!);
            setIsEditing(false);
            showSuccess('Profile updated successfully');
        } catch (err: any) {
            showError(err.message || 'Failed to update profile');
        } finally {
            setUpdating(false);
        }
    };

    const handlePhotoUpload = async (file: File) => {
        setSelectedPhoto(file);
        const reader = new FileReader();
        reader.onloadend = () => {
            setPhotoPreview(reader.result as string);
        };
        reader.readAsDataURL(file);
    };

    const handlePhotoSave = async () => {
        if (!selectedPhoto) return;
        setUploadingPhoto(true);
        try {
            const formData = new FormData();
            formData.append('profile_photo', selectedPhoto);
            await UserService.updateProfile(formData);
            await fetchProfile(user!);

            // Dispatch custom event for other components (like Sidebar) to refresh
            window.dispatchEvent(new CustomEvent('organizationUpdated'));

            setIsEditing(false);
            showSuccess('Profile photo updated');
        } catch (err: any) {
            showError(err.message || 'Failed to upload photo');
        } finally {
            setUploadingPhoto(false);
            setSelectedPhoto(null);
        }
    };

    const handlePasswordUpdate = async (e: React.FormEvent) => {
        e.preventDefault();
        
        if (newPassword !== confirmPassword) {
            showError('New passwords do not match');
            return;
        }

        if (newPassword.length < 6) {
            showError('Password must be at least 6 characters');
            return;
        }

        setUpdatingPassword(true);
        try {
            await UserService.updatePassword({ currentPassword: oldPassword, newPassword });
            setOldPassword('');
            setNewPassword('');
            setConfirmPassword('');
            showSuccess('Password updated successfully');
        } catch (err: any) {
            showError(err.message || 'Failed to update password');
        } finally {
            setUpdatingPassword(false);
        }
    };

    if (loading) return (
        <div className="flex flex-col items-center justify-center min-h-[400px]">
            <Loader2 className="w-8 h-8 text-brand-500 animate-spin mb-4" />
            <p className="text-gray-400 font-medium">Loading profile...</p>
        </div>
    );

    return (
        <div className="min-h-screen bg-gray-50/50">
            <div className="max-w-7xl mx-auto pb-20 p-4 md:p-6">
                {/* Navigation Tabs */}
                <div className="flex border-b border-surface-200 mb-10 gap-8">
                    <button 
                        onClick={() => { setActiveTab('ORGANIZATION'); setIsEditing(false); }} 
                        className={`pb-4 px-2 text-sm font-bold transition-all relative ${activeTab === 'ORGANIZATION' ? 'text-brand-600' : 'text-gray-400'}`}
                    >
                        Organization Identity
                        {activeTab === 'ORGANIZATION' && <div className="absolute bottom-[-1px] left-0 right-0 h-0.5 bg-brand-600 rounded-full" />}
                    </button>
                    <button 
                        onClick={() => { setActiveTab('SECURITY'); setIsEditing(false); }} 
                        className={`pb-4 px-2 text-sm font-bold transition-all relative ${activeTab === 'SECURITY' ? 'text-brand-600' : 'text-gray-400'}`}
                    >
                        Security
                        {activeTab === 'SECURITY' && <div className="absolute bottom-[-1px] left-0 right-0 h-0.5 bg-brand-600 rounded-full" />}
                    </button>
                </div>

                {/* Tab Content */}
                <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                    {activeTab === 'ORGANIZATION' && orgData && (
                        <div className="bg-white rounded-3xl border border-surface-200 p-8 shadow-sm relative">
                            {!isEditing && (
                                <div className="absolute top-6 right-6">
                                    <button
                                        type="button"
                                        onClick={() => setIsEditing(true)}
                                        className="px-4 py-2 bg-white border border-surface-200 text-slate-700 hover:bg-surface-50 rounded-xl text-sm font-bold shadow-sm transition-all flex items-center gap-2 hover:scale-105 active:scale-95"
                                    >
                                        <Edit3 size={16} /> Edit Organization
                                    </button>
                                </div>
                            )}
                            <form onSubmit={handleOrgUpdate} className={`space-y-10 ${!isEditing ? 'mt-8' : ''}`}>
                                <div className="flex flex-col md:flex-row gap-10">
                                    <div className="flex flex-col gap-3 shrink-0">
                                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest text-center block">College Logo</label>
                                        <div className="w-32 h-32 rounded-2xl bg-surface-50 border-2 border-dashed border-surface-300 hover:border-brand-500 transition-colors duration-300 flex items-center justify-center overflow-hidden relative group shadow-sm">
                                            {logoPreview ? <img src={logoPreview} className="w-full h-full object-contain p-2" /> : <Building className="text-surface-300 w-8 h-8" />}
                                            {isEditing && (
                                                <label className="absolute inset-0 bg-black/50 backdrop-blur-[2px] flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 cursor-pointer transition-all duration-300">
                                                    <Upload className="text-white w-6 h-6 mb-1" />
                                                    <span className="text-[10px] text-white font-bold uppercase tracking-wider">Upload</span>
                                                    <input type="file" className="hidden" accept="image/*" onChange={(e) => {
                                                        const f = e.target.files?.[0];
                                                        if (f) { setSelectedLogo(f); setLogoPreview(URL.createObjectURL(f)); }
                                                    }} />
                                                </label>
                                            )}
                                        </div>
                                    </div>
                                    <div className="flex flex-col gap-3 shrink-0">
                                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest text-center block">Logbook Logo</label>
                                        <div className="w-32 h-32 rounded-2xl bg-surface-50 border-2 border-dashed border-surface-300 hover:border-brand-500 transition-colors duration-300 flex items-center justify-center overflow-hidden relative group shadow-sm">
                                            {logbookLogoPreview ? <img src={logbookLogoPreview} className="w-full h-full object-contain p-2" /> : <BookOpen className="text-surface-300 w-8 h-8" />}
                                            {isEditing && (
                                                <label className="absolute inset-0 bg-black/50 backdrop-blur-[2px] flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 cursor-pointer transition-all duration-300">
                                                    <Upload className="text-white w-4 h-4 mb-1" />
                                                    <span className="text-[8px] text-white font-bold uppercase tracking-wider">Upload</span>
                                                    <input type="file" className="hidden" accept="image/*" onChange={(e) => {
                                                        const f = e.target.files?.[0];
                                                        if (f) { setSelectedLogbookLogo(f); setLogbookLogoPreview(URL.createObjectURL(f)); }
                                                    }} />
                                                </label>
                                            )}
                                        </div>
                                    </div>
                                    <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-8 md:pl-4">
                                        <div className="md:col-span-2">
                                            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-2">College Full Name</label>
                                            {isEditing ? (
                                                <input type="text" value={orgData.name} onChange={(e) => setOrgData({ ...orgData, name: e.target.value })} className="w-full px-4 py-2.5 rounded-xl border border-brand-200 outline-none focus:ring-2 focus:ring-brand-500/20 font-bold transition-all shadow-sm" />
                                            ) : (
                                                <p className="text-lg font-black text-slate-900 bg-surface-50 px-4 py-3 rounded-xl border border-surface-100">{orgData.name}</p>
                                            )}
                                        </div>
                                        <div>
                                            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-2">University Affiliation</label>
                                            {isEditing ? (
                                                <input type="text" value={orgData.university_name || ''} placeholder="e.g. Health University" onChange={(e) => setOrgData({ ...orgData, university_name: e.target.value })} className="w-full px-4 py-2.5 rounded-xl border border-brand-200 outline-none focus:ring-2 focus:ring-brand-500/20 font-bold transition-all shadow-sm" />
                                            ) : (
                                                <p className="text-sm font-bold text-slate-700 bg-surface-50 px-4 py-3 rounded-xl border border-surface-100">{orgData.university_name || 'Not specified'}</p>
                                            )}
                                        </div>
                                        <div>
                                            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-2">Affiliation Type</label>
                                            {isEditing ? (
                                                <input type="text" value={orgData.affiliation || ''} onChange={(e) => setOrgData({ ...orgData, affiliation: e.target.value })} className="w-full px-4 py-2.5 rounded-xl border border-brand-200 outline-none font-bold shadow-sm" />
                                            ) : (
                                                <p className="text-sm font-bold text-slate-700 bg-surface-50 px-4 py-3 rounded-xl border border-surface-100">{orgData.affiliation || '—'}</p>
                                            )}
                                        </div>
                                        <div>
                                            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-2">Contact Email</label>
                                            {isEditing ? (
                                                <input type="email" value={orgData.contact_email || ''} onChange={(e) => setOrgData({ ...orgData, contact_email: e.target.value })} className="w-full px-4 py-2.5 rounded-xl border border-brand-200 outline-none font-bold shadow-sm" />
                                            ) : (
                                                <p className="text-sm font-bold text-slate-700 bg-surface-50 px-4 py-3 rounded-xl border border-surface-100 flex items-center gap-2 shadow-sm"><Mail size={14} className="text-slate-400" /> {orgData.contact_email || '—'}</p>
                                            )}
                                        </div>
                                        <div>
                                            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-2">Contact Phone</label>
                                            {isEditing ? (
                                                <input type="text" value={orgData.contact_phone || ''} onChange={(e) => setOrgData({ ...orgData, contact_phone: e.target.value })} className="w-full px-4 py-2.5 rounded-xl border border-brand-200 outline-none font-bold shadow-sm" />
                                            ) : (
                                                <p className="text-sm font-bold text-slate-700 bg-surface-50 px-4 py-3 rounded-xl border border-surface-100 shadow-sm">{orgData.contact_phone || '—'}</p>
                                            )}
                                        </div>
                                    </div>
                                </div>
                                <div className="md:col-span-2">
                                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-2">Physical Address</label>
                                    {isEditing ? (
                                        <textarea value={orgData.address || ''} onChange={(e) => setOrgData({ ...orgData, address: e.target.value })} rows={3} className="w-full px-4 py-3 rounded-xl border border-brand-200 outline-none focus:ring-2 focus:ring-brand-500/20 font-bold transition-all shadow-sm" />
                                    ) : (
                                        <p className="text-sm font-bold text-slate-700 bg-surface-50 px-4 py-4 rounded-xl border border-surface-100 min-h-[100px] shadow-sm">{orgData.address || '—'}</p>
                                    )}
                                </div>
                                {isEditing && (
                                    <div className="flex justify-end pt-8 border-t border-surface-50">
                                        <button type="submit" className="px-8 py-3 bg-brand-600 text-white rounded-xl font-bold text-sm hover:shadow-lg hover:shadow-brand-500/20 transition-all flex items-center gap-2 active:scale-95">
                                            <Save size={18} /> Save Organization Identity
                                        </button>
                                    </div>
                                )}
                            </form>
                        </div>
                    )}

                    {activeTab === 'SECURITY' && (
                        <div className="bg-white rounded-3xl border border-surface-200 p-8 shadow-sm max-w-xl">
                            <h3 className="text-sm font-bold text-slate-900 mb-6 flex items-center gap-2"><Lock size={18} className="text-brand-500" /> Credentials & Privacy</h3>
                            <form onSubmit={handlePasswordUpdate} className="space-y-6">
                                <div>
                                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1.5">Current Password</label>
                                    <div className="relative">
                                        <input
                                            type={showOldPassword ? "text" : "password"}
                                            value={oldPassword}
                                            onChange={(e) => setOldPassword(e.target.value)}
                                            className="w-full px-4 py-2.5 rounded-xl border border-surface-200 outline-none focus:border-brand-500 transition-all font-bold pr-10 shadow-sm"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowOldPassword(!showOldPassword)}
                                            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                                        >
                                            {showOldPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                                        </button>
                                    </div>
                                </div>
                                <div className="grid grid-cols-2 gap-6">
                                    <div>
                                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1.5">New Password</label>
                                        <div className="relative">
                                            <input
                                                type={showNewPassword ? "text" : "password"}
                                                value={newPassword}
                                                onChange={(e) => setNewPassword(e.target.value)}
                                                className="w-full px-4 py-2.5 rounded-xl border border-surface-200 outline-none font-bold pr-10 shadow-sm"
                                            />
                                            <button
                                                type="button"
                                                onClick={() => setShowNewPassword(!showNewPassword)}
                                                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                                            >
                                                {showNewPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                                            </button>
                                        </div>
                                    </div>
                                    <div>
                                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1.5">Confirm</label>
                                        <div className="relative">
                                            <input
                                                type={showConfirmPassword ? "text" : "password"}
                                                value={confirmPassword}
                                                onChange={(e) => setConfirmPassword(e.target.value)}
                                                className="w-full px-4 py-2.5 rounded-xl border border-surface-200 outline-none font-bold pr-10 shadow-sm"
                                            />
                                            <button
                                                type="button"
                                                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                                            >
                                                {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                                            </button>
                                        </div>
                                    </div>
                                </div>
                                <button type="submit" disabled={updatingPassword} className="w-full py-3 bg-slate-900 text-white rounded-xl font-bold text-xs hover:bg-black transition-all shadow-lg active:scale-95">
                                    {updatingPassword ? 'Updating...' : 'Update Password Securely'}
                                </button>
                            </form>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default AdminProfile;
