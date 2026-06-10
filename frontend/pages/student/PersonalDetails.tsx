import React, { useEffect, useState } from 'react';
import { useNotification } from '../../components/common/GlobalErrorHandler';
import { User, UserRole, LogStatus, AppView } from '../../types';
import { UserService } from '../../services/userService';
import { CustomSelect } from '../../components/common/CustomSelect';
import {
    User as UserIcon,
    Mail,
    Phone,
    MapPin,
    Calendar,
    GraduationCap,
    Award,
    Save,
    Loader2,
    BookOpen,
    Building2,
    Briefcase,
    Camera,
    ChevronDown
} from 'lucide-react';

interface PersonalDetailsProps {
    user: User;
    onNavigate?: (view: AppView) => void;
}

interface ProfileData {
    id: number | string;
    name: string;
    email: string;
    role: string;
    student_id?: string;
    department: string;
    mentor_name: string | null;
    co_guide_name: string | null;
    date_of_birth: string | null;
    mbbs_year_of_passing: string | null;
    mbbs_college: string | null;
    mbbs_university: string | null;
    medical_registration_no: string | null;
    medical_registration_date: string | null;
    medical_council_name: string | null;
    permanent_address: string | null;
    mobile_no: string | null;
    date_of_joining_pg: string | null;
    expected_end_date_pg: string | null;
    profile_photo: string | null;
    batch: string | null;
    enrollment_number: string | null;
    organizationName?: string;
    organizationUniversity?: string;
}

const PersonalDetails: React.FC<PersonalDetailsProps> = ({ user, onNavigate }) => {
    const [profileData, setProfileData] = useState<ProfileData | null>(null);
    const { showSuccess, showError } = useNotification();
    const [loading, setLoading] = useState(true);
    const [updating, setUpdating] = useState(false);
    const [form, setForm] = useState<Partial<ProfileData>>({});
    const [errors, setErrors] = useState<Record<string, string>>({});

    // Photo management
    const [selectedPhoto, setSelectedPhoto] = useState<File | null>(null);
    const [photoPreview, setPhotoPreview] = useState<string | null>(null);

    // Real-time validation
    useEffect(() => {
        const newErrors: Record<string, string> = {};

        // Mobile validation
        const mobile = String(form.mobile_no || '').trim();
        if (mobile && mobile.length > 0 && mobile.length < 10) {
            newErrors.mobile_no = 'Mobile number must be exactly 10 digits';
        }

        // Year comparison: PG vs MBBS
        const joiningDateStr = form.date_of_joining_pg ? form.date_of_joining_pg.split('T')[0] : '';
        const expectedEndDateStr = form.expected_end_date_pg ? form.expected_end_date_pg.split('T')[0] : '';
        const mbbsYearStr = String(form.mbbs_year_of_passing || '').trim();

        if (joiningDateStr && mbbsYearStr) {
            const joiningYear = parseInt(joiningDateStr.split('-')[0]);
            const mbbsYear = parseInt(mbbsYearStr);
            if (!isNaN(joiningYear) && !isNaN(mbbsYear) && joiningYear < mbbsYear) {
                newErrors.date_of_joining_pg = 'Year of joining PG Program cannot be less than year of passing MBBS';
            }
        }

        // Year comparison: Medical Reg vs MBBS
        const registrationDateStr = form.medical_registration_date ? form.medical_registration_date.split('T')[0] : '';
        if (registrationDateStr && mbbsYearStr) {
            const regYear = parseInt(registrationDateStr.split('-')[0]);
            const passYear = parseInt(mbbsYearStr);
            if (!isNaN(regYear) && !isNaN(passYear) && regYear < passYear) {
                newErrors.medical_registration_date = 'Medical Council Registration year cannot be less than year of passing MBBS';
            }
        }

        // Date range comparison: PG start vs end
        if (joiningDateStr && expectedEndDateStr) {
            const joiningDate = new Date(joiningDateStr);
            const endDate = new Date(expectedEndDateStr);
            if (endDate < joiningDate) {
                newErrors.expected_end_date_pg = 'Expected end date cannot be less than joining date';
            }
        }

        setErrors(newErrors);
    }, [form.mobile_no, form.date_of_joining_pg, form.expected_end_date_pg, form.mbbs_year_of_passing, form.medical_registration_date]);

    useEffect(() => {
        fetchProfile();
    }, []);

    const fetchProfile = async () => {
        try {
            const data = await UserService.getProfile();
            // Normalize date fields: parse as LOCAL date to avoid UTC midnight → previous-day shift
            // e.g. backend sends 2003-06-08T18:30:00Z which in IST is 2003-06-09 00:00
            const normalizeDate = (d: string | null | undefined): string => {
                if (!d) return '';
                // If already plain YYYY-MM-DD (no time component), use as-is
                if (/^\d{4}-\d{2}-\d{2}$/.test(d)) return d;
                // Has time/timezone — parse and format in local timezone
                const dt = new Date(d);
                if (isNaN(dt.getTime())) return d.split('T')[0];
                const yyyy = dt.getFullYear();
                const mm = String(dt.getMonth() + 1).padStart(2, '0');
                const dd = String(dt.getDate()).padStart(2, '0');
                return `${yyyy}-${mm}-${dd}`;
            };
            const normalizedData = {
                ...data,
                date_of_birth: normalizeDate(data.date_of_birth),
                mbbs_year_of_passing: normalizeDate(data.mbbs_year_of_passing),
                medical_registration_date: normalizeDate(data.medical_registration_date),
                date_of_joining_pg: normalizeDate(data.date_of_joining_pg),
                expected_end_date_pg: normalizeDate(data.expected_end_date_pg),
            } as any;
            setProfileData(normalizedData);
            setForm(normalizedData);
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

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();

        if (Object.keys(errors).length > 0) return;

        setUpdating(true);
        try {
            const formData = new FormData();

            // Bio fields
            const bioFields = [
                'date_of_birth', 'mbbs_year_of_passing', 'mbbs_college',
                'mbbs_university', 'medical_registration_no', 'medical_registration_date', 'medical_council_name',
                'permanent_address', 'mobile_no', 'date_of_joining_pg', 'expected_end_date_pg'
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

            // Append Photo if selected
            if (selectedPhoto) {
                formData.append('profile_photo', selectedPhoto);
            }

            const response = await UserService.updateProfile(formData);
            
            // Critical fix: For new users where student-profile row might not exist 
            // or if we need to ensure the profileData state matches what was just saved
            if (response && (response as any).profile) {
                setProfileData((response as any).profile);
                setForm((response as any).profile);
            } else {
                await fetchProfile();
            }
            
            showSuccess('Profile updated successfully');
            if (profileData && onNavigate) {
                onNavigate('DASHBOARD');
            }
        } catch (err: any) {
            console.error('Update profile error:', err);
            showError(err.response?.data?.message || 'Failed to update profile');
        } finally {
            setUpdating(false);
        }
    };

    if (loading) return (
        <div className="flex flex-col items-center justify-center min-h-[400px]">
            <Loader2 className="w-8 h-8 text-brand-500 animate-spin mb-4" />
            <p className="text-gray-400 font-normal">Loading details...</p>
        </div>
    );

    return (
        <div className="max-w-4xl mx-auto pb-20 animate-in fade-in duration-500">

            <div className="flex items-center gap-4 mb-8">
                <div className="p-3 bg-brand-50 text-brand-600 rounded-2xl shadow-sm">
                    <UserIcon size={24} />
                </div>
                <div>
                    <h1 className="text-2xl font-normal text-gray-900">Personal Details</h1>
                    <p className="text-sm text-gray-400 font-normal">Manage your bio-data and background information</p>
                </div>
            </div>

            <form onSubmit={handleSave} className="space-y-8">
                {/* 0. Personal Details Card */}
                <div className="bg-white rounded-3xl border border-surface-200 p-8 shadow-sm">
                    <h3 className="text-sm font-normal text-gray-900 flex items-center gap-2 mb-6 pb-3 border-b border-surface-50 uppercase tracking-wider">
                        <UserIcon size={18} className="text-brand-500" />
                        Personal Details
                    </h3>
                    
                    {/* Profile Image and Basic Info Section */}
                    <div className="flex flex-col md:flex-row gap-6 mb-6">
                        {/* Profile Image */}
                        <div className="flex flex-col items-center md:items-start">
                            <div className="relative group">
                                <div className="w-32 h-32 rounded-2xl bg-gradient-to-br from-surface-50 to-surface-100 border-2 border-surface-200 overflow-hidden shadow-lg flex items-center justify-center transition-all hover:shadow-xl hover:border-brand-300">
                                    {photoPreview ? (
                                        <img src={photoPreview} className="w-full h-full object-cover" alt="Profile Preview" />
                                    ) : (
                                        <div className="flex flex-col items-center justify-center">
                                            <UserIcon className="w-12 h-12 text-surface-400 mb-2" />
                                            <span className="text-xs text-surface-400 font-normal">No Photo</span>
                                        </div>
                                    )}
                                </div>
                                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-all rounded-2xl flex items-center justify-center opacity-0 group-hover:opacity-100">
                                    <label className="cursor-pointer w-full h-full flex items-center justify-center">
                                        <div className="bg-white/90 backdrop-blur-sm rounded-xl px-4 py-2 shadow-lg flex items-center gap-2">
                                            <Camera size={16} className="text-brand-600" />
                                            <span className="text-sm font-normal text-brand-600">Change Photo</span>
                                        </div>
                                        <input
                                            type="file"
                                            className="hidden"
                                            accept="image/*"
                                            onChange={(e) => {
                                                const f = e.target.files?.[0];
                                                if (f) {
                                                    // Check file size (max 2MB)
                                                    if (f.size > 2 * 1024 * 1024) {
                                                        showError('File size must be less than 2MB');
                                                        return;
                                                    }
                                                    // Check file type
                                                    if (!f.type.startsWith('image/')) {
                                                        showError('Please select an image file');
                                                        return;
                                                    }
                                                    setSelectedPhoto(f);
                                                    setPhotoPreview(URL.createObjectURL(f));
                                                }
                                            }}
                                        />
                                    </label>
                                </div>
                            </div>
                            <div className="mt-3 text-center">
                                <p className="text-xs text-surface-500 font-normal">Passport Size Photo</p>
                                <p className="text-[10px] text-surface-400 mt-1">JPG, PNG • Max 2MB</p>
                            </div>
                        </div>
                        
                        {/* Basic Info Fields */}
                        <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4">
                            <FieldGroup label="Full Name" value={profileData?.name} readOnly icon={<UserIcon size={14} />} />
                            {profileData?.student_id && (
                                <FieldGroup label="Student ID" value={profileData.student_id} readOnly icon={<UserIcon size={14} />} />
                            )}
                            <FieldGroup label="Email Identity" value={profileData?.email} readOnly icon={<Mail size={14} />} />
                            <div className="space-y-2 group">
                                <label className="text-[10px] font-normal text-gray-400 uppercase tracking-widest block ml-1 flex items-center gap-2 group-focus-within:text-brand-500 transition-colors">
                                    Mobile Number
                                </label>
                                <input
                                    type="text"
                                    value={form.mobile_no || ''}
                                    onChange={(e) => setForm({ ...form, mobile_no: e.target.value.replace(/\D/g, '') })}
                                    maxLength={10}
                                    className={`w-full px-4 py-3 rounded-xl border ${errors.mobile_no ? 'border-red-500' : 'border-surface-200'} bg-surface-50/30 focus:bg-white focus:border-brand-500 transition-all outline-none font-normal text-gray-800 placeholder:text-gray-300`}
                                    placeholder="Enter 10-digit mobile number"
                                />
                                {errors.mobile_no && <p className="text-[10px] text-red-500 font-normal ml-1">{errors.mobile_no}</p>}
                            </div>
                        </div>
                    </div>
                    
                    {/* Additional Details Section */}
                    <div className="border-t border-surface-100 pt-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2 group">
                                <label className="text-[10px] font-normal text-gray-400 uppercase tracking-widest block ml-1 flex items-center gap-2 group-focus-within:text-brand-500 transition-colors">
                                    <Calendar size={12} /> Date of Birth
                                </label>
                                <input
                                    type="date"
                                    value={form.date_of_birth ? form.date_of_birth.split('T')[0] : ''}
                                    onChange={(e) => setForm({ ...form, date_of_birth: e.target.value })}
                                    className="w-full px-4 py-3 rounded-xl border border-surface-200 bg-surface-50/30 focus:bg-white focus:border-brand-500 transition-all outline-none font-normal text-gray-800"
                                />
                            </div>
                            
                            <div className="space-y-2 group">
                                <label className="text-[10px] font-normal text-gray-400 uppercase tracking-widest block ml-1 flex items-center gap-2 group-focus-within:text-brand-500 transition-colors">
                                    <MapPin size={12} /> Permanent Address
                                </label>
                                <textarea
                                    value={form.permanent_address || ''}
                                    onChange={(e) => setForm({ ...form, permanent_address: e.target.value })}
                                    rows={3}
                                    className="w-full px-4 py-3 rounded-xl border border-surface-200 bg-surface-50/30 focus:bg-white focus:border-brand-500 transition-all outline-none font-normal text-gray-800 resize-none"
                                    placeholder="Enter your full permanent address"
                                />
                            </div>
                        </div>
                    </div>
                </div>


                {/* 2. MBBS Background */}
                <div className="bg-white rounded-3xl border border-surface-200 p-8 shadow-sm transition-all hover:shadow-md">
                    <h3 className="text-sm font-normal text-gray-900 flex items-center gap-2 mb-8 pb-4 border-b border-surface-50 uppercase tracking-wider">
                        <GraduationCap size={20} className="text-brand-500" />
                        MBBS & Medical Council Registration
                    </h3>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div className="md:col-span-2 space-y-6">
                            {/* Medical Council Registration Section */}
                            <div className="bg-gradient-to-r from-brand-50/50 to-blue-50/50 p-6 rounded-2xl border border-brand-100/50">
                                <h4 className="text-xs font-normal text-brand-700 uppercase tracking-wider mb-4 flex items-center gap-2">
                                    <Award size={14} className="text-brand-600" />
                                    Medical Council Registration
                                </h4>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-2 group">
                                        <label className="text-[10px] font-normal text-gray-600 uppercase tracking-wider block ml-1 flex items-center gap-2 group-focus-within:text-brand-500 transition-colors">
                                            Registration Number
                                        </label>
                                        <input
                                            type="text"
                                            value={form.medical_registration_no || ''}
                                            onChange={(e) => setForm({ ...form, medical_registration_no: e.target.value })}
                                            className="w-full px-4 py-3 rounded-lg border border-gray-200 bg-white focus:border-brand-500 focus:ring-2 focus:ring-brand-200 transition-all outline-none font-normal text-gray-800"
                                            placeholder="e.g., MMC-12345"
                                        />
                                    </div>
                                    <div className="space-y-2 group">
                                        <label className="text-[10px] font-normal text-gray-600 uppercase tracking-wider block ml-1 flex items-center gap-2 group-focus-within:text-brand-500 transition-colors">
                                            Registration Date
                                        </label>
                                        <input
                                            type="date"
                                            value={form.medical_registration_date ? form.medical_registration_date.split('T')[0] : ''}
                                            onChange={(e) => setForm({ ...form, medical_registration_date: e.target.value })}
                                            className={`w-full px-4 py-3 rounded-lg border ${errors.medical_registration_date ? 'border-red-500' : 'border-gray-200'} bg-white focus:border-brand-500 focus:ring-2 focus:ring-brand-200 transition-all outline-none font-normal text-gray-800`}
                                        />
                                        {errors.medical_registration_date && <p className="text-[10px] text-red-500 font-normal ml-1 mt-1">{errors.medical_registration_date}</p>}
                                    </div>
                                </div>
                            </div>

                            {/* Medical Council Name and Year of Passing Side by Side */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {/* Medical Council Name Section */}
                                <div className="bg-gradient-to-r from-blue-50/50 to-indigo-50/50 p-6 rounded-2xl border border-blue-100/50">
                                    <h4 className="text-xs font-normal text-blue-700 uppercase tracking-wider mb-4 flex items-center gap-2">
                                        <Building2 size={14} className="text-blue-600" />
                                        Medical Council Details
                                    </h4>
                                    <div className="space-y-2 group">
                                        <label className="text-[10px] font-normal text-gray-600 uppercase tracking-wider block ml-1 flex items-center gap-2 group-focus-within:text-blue-500 transition-colors">
                                            Council Name
                                        </label>
                                        <input
                                            type="text"
                                            value={form.medical_council_name || ''}
                                            onChange={(e) => setForm({ ...form, medical_council_name: e.target.value })}
                                            className="w-full px-4 py-3 rounded-lg border border-gray-200 bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all outline-none font-normal text-gray-800"
                                            placeholder="e.g., Medical Council of India"
                                        />
                                        <p className="text-[10px] text-gray-500 ml-1 mt-1">Enter the name of the medical council</p>
                                    </div>
                                </div>

                                {/* Year of Passing Section */}
                                <div className="bg-gradient-to-r from-indigo-50/50 to-purple-50/50 p-6 rounded-2xl border border-indigo-100/50">
                                    <h4 className="text-xs font-normal text-indigo-700 uppercase tracking-wider mb-4 flex items-center gap-2">
                                        <GraduationCap size={14} className="text-indigo-600" />
                                        MBBS Details
                                    </h4>
                                    <div className="space-y-2 group">
                                        <label className="text-[10px] font-normal text-gray-600 uppercase tracking-wider block ml-1 flex items-center gap-2 group-focus-within:text-indigo-500 transition-colors">
                                            Year of Passing
                                        </label>
                                            <CustomSelect
                                                options={Array.from({ length: 51 }, (_, i) => {
                                                    const year = String(new Date().getFullYear() - i);
                                                    return { value: year, label: year };
                                                })}
                                                value={form.mbbs_year_of_passing || ''}
                                                onChange={val => setForm({ ...form, mbbs_year_of_passing: val })}
                                                placeholder="Select Year"
                                                className="w-full border-gray-200 text-gray-800"
                                            />
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="space-y-2 group col-span-2">
                            <label className="text-[10px] font-normal text-gray-400 uppercase tracking-widest block ml-1 flex items-center gap-2 group-focus-within:text-brand-500 transition-colors">
                                <Building2 size={12} /> MBBS COLLEGE
                            </label>
                            <input
                                type="text"
                                value={form.mbbs_college || ''}
                                onChange={(e) => setForm({ ...form, mbbs_college: e.target.value })}
                                className="w-full px-4 py-3 rounded-xl border border-surface-200 bg-surface-50/30 focus:bg-white focus:border-brand-500 transition-all outline-none font-normal text-gray-800"
                                placeholder="Enter college name"
                            />
                        </div>

                        <div className="space-y-2 group col-span-2">
                            <label className="text-[10px] font-normal text-gray-400 uppercase tracking-widest block ml-1 flex items-center gap-2 group-focus-within:text-brand-500 transition-colors">
                                <BookOpen size={12} /> MBBS UNIVERSITY
                            </label>
                            <input
                                type="text"
                                value={form.mbbs_university || ''}
                                onChange={(e) => setForm({ ...form, mbbs_university: e.target.value })}
                                className="w-full px-4 py-3 rounded-xl border border-surface-200 bg-surface-50/30 focus:bg-white focus:border-brand-500 transition-all outline-none font-normal text-gray-800"
                                placeholder="Enter university name"
                            />
                        </div>
                    </div>
                </div>

                {/* 3. PG Program Details */}
                <div className="bg-white rounded-3xl border border-surface-200 p-8 shadow-sm transition-all hover:shadow-md">
                    <h3 className="text-sm font-normal text-gray-900 flex items-center gap-2 mb-8 pb-4 border-b border-surface-50 uppercase tracking-wider">
                        <Briefcase size={18} className="text-brand-500" />
                        Current PG Program
                    </h3>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div className="space-y-2 group text-brand-600">
                            <label className="text-[10px] font-normal text-gray-400 uppercase tracking-widest block ml-1 flex items-center gap-2 group-focus-within:text-brand-500 transition-colors">
                                <Calendar size={12} /> Joining Date (PG)
                            </label>
                            <input
                                type="date"
                                value={form.date_of_joining_pg ? form.date_of_joining_pg.split('T')[0] : ''}
                                onChange={(e) => setForm({ ...form, date_of_joining_pg: e.target.value })}
                                className={`w-full px-4 py-3 rounded-xl border ${errors.date_of_joining_pg ? 'border-red-500' : 'border-surface-200'} bg-surface-50/30 focus:bg-white focus:border-brand-500 transition-all outline-none font-normal text-gray-800`}
                            />
                            {errors.date_of_joining_pg && <p className="text-[10px] text-red-500 font-normal ml-1">{errors.date_of_joining_pg}</p>}
                        </div>

                        <div className="space-y-2 group text-brand-600">
                            <label className="text-[10px] font-normal text-gray-400 uppercase tracking-widest block ml-1 flex items-center gap-2 group-focus-within:text-brand-500 transition-colors">
                                <Calendar size={12} /> Expected End Date (PG)
                            </label>
                            <input
                                type="date"
                                value={form.expected_end_date_pg ? form.expected_end_date_pg.split('T')[0] : ''}
                                onChange={(e) => setForm({ ...form, expected_end_date_pg: e.target.value })}
                                className={`w-full px-4 py-3 rounded-xl border ${errors.expected_end_date_pg ? 'border-red-500' : 'border-surface-200'} bg-surface-50/30 focus:bg-white focus:border-brand-500 transition-all outline-none font-normal text-gray-800`}
                            />
                            {errors.expected_end_date_pg && <p className="text-[10px] text-red-500 font-normal ml-1">{errors.expected_end_date_pg}</p>}
                        </div>

                        <FieldGroup label="Batch / Academic Year" value={profileData?.batch} readOnly />
                        <FieldGroup label="Department" value={profileData?.department} readOnly />
                        <FieldGroup label="Guide" value={profileData?.mentor_name || 'Not assigned'} readOnly />
                        <FieldGroup label="Co-Guide" value={profileData?.co_guide_name || 'Not assigned'} readOnly />
                    </div>
                </div>

                {/* Save Button */}
                <div className="flex justify-end pt-4 pb-12">
                    <button
                        type="submit"
                        disabled={updating || Object.keys(errors).length > 0}
                        className="px-10 py-4 bg-brand-600 text-white rounded-2xl font-normal text-sm shadow-xl shadow-brand-500/20 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center gap-3 disabled:bg-surface-300 disabled:text-gray-400 disabled:shadow-none disabled:scale-100 disabled:cursor-not-allowed"
                    >
                        {updating ? <Loader2 size={20} className="animate-spin" /> : <Save size={20} />}
                        {updating ? 'Saving Details...' : (Object.keys(errors).length > 0 ? 'Fix Errors to Save' : 'Save Personal Details')}
                    </button>
                </div>
            </form>
        </div>
    );
};

const FieldGroup: React.FC<{ label: string; value: any; readOnly?: boolean; icon?: React.ReactNode }> = ({ label, value, readOnly, icon }) => (
    <div className="space-y-2">
        <label className="text-[10px] font-normal text-gray-400 uppercase tracking-widest block ml-1">{label}</label>
        <div className={`w-full px-4 py-3 rounded-xl border border-surface-100 bg-surface-50 text-gray-500 font-normal flex items-center gap-2 ${readOnly ? 'cursor-not-allowed opacity-80' : ''}`}>
            {icon}
            {value || '—'}
        </div>
    </div>
);

export default PersonalDetails;
