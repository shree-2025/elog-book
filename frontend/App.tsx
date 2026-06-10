import React, { useEffect, useRef, useState } from 'react';
console.log('App Module Loading...');
import { Routes, Route, Navigate } from 'react-router-dom';
import { User, UserRole, AppView, DashboardMode } from './types';
import { Login } from './pages/Auth/Login';
import { ResetPassword } from './pages/Auth/ResetPassword';

import LandingPage from './pages/LandingPage';
import { ForgotPassword } from './pages/Auth/ForgotPassword';
import { VerifyOTP } from './pages/Auth/VerifyOTP';
import { ResetPasswordOTP } from './pages/Auth/ResetPasswordOTP';
import { UserService } from './services/userService';
import { useNotification } from './components/common/GlobalErrorHandler';

// Admin Pages
import AdminDashboardPage from './pages/Admin/AdminDashboard';
import DepartmentPage from './pages/Admin/Department';
import BatchManagementPage from './pages/Admin/BatchManagement';
import AlumniManagementPage from './pages/Admin/AlumniManagement';
import FacultyManagementPage from './pages/Admin/FacultyManagement';
import StudentManagementPage from './pages/Admin/StudentManagement';
import NonTeachingManagementPage from './pages/Admin/NonTeachingManagement';
import AdminProfile from './pages/Admin/Profile';
import AdminReports from './pages/Admin/Reports';

// Components
import { Sidebar } from './components/layout/Sidebar';
import { Header } from './components/layout/Header';
import StudentDashboard from './pages/student/StudentDashboard';

import FacultyDashboard from './pages/Faculty/FacultyDashboard';
import FacultyStudents from './pages/Faculty/Students';
import ValidationQueue from './pages/Faculty/ValidationQueue';
import Profile from './components/dashboard/Profile';
import { CompetencyMatrix } from './components/dashboard/CompetencyMatrix';

// Profile and Reports moved to Admin pages
import PersonalDetails from './pages/student/PersonalDetails';
import AttendanceLeaveManagement from './components/dashboard/AttendanceLeaveManagement';
import Feedback from './pages/student/Feedback';
import DownloadPage from './components/dashboard/DownloadPage';


import Research from './pages/student/Reserch';
import Academic from './pages/student/Academic';
import ClinicalExperience from './pages/student/ClinicalExperience';
import Achievements from './pages/student/Achievements';

import Formative from './pages/student/Formative';
import Aetcom from './pages/student/Aetcom';
import { LogbookConfiguration } from './pages/LogbookConfiguration';

// Department Pages
import DeptDashboard from './pages/Department/DeptDashboard';
import FacultyList from './pages/Department/FacultyList';
import StudentList from './pages/Department/StudentList';
import NonTeachingList from './pages/Department/NonTeachingList';
import LogbookConfig from './pages/Department/LogbookConfig';


const decodeToken = (token: string) => {
    try {
        const parts = token.split('.');
        if (parts.length < 2) return null;
        const payload = parts[1].replace(/-/g, '+').replace(/_/g, '/');
        const decoded = atob(payload);
        return JSON.parse(decoded);
    } catch {
        return null;
    }
};


const Dashboard: React.FC<{ user: User; onLogout: () => void; onUpdateUser: (user: User) => void }> = ({ user, onLogout, onUpdateUser }) => {
    const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
    const [currentView, setCurrentView] = useState<AppView>(user.role === UserRole.NON_TEACHING ? 'LOGBOOK_STRUCTURE' : 'DASHBOARD');
    const [dashboardMode, setDashboardMode] = useState<DashboardMode>('DEPARTMENT');
    const [activeLogbookSection, setActiveLogbookSection] = useState<number | null>(null);
    const [navKey, setNavKey] = useState(0);

    return (
        <div className="flex h-screen bg-surface-50 text-gray-900 font-sans overflow-hidden">

            {/* Component-Based Sidebar */}
            <Sidebar
                user={user}
                isCollapsed={isSidebarCollapsed}
                toggleSidebar={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
                currentView={currentView}
                dashboardMode={dashboardMode}
                onNavigate={(view) => {
                    if (currentView === view) setNavKey(k => k + 1);
                    setCurrentView(view);
                    if (view !== 'LOGBOOK') {
                        setActiveLogbookSection(null);
                    }
                }}
                onSelectSection={(id) => {
                    if (activeLogbookSection === id) setNavKey(k => k + 1);
                    setActiveLogbookSection(id);
                }}
                activeLogbookSection={activeLogbookSection}
            />

            <main className="flex-1 overflow-auto bg-surface-50 relative w-full">
                <Header
                    user={user}
                    isCollapsed={isSidebarCollapsed}
                    onNavigate={setCurrentView}
                    onLogout={onLogout}
                    dashboardMode={dashboardMode}
                    onToggleMode={(mode) => {
                        setDashboardMode(mode);
                        setCurrentView('DASHBOARD');
                    }}
                />

                <div className={`transition-all duration-500 ease-[cubic-bezier(0.25,0.8,0.25,1)] ${isSidebarCollapsed ? 'pl-24' : 'pl-72'} pr-4 md:pr-8`}>
                    <div className="py-4 md:py-6 pb-20">
                        {/* Admin Panel - New Modular Pages */}
                        {currentView === 'ADMIN_PANEL' && user.role === UserRole.ADMIN && (
                            <AdminDashboardPage user={user} />
                        )}

                        {currentView === 'DEPARTMENTS' && (user.role === UserRole.ADMIN || user.role === UserRole.HOD) && (
                            <DepartmentPage user={user} />
                        )}

                        {currentView === 'BATCH_MANAGEMENT' && user.role === UserRole.ADMIN && (
                            <BatchManagementPage />
                        )}


                        {currentView === 'RESEARCH' && user.role === UserRole.STUDENT && (
                            <Research user={user} />
                        )}

                        {/* User Management - Redirect to new modular pages */}
                        {(currentView === 'USERS' || currentView === 'FACULTY_MANAGEMENT' || currentView === 'STUDENT_MANAGEMENT' || currentView === 'NON_TEACHING_MANAGEMENT' || currentView === 'FACULTY_LIST' || currentView === 'STUDENT_LIST' || currentView === 'NON_TEACHING_LIST' || currentView === 'RESEARCH') && (
                            <>
                                {user.role === UserRole.ADMIN && (
                                    <>
                                        {(currentView === 'FACULTY_MANAGEMENT' || currentView === 'FACULTY_LIST') && <FacultyManagementPage />}
                                        {(currentView === 'STUDENT_MANAGEMENT' || currentView === 'STUDENT_LIST') && <StudentManagementPage />}
                                        {(currentView === 'NON_TEACHING_MANAGEMENT' || currentView === 'NON_TEACHING_LIST') && <NonTeachingManagementPage />}
                                        {currentView === 'RESEARCH' && <Research user={user} />}
                                    </>
                                )}
                                {user.role === UserRole.HOD && (
                                    <>
                                        {(currentView === 'FACULTY_MANAGEMENT' || currentView === 'FACULTY_LIST') && <FacultyList user={user} />}
                                        {(currentView === 'STUDENT_MANAGEMENT' || currentView === 'STUDENT_LIST') && <StudentList user={user} />}
                                        {(currentView === 'NON_TEACHING_MANAGEMENT' || currentView === 'NON_TEACHING_LIST') && <NonTeachingList user={user} />}
                                        {currentView === 'RESEARCH' && <Research user={user} />}
                                    </>
                                )}
                            </>
                        )}


                        {/* Role Specific Dashboards */}
                        {currentView === 'DASHBOARD' && (
                            <>
                                {user.role === UserRole.STUDENT && <StudentDashboard key={`dashboard-${navKey}`} user={user} view="DASHBOARD" onSelectSection={setActiveLogbookSection} />}
                                {(user.role === UserRole.FACULTY || user.role === UserRole.TUTOR) && (
                                    <FacultyDashboard user={user} />
                                )}
                                {user.role === UserRole.HOD && (
                                    dashboardMode === 'FACULTY' ? (
                                        <FacultyDashboard user={user} mode={dashboardMode} />
                                    ) : (
                                        <DeptDashboard user={user} />
                                    )
                                )}

                                {user.role === UserRole.ADMIN && (
                                    <AdminDashboardPage user={user} />
                                )}
                            </>
                        )}

                        {currentView === 'LOGBOOK' && (
                            <>
                                {user.role === UserRole.STUDENT && <StudentDashboard key={`logbook-${activeLogbookSection}-${navKey}`} user={user} view="LOGBOOK" sectionId={activeLogbookSection} onSelectSection={setActiveLogbookSection} />}
                                {(user.role === UserRole.FACULTY || user.role === UserRole.TUTOR) && (
                                    <ValidationQueue user={user} />
                                )}
                                {user.role === UserRole.HOD && (
                                    <ValidationQueue user={user} mode={dashboardMode} />
                                )}
                            </>
                        )}

                        {currentView === 'COMPETENCY' && <CompetencyMatrix user={user} />}

                        {currentView === 'STUDENTS' && (
                            <>
                                {(user.role === UserRole.FACULTY || user.role === UserRole.TUTOR) && (
                                    <FacultyStudents user={user} />
                                )}
                                {user.role === UserRole.HOD && (
                                    <FacultyStudents user={user} />
                                )}
                            </>
                        )}




                        {currentView === 'REPORTS' && (
                            <>
                                {user.role === UserRole.ADMIN && (
                                    <AdminReports />
                                )}
                                {user.role === UserRole.STUDENT && (
                                    <div className="flex items-center justify-center min-h-[400px]">
                                        <p className="text-gray-500">Reports not available for students</p>
                                    </div>
                                )}
                            </>
                        )}

                        {currentView === 'PROFILE' && (
                            <>
                                {user.role === UserRole.ADMIN && (
                                    <AdminProfile />
                                )}
                                {user.role !== UserRole.ADMIN && (
                                    <Profile user={user} onUpdateUser={onUpdateUser} />
                                )}
                            </>
                        )}

                        {currentView === 'PERSONAL_DETAILS' && (
                            <PersonalDetails user={user} onNavigate={setCurrentView} />
                        )}

                        {currentView === 'ACADEMIC' && activeLogbookSection && (
                            <Academic user={user} sectionId={activeLogbookSection} />
                        )}

                        {currentView === 'CLINICAL_EXPERIENCE' && activeLogbookSection && (
                            <ClinicalExperience user={user} sectionId={activeLogbookSection} />
                        )}

                        {currentView === 'ACHIEVEMENTS' && activeLogbookSection && (
                            <Achievements user={user} sectionId={activeLogbookSection} />
                        )}

                        {currentView === 'AETCOM' && activeLogbookSection && (
                            <Aetcom user={user} sectionId={activeLogbookSection} />
                        )}

                        {currentView === 'FORMATIVE' && activeLogbookSection && (
                            <Formative user={user} sectionId={activeLogbookSection} />
                        )}

                        {currentView === 'STUDENT_FEEDBACK_LOG' && activeLogbookSection && (
                            <Feedback user={user} sectionId={activeLogbookSection} />
                        )}

                        {currentView === 'ATTENDANCE_LEAVE' && (
                            <AttendanceLeaveManagement user={user} />
                        )}

                        {currentView === 'DOWNLOADS' && (
                            <DownloadPage user={user} />
                        )}

                        {currentView === 'FEEDBACK' && (
                            <Feedback user={user} />
                        )}

                        {currentView === 'ALUMNI' && user.role === UserRole.ADMIN && (
                            <AlumniManagementPage />
                        )}

                        {currentView === 'LOGBOOK_STRUCTURE' && (user.role === UserRole.HOD || user.role === UserRole.NON_TEACHING) && (
                            user.role === UserRole.HOD ? <LogbookConfig user={user} /> : <LogbookConfiguration />
                        )}

                    </div>
                </div>
            </main>
        </div>
    );
};

const App: React.FC = () => {
    const { showError } = useNotification();
    const [user, setUser] = useState<User | null>(null);
    const [resetRequired, setResetRequired] = useState(false);
    const logoutTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    useEffect(() => {
        if (typeof window !== 'undefined') {
            (window as any).ethereum = undefined;
        }
    }, []);

    const scheduleAutoLogout = (token: string | null) => {
        if (!token) return;
        const payload = decodeToken(token);
        if (!payload?.exp) return;
        const timeout = payload.exp * 1000 - Date.now();
        if (timeout <= 0) {
            handleLogout();
            return;
        }
        if (logoutTimerRef.current) clearTimeout(logoutTimerRef.current);
        logoutTimerRef.current = setTimeout(() => {
            handleLogout();
            showError('Session expired. Please sign in again.');
        }, timeout);
    };

    const clearAutoLogout = () => {
        if (logoutTimerRef.current) {
            clearTimeout(logoutTimerRef.current);
            logoutTimerRef.current = null;
        }
    };

    useEffect(() => {
        const storedToken = localStorage.getItem('token');
        const storedUser = localStorage.getItem('user');
        const storedResetRequired = localStorage.getItem('resetRequired');

        if (storedToken && storedUser) {
            const payload = decodeToken(storedToken);
            if (payload?.exp && payload.exp * 1000 < Date.now()) {
                localStorage.removeItem('token');
                localStorage.removeItem('user');
                localStorage.removeItem('resetRequired');
                return;
            }
            try {
                const parsedUser: User = JSON.parse(storedUser);
                setUser(parsedUser);
                setResetRequired(storedResetRequired === 'true');
                scheduleAutoLogout(storedToken);
                // Refresh profile in background to hydrate new fields (admissionYear, mentor_name, hod_name)
                UserService.getProfile().then((freshProfile) => {
                    if (freshProfile) {
                        const refreshedUser: User = { ...parsedUser, ...freshProfile };
                        setUser(refreshedUser);
                        localStorage.setItem('user', JSON.stringify(refreshedUser));
                    }
                }).catch(() => { /* silent fail - old data still works */ });
            } catch {
                localStorage.removeItem('user');
                localStorage.removeItem('resetRequired');
            }
        }
    }, []);

    const handleUpdateUser = (updatedUser: User) => {
        setUser(updatedUser);
        localStorage.setItem('user', JSON.stringify(updatedUser));
    };

    const handleLogin = (loggedInUser: User, requireReset?: boolean) => {
        if (requireReset) {
            // Keep user but don't set as fully logged in for Dashboard? 
            // Or set user but redirect to reset?
            setUser(loggedInUser);
            setResetRequired(true);
            localStorage.setItem('user', JSON.stringify(loggedInUser));
            localStorage.setItem('resetRequired', 'true');
        } else {
            setUser(loggedInUser);
            setResetRequired(false);
            localStorage.setItem('user', JSON.stringify(loggedInUser));
            localStorage.setItem('resetRequired', 'false');
        }
        scheduleAutoLogout(localStorage.getItem('token'));
    };

    const handleLogout = () => {
        setUser(null);
        setResetRequired(false);
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        localStorage.removeItem('resetRequired');
        clearAutoLogout();
    };

    const handleResetComplete = () => {
        setResetRequired(false);
        localStorage.setItem('resetRequired', 'false');
        // Maybe force relogin or just let them in?
        // For now, let them in.
        // But ideally we might want them to login again with new password to get new token if token claimed 'resetRequired'.
        // But our token doesn't encode "resetRequired", the API response did.
        // So assuming token is valid for session.
    };

    return (
        <Routes>
            <Route path="/login" element={
                !user ? <Login onLogin={handleLogin} /> : (
                    resetRequired ? <Navigate to="/reset-password" /> : <Navigate to="/" />
                )
            } />

            <Route path="/reset-password" element={
                user && resetRequired ? (
                    <ResetPassword userId={user.id} onComplete={handleResetComplete} />
                ) : (
                    <Navigate to={user ? "/" : "/login"} />
                )
            } />

            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/verify-otp" element={<VerifyOTP />} />
            <Route path="/reset-password-otp" element={<ResetPasswordOTP />} />

            <Route
                path="/"
                element={
                    user && !resetRequired ? (
                        <Dashboard user={user} onLogout={handleLogout} onUpdateUser={handleUpdateUser} />
                    ) : (
                        <LandingPage />
                    )
                }
            />

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/login" />} />
        </Routes>
    );
};

export default App;