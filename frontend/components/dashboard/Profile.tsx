import React, { useEffect, useState } from 'react';
import { useNotification } from '../common/GlobalErrorHandler';
import { User, UserRole } from '../../types';
import { UserService } from '../../services/userService';
import { User as UserIcon, Mail, Building, UserCheck, Loader2, Lock, Save, Upload, GraduationCap, Award, Camera, Edit3, Eye, EyeOff, BookOpen } from 'lucide-react';
import { OrganizationService } from '../../services/organizationService';

interface ProfileProps {
    user: User;
    onUpdateUser?: (user: User) => void;
}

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

const Profile: React.FC<ProfileProps> = ({ user, onUpdateUser }) => {
    const [profileData, setProfileData] = useState<ProfileData | null>(null);
    const [loading, setLoading] = useState(true);
    const [updating, setUpdating] = useState(false);
    const [uploadingPhoto, setUploadingPhoto] = useState(false);

    // Edit states
    const [isEditing, setIsEditing] = useState(false);
    const [form, setForm] = useState<Partial<ProfileData>>({});
    const [selectedPhoto, setSelectedPhoto] = useState<File | null>(null);
    const [photoPreview, setPhotoPreview] = useState<string | null>(null);

    // Password Reset State
    const [oldPassword, setOldPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [passwordUpdating, setPasswordUpdating] = useState(false);
    const [passwordError, setPasswordError] = useState('');
    const [passwordSuccess, setPasswordSuccess] = useState('');
    const [showOldPassword, setShowOldPassword] = useState(false);
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    // Organization State (Admin Only)
    const [orgData, setOrgData] = useState<any>(null);
    const [selectedLogo, setSelectedLogo] = useState<File | null>(null);
    const [logoPreview, setLogoPreview] = useState<string | null>(null);
    const [selectedLogbookLogo, setSelectedLogbookLogo] = useState<File | null>(null);
    const [logbookLogoPreview, setLogbookLogoPreview] = useState<string | null>(null);

    // Default tab based on role
    const { showSuccess, showError } = useNotification();
    const [activeTab, setActiveTab] = useState<'PERSONAL' | 'BIODATA' | 'SECURITY' | 'ORGANIZATION'>(
        user.role === UserRole.STUDENT ? 'BIODATA' : (user.role === UserRole.ADMIN ? 'ORGANIZATION' : 'PERSONAL')
    );

    useEffect(() => {
        fetchProfile();
        if (user.role === UserRole.ADMIN) {
            fetchOrganization();
        }
    }, [user.role]);

    const fetchProfile = async () => {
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

    const handleUpdateProfile = async (e?: React.FormEvent) => {
        if (e && typeof e.preventDefault === 'function') {
            e.preventDefault();
        }
        setUpdating(true);
        try {
            const formData = new FormData();

            // Bio fields (for students)
            if (user.role === UserRole.STUDENT) {
                const bioFields = [
                    'date_of_birth', 'mbbs_year_of_passing', 'mbbs_college',
                    'mbbs_university', 'medical_registration_no', 'permanent_address',
                    'mobile_no', 'date_of_joining_pg'
                ];
                bioFields.forEach(field => {
                    const value = (form as any)[field];
                    if (value !== undefined && value !== null) {
                        if (field.includes('date') && typeof value === 'string' && value.includes('T')) {
                            formData.append(field, value.split('T')[0]);
                        } else {
                            formData.append(field, String(value));
                        }
                    }
                });
                if (selectedPhoto) {
                    formData.append('profile_photo', selectedPhoto);
                }
            }

            await UserService.updateProfile(formData);
            await fetchProfile();
            setIsEditing(false);
            showSuccess('Profile updated successfully');
        } catch (err: any) {
            showError(err.message || 'Failed to update profile');
        } finally {
            setUpdating(false);
        }
    };

    const handleUploadPhoto = async (file: File) => {
        setUploadingPhoto(true);
        try {
            const formData = new FormData();
            formData.append('profile_photo', file);
            await UserService.updateProfile(formData);
            await fetchProfile();

            // Dispatch custom event for other components (like Sidebar) to refresh
            window.dispatchEvent(new CustomEvent('organizationUpdated'));

            setIsEditing(false);
            showSuccess('Profile photo updated');
        } catch (err: any) {
            showError(err.message || 'Failed to upload photo');
        } finally {
            setUploadingPhoto(false);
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

    const handleUpdatePassword = async (e: React.FormEvent) => {
        e.preventDefault();
        if (newPassword !== confirmPassword) {
            setPasswordError('Passwords do not match');
            return;
        }
        setPasswordUpdating(true);
        try {
            await UserService.updatePassword({ oldPassword, newPassword, confirmPassword });
            setPasswordSuccess('Password updated successfully');
            setOldPassword(''); setNewPassword(''); setConfirmPassword('');
        } catch (err: any) {
            setPasswordError(err.message || 'Failed to update password');
        } finally {
            setPasswordUpdating(false);
        }
    };

    if (loading) return (
        <div className="flex flex-col items-center justify-center min-h-[400px]">
            <Loader2 className="w-8 h-8 text-brand-500 animate-spin mb-4" />
            <p className="text-gray-400 font-medium">Loading profile...</p>
        </div>
    );

    const renderStudentFullProfile = () => (
        <div className="space-y-8 animate-in fade-in duration-500">
            <div className="bg-white rounded-3xl border border-surface-200 p-8 shadow-sm">
                <h3 className="text-sm font-semibold text-gray-900 flex items-center gap-2 mb-8 pb-4 border-b border-surface-50 uppercase tracking-wider">
                    <UserIcon size={18} className="text-brand-500" />
                    Account Information
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div>
                        <label className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest block mb-2">Display Name</label>
                        <p className="font-medium text-gray-800 bg-surface-50 px-3 py-2 rounded-xl border border-surface-200">{profileData?.name}</p>
                    </div>
                    <div>
                        <label className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest block mb-1">Primary Email</label>
                        <p className="font-medium text-gray-800 bg-surface-50 px-4 py-2.5 rounded-xl border border-surface-200 flex items-center gap-2 shadow-sm italic"><Mail size={14} className="text-surface-400" /> {profileData?.email}</p>
                    </div>
                    <div className="md:col-span-2 mt-2">
                        <label className="text-[10px] font-semibold text-gray-500 uppercase tracking-widest block mb-1">Department</label>
                        <p className="text-sm font-bold text-gray-800 ml-1">{profileData?.department}</p>
                    </div>
                </div>
            </div>
        </div>
    );

    const renderAdminFacultyProfile = () => (
        <div className="space-y-8 animate-in fade-in duration-500">
            <div className="bg-white rounded-3xl border border-surface-200 p-8 shadow-sm">
                <h3 className="text-sm font-semibold text-gray-900 flex items-center gap-2 mb-6">
                    <UserIcon size={18} className="text-brand-500" />
                    Account Details
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div>
                        <label className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest block mb-2">Full Name</label>
                        <p className="text-lg font-semibold text-gray-900 bg-surface-50 px-4 py-2 rounded-xl border border-surface-200">{profileData?.name}</p>
                    </div>
                    <div>
                        <label className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest block mb-2">Email Identity</label>
                        <p className="text-lg font-semibold text-gray-500 bg-surface-50 px-4 py-2 rounded-xl border border-surface-200">{profileData?.email}</p>
                    </div>
                </div>
            </div>

            {user.role === UserRole.FACULTY && (
                <div className="bg-white rounded-3xl border border-surface-200 p-8 shadow-sm">
                    <h3 className="text-sm font-semibold text-gray-900 mb-6 flex items-center gap-2">
                        <Award size={18} className="text-brand-500" />
                        Departmental Information
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div>
                            <label className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest block mb-2">Department</label>
                            <p className="text-lg font-semibold text-gray-900">{profileData?.department || 'Administration'}</p>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );

    return (
        <div className="max-w-6xl mx-auto pb-20 animate-in fade-in duration-500">
            {/* Profile Header */}
            {user.role !== UserRole.ADMIN && (
                <div className="flex flex-col md:flex-row items-center md:items-end gap-6 mb-12 relative border-b border-surface-100 pb-10">
                <div className="relative group">
                    <div className="w-28 h-28 rounded-3xl bg-surface-100 border border-surface-200 overflow-hidden shadow-sm flex items-center justify-center">
                        {photoPreview ? <img src={photoPreview} className="w-full h-full object-cover" /> : (
                            <div className="w-full h-full bg-brand-50 flex items-center justify-center text-[3.5rem] font-bold text-brand-600 shadow-inner">
                                {profileData?.name ? profileData.name.charAt(0).toUpperCase() : <UserIcon className="w-10 h-10 text-brand-400" />}
                            </div>
                        )}
                        {user.role === UserRole.STUDENT && isEditing && (
                            <label className="absolute inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center opacity-0 group-hover:opacity-100 cursor-pointer transition-opacity">
                                <Camera className="text-white w-6 h-6" />
                                <input type="file" className="hidden" accept="image/*" onChange={(e) => {
                                    const f = e.target.files?.[0];
                                    if (f) { setSelectedPhoto(f); setPhotoPreview(URL.createObjectURL(f)); }
                                }} />
                            </label>
                        )}
                    </div>
                </div>
                <div className="text-center md:text-left flex-1">
                    <h2 className="text-2xl font-semibold text-gray-900 mb-1">{profileData?.name}</h2>
                    <p className="text-sm font-medium text-gray-400 flex items-center justify-center md:justify-start gap-2">
                        <span className="px-2 py-0.5 bg-brand-50 text-brand-600 rounded-md text-[10px] uppercase font-semibold tracking-wider">
                            {user.role === 'HOD' && profileData?.designation ? `HOD & ${profileData.designation}` : (user.role === 'FACULTY' && profileData?.designation ? profileData.designation : user.role)}
                        </span>
                        {profileData?.department ? `• ${profileData.department}` : ''}
                    </p>
                </div>


            </div>
            )}

            {/* Navigation Tabs */}
            <div className="flex border-b border-surface-200 mb-10 gap-8">
                {user.role === UserRole.STUDENT ? (
                    <>
                        <button onClick={() => { setActiveTab('BIODATA'); setIsEditing(false); }} className={`pb-4 px-2 text-sm font-semibold transition-all relative ${activeTab === 'BIODATA' ? 'text-brand-600' : 'text-gray-400'}`}>
                            Bio-data (Profile)
                            {activeTab === 'BIODATA' && <div className="absolute bottom-[-1px] left-0 right-0 h-0.5 bg-brand-600 rounded-full" />}
                        </button>
                        <button onClick={() => { setActiveTab('SECURITY'); setIsEditing(false); }} className={`pb-4 px-2 text-sm font-semibold transition-all relative ${activeTab === 'SECURITY' ? 'text-brand-600' : 'text-gray-400'}`}>
                            Security
                            {activeTab === 'SECURITY' && <div className="absolute bottom-[-1px] left-0 right-0 h-0.5 bg-brand-600 rounded-full" />}
                        </button>
                    </>
                ) : (
                    <>
                        {user.role === UserRole.ADMIN && (
                            <button onClick={() => { setActiveTab('ORGANIZATION'); setIsEditing(false); }} className={`pb-4 px-2 text-sm font-semibold transition-all relative ${activeTab === 'ORGANIZATION' ? 'text-brand-600' : 'text-gray-400'}`}>
                                Organization Identity
                                {activeTab === 'ORGANIZATION' && <div className="absolute bottom-[-1px] left-0 right-0 h-0.5 bg-brand-600 rounded-full" />}
                            </button>
                        )}
                        {user.role === UserRole.FACULTY && (
                            <button onClick={() => { setActiveTab('PERSONAL'); setIsEditing(false); }} className={`pb-4 px-2 text-sm font-semibold transition-all relative ${activeTab === 'PERSONAL' ? 'text-brand-600' : 'text-gray-400'}`}>
                                Account Details
                                {activeTab === 'PERSONAL' && <div className="absolute bottom-[-1px] left-0 right-0 h-0.5 bg-brand-600 rounded-full" />}
                            </button>
                        )}
                        <button onClick={() => { setActiveTab('SECURITY'); setIsEditing(false); }} className={`pb-4 px-2 text-sm font-semibold transition-all relative ${activeTab === 'SECURITY' ? 'text-brand-600' : 'text-gray-400'}`}>
                            Security
                            {activeTab === 'SECURITY' && <div className="absolute bottom-[-1px] left-0 right-0 h-0.5 bg-brand-600 rounded-full" />}
                        </button>
                    </>
                )}
            </div>

            {/* Tab Content */}
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                {activeTab === 'BIODATA' && user.role === UserRole.STUDENT && renderStudentFullProfile()}
                {activeTab === 'PERSONAL' && user.role !== UserRole.STUDENT && renderAdminFacultyProfile()}

                {activeTab === 'SECURITY' && (
                    <div className="bg-white rounded-3xl border border-surface-200 p-8 shadow-sm max-w-xl">
                        <h3 className="text-sm font-semibold text-gray-900 mb-6 flex items-center gap-2"><Lock size={18} className="text-brand-500" /> Credentials & Privacy</h3>
                        <form onSubmit={handleUpdatePassword} className="space-y-6">
                            {passwordError && <div className="p-3 bg-red-50 text-red-600 rounded-xl text-xs font-semibold border border-red-100">{passwordError}</div>}
                            {passwordSuccess && <div className="p-3 bg-green-50 text-green-600 rounded-xl text-xs font-semibold border border-green-100">{passwordSuccess}</div>}
                            <div>
                                <label className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest block mb-1.5">Current Password</label>
                                <div className="relative">
                                    <input
                                        type={showOldPassword ? "text" : "password"}
                                        value={oldPassword}
                                        onChange={(e) => setOldPassword(e.target.value)}
                                        className="w-full px-4 py-2 rounded-xl border border-surface-200 outline-none focus:border-brand-500 transition-all font-medium pr-10"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowOldPassword(!showOldPassword)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                                    >
                                        {showOldPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                                    </button>
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-6">
                                <div>
                                    <label className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest block mb-1.5">New Password</label>
                                    <div className="relative">
                                        <input
                                            type={showNewPassword ? "text" : "password"}
                                            value={newPassword}
                                            onChange={(e) => setNewPassword(e.target.value)}
                                            className="w-full px-4 py-2 rounded-xl border border-surface-200 outline-none font-medium pr-10"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowNewPassword(!showNewPassword)}
                                            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                                        >
                                            {showNewPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                                        </button>
                                    </div>
                                </div>
                                <div>
                                    <label className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest block mb-1.5">Confirm</label>
                                    <div className="relative">
                                        <input
                                            type={showConfirmPassword ? "text" : "password"}
                                            value={confirmPassword}
                                            onChange={(e) => setConfirmPassword(e.target.value)}
                                            className="w-full px-4 py-2 rounded-xl border border-surface-200 outline-none font-medium pr-10"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                                        >
                                            {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                                        </button>
                                    </div>
                                </div>
                            </div>
                            <button type="submit" disabled={passwordUpdating} className="w-full py-3 bg-gray-900 text-white rounded-xl font-semibold text-xs hover:bg-black transition-all shadow-lg active:scale-95">
                                {passwordUpdating ? 'Updating...' : 'Update Password Securely'}
                            </button>
                        </form>
                    </div>
                )}

                {activeTab === 'ORGANIZATION' && user.role === UserRole.ADMIN && orgData && (
                    <div className="bg-white rounded-3xl border border-surface-200 p-8 shadow-sm relative">
                        {!isEditing && (
                            <div className="absolute top-6 right-6">
                                <button
                                    type="button"
                                    onClick={() => setIsEditing(true)}
                                    className="px-4 py-2 bg-white border border-surface-200 text-gray-700 hover:bg-surface-50 rounded-xl text-sm font-semibold shadow-sm transition-all flex items-center gap-2 hover:scale-105 active:scale-95"
                                >
                                    <Edit3 size={16} /> Edit Organization
                                </button>
                            </div>
                        )}
                        <form onSubmit={handleOrgUpdate} className={`space-y-10 ${!isEditing ? 'mt-8' : ''}`}>
                            <div className="flex flex-col md:flex-row gap-10">
                                <div className="flex flex-col gap-3 shrink-0">
                                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest text-center block">College Logo</label>
                                    <div className="w-32 h-32 rounded-2xl bg-surface-50 border-2 border-dashed border-surface-300 hover:border-brand-500 transition-colors duration-300 flex items-center justify-center overflow-hidden relative group shadow-sm">
                                        {logoPreview ? <img src={logoPreview} className="w-full h-full object-contain p-2" /> : <Building className="text-surface-300 w-8 h-8" />}
                                        {isEditing && (
                                            <label className="absolute inset-0 bg-black/50 backdrop-blur-[2px] flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 cursor-pointer transition-all duration-300">
                                                <Upload className="text-white w-6 h-6 mb-1" />
                                                <span className="text-[10px] text-white font-medium uppercase tracking-wider">Upload</span>
                                                <input type="file" className="hidden" accept="image/*" onChange={(e) => {
                                                    const f = e.target.files?.[0];
                                                    if (f) { setSelectedLogo(f); setLogoPreview(URL.createObjectURL(f)); }
                                                }} />
                                            </label>
                                        )}
                                    </div>
                                </div>
                                <div className="flex flex-col gap-3 shrink-0">
                                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest text-center block" title="Displayed only on PDF/Preview pages">Logbook Logo</label>
                                    <div className="w-32 h-32 rounded-2xl bg-surface-50 border-2 border-dashed border-surface-300 hover:border-brand-500 transition-colors duration-300 flex items-center justify-center overflow-hidden relative group shadow-sm">
                                        {logbookLogoPreview ? <img src={logbookLogoPreview} className="w-full h-full object-contain p-2" /> : <BookOpen className="text-surface-300 w-8 h-8" />}
                                        {isEditing && (
                                            <label className="absolute inset-0 bg-black/50 backdrop-blur-[2px] flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 cursor-pointer transition-all duration-300">
                                                <Upload className="text-white w-6 h-6 mb-1" />
                                                <span className="text-[10px] text-white font-medium uppercase tracking-wider">Upload</span>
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
                                        <label className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest block mb-2">College Full Name</label>
                                        {isEditing ? (
                                            <input type="text" value={orgData.name} onChange={(e) => setOrgData({ ...orgData, name: e.target.value })} className="w-full px-4 py-2.5 rounded-xl border border-brand-200 outline-none focus:ring-2 focus:ring-brand-500/20 font-medium transition-all" />
                                        ) : (
                                            <p className="text-lg font-bold text-gray-900 bg-surface-50 px-4 py-2 rounded-xl border border-surface-100">{orgData.name}</p>
                                        )}
                                    </div>
                                    <div>
                                        <label className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest block mb-2">University Affiliation</label>
                                        {isEditing ? (
                                            <input type="text" value={orgData.university_name || ''} placeholder="e.g. Health University" onChange={(e) => setOrgData({ ...orgData, university_name: e.target.value })} className="w-full px-4 py-2.5 rounded-xl border border-brand-200 outline-none focus:ring-2 focus:ring-brand-500/20 font-medium transition-all" />
                                        ) : (
                                            <p className="text-sm font-medium text-gray-700 bg-surface-50 px-4 py-2 rounded-xl border border-surface-100">{orgData.university_name || 'Not specified'}</p>
                                        )}
                                    </div>
                                    <div>
                                        <label className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest block mb-2">Affiliation Type</label>
                                        {isEditing ? (
                                            <input type="text" value={orgData.affiliation || ''} onChange={(e) => setOrgData({ ...orgData, affiliation: e.target.value })} className="w-full px-4 py-2.5 rounded-xl border border-brand-200 outline-none font-medium" />
                                        ) : (
                                            <p className="text-sm font-medium text-gray-700 bg-surface-50 px-4 py-2 rounded-xl border border-surface-100">{orgData.affiliation || '—'}</p>
                                        )}
                                    </div>
                                    <div>
                                        <label className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest block mb-2">Contact Email</label>
                                        {isEditing ? (
                                            <input type="email" value={orgData.contact_email || ''} onChange={(e) => setOrgData({ ...orgData, contact_email: e.target.value })} className="w-full px-4 py-2.5 rounded-xl border border-brand-200 outline-none font-medium" />
                                        ) : (
                                            <p className="text-sm font-medium text-gray-700 bg-surface-50 px-4 py-2 rounded-xl border border-surface-100 flex items-center gap-2"><Mail size={14} className="text-gray-400" /> {orgData.contact_email || '—'}</p>
                                        )}
                                    </div>
                                    <div>
                                        <label className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest block mb-2">Contact Phone</label>
                                        {isEditing ? (
                                            <input type="text" value={orgData.contact_phone || ''} onChange={(e) => setOrgData({ ...orgData, contact_phone: e.target.value })} className="w-full px-4 py-2.5 rounded-xl border border-brand-200 outline-none font-medium" />
                                        ) : (
                                            <p className="text-sm font-medium text-gray-700 bg-surface-50 px-4 py-2 rounded-xl border border-surface-100">{orgData.contact_phone || '—'}</p>
                                        )}
                                    </div>
                                </div>
                            </div>
                            <div className="md:col-span-2">
                                <label className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest block mb-2 mt-6">Physical Address</label>
                                {isEditing ? (
                                    <textarea value={orgData.address || ''} onChange={(e) => setOrgData({ ...orgData, address: e.target.value })} rows={3} className="w-full px-4 py-2.5 rounded-xl border border-brand-200 outline-none focus:ring-2 focus:ring-brand-500/20 font-medium transition-all mt-2" />
                                ) : (
                                    <p className="text-sm font-medium text-gray-700 bg-surface-50 px-4 py-2 rounded-xl border border-surface-100 mt-2 min-h-[80px]">{orgData.address || '—'}</p>
                                )}
                            </div>
                            {isEditing && (
                                <div className="flex justify-end pt-8 border-t border-surface-50">
                                    <button type="submit" className="px-8 py-3 bg-brand-600 text-white rounded-xl font-semibold text-sm hover:shadow-lg hover:shadow-brand-500/20 transition-all flex items-center gap-2">
                                        <Save size={18} /> Save Organization Identity
                                    </button>
                                </div>
                            )}
                        </form>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Profile;
