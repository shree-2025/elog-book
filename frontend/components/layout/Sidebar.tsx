import React from 'react';
import { User, UserRole, AppView } from '../../types';
import {
  LayoutDashboard, FileText,
  ChevronLeft, ChevronRight, Users, Building2, GraduationCap,
  Book, ChevronDown, Calendar, Settings, CheckCircle2, User as UserIcon, Eye, MessageSquare, Microscope, Trophy, Stethoscope
} from 'lucide-react';
import { OrganizationService } from '../../services/organizationService';
import { LogbookStructureService, LogSection } from '../../services/logbookStructureService';
import { LogService } from '../../services/logService';
import { LogStatus } from '../../types';

interface SidebarProps {
  user: User;
  onLogout: () => void;
  isCollapsed: boolean;
  toggleSidebar: () => void;
  currentView: AppView;
  onNavigate: (view: AppView) => void;
  onSelectSection?: (id: number | null) => void;
  activeLogbookSection?: number | null;
  dashboardMode?: 'DEPARTMENT' | 'FACULTY';
}

export const Sidebar: React.FC<SidebarProps> = ({ user, isCollapsed, toggleSidebar, currentView, onNavigate, onSelectSection, activeLogbookSection, dashboardMode }) => {
  const [orgData, setOrgData] = React.useState<any>(null);
  const [isManagementOpen, setIsManagementOpen] = React.useState(false);
  const [isLogbookOpen, setIsLogbookOpen] = React.useState(true);
  const [sections, setSections] = React.useState<LogSection[]>([]);
  const [logs, setLogs] = React.useState<any[]>([]);
  const [loadingSections, setLoadingSections] = React.useState(false);

  React.useEffect(() => {
    const fetchOrg = async () => {
      try {
        const data = await OrganizationService.getOrganization();
        setOrgData(data);
      } catch (error) {
        console.error('Failed to fetch organization data:', error);
      }
    };
    fetchOrg();

    // Listen for organization updates to refresh the logo online
    window.addEventListener('organizationUpdated', fetchOrg);
    return () => window.removeEventListener('organizationUpdated', fetchOrg);
  }, []);

  React.useEffect(() => {
    const fetchSections = async () => {
      if (user.role === UserRole.STUDENT) {
        setLoadingSections(true);
        try {
          // Fallback to batchId 1 if not present, consistent with StudentDashboard.tsx
          const deptId = user.departmentId || (user as any).department_id;
          if (deptId) {
            const data = await LogbookStructureService.getStructure(deptId);
            setSections(data);

            // Also fetch logs to determine section status
            const logsData = await LogService.getLogs(user);
            setLogs(logsData);
          }
        } catch (error) {
          console.error('Failed to fetch sections:', error);
        } finally {
          setLoadingSections(false);
        }
      }
    };
    fetchSections();
  }, [user]);

  return (
    <aside
      className={`fixed left-4 top-4 bottom-4 z-50 flex flex-col
      bg-brand-950/95 backdrop-blur-2xl border border-white/10 shadow-2xl rounded-3xl
      transition-all duration-500 ease-[cubic-bezier(0.25,0.8,0.25,1)]
      ${isCollapsed ? 'w-20' : 'w-64'}
      `}
    >
      {/* Sidebar Header */}
      <div className="h-24 flex items-center px-4 relative shrink-0">
        <div className={`flex items-center gap-3 w-full transition-all duration-500 ${isCollapsed ? 'justify-center' : 'justify-start px-2'}`}>
          {orgData?.logo_url ? (
            <img
              src={`${(import.meta.env.VITE_API_URL || 'http://localhost:5002/api').replace('/api', '')}${orgData.logo_url}`}
              alt={orgData.name || "College Logo"}
              className={`transition-all duration-500 ${isCollapsed ? 'h-10' : 'h-12'} w-auto object-contain rounded-lg`}
            />
          ) : (
            <img
              src="/assets/logo-dark.svg"
              alt="eLogbook"
              className={`transition-all duration-500 ${isCollapsed ? 'h-10' : 'h-12'} w-auto object-contain`}
            />
          )}
        </div>

        {/* Toggle Button - Floating Bubble Style */}
        <button
          onClick={toggleSidebar}
          className={`absolute -right-4 top-1/2 -translate-y-1/2 bg-white text-brand-900 p-1.5 rounded-full shadow-lg border-2 border-brand-50 hover:scale-110 transition-transform z-50 flex`}
        >
          {isCollapsed ? <ChevronRight size={16} strokeWidth={3} /> : <ChevronLeft size={16} strokeWidth={3} />}
        </button>
      </div>

      {/* Navigation Links */}
      <nav
        className={`flex-1 py-3 space-y-2 overflow-y-auto overflow-x-visible ${isCollapsed ? 'px-0 items-center flex flex-col' : 'px-3'}`}
      >
        {/* Hide Scrollbar but keep functionality */}
        <style>{`
          nav {
            scrollbar-width: none; /* Firefox */
            -ms-overflow-style: none;  /* IE 10+ */
          }
          nav::-webkit-scrollbar { 
            display: none; /* Chrome/Safari */
            width: 0px;
            background: transparent; 
          }
        `}</style>

        {!isCollapsed && (
          <div className="px-4 pb-2 text-[9px] font-bold text-brand-400/60 uppercase tracking-[0.2em] animate-fade-in">
            MENU
          </div>
        )}

        {(user.role === UserRole.ADMIN) && (
          <NavItem
            icon={<LayoutDashboard size={18} />}
            label="Admin Dashboard"
            active={currentView === 'ADMIN_PANEL'}
            collapsed={isCollapsed}
            onClick={() => onNavigate('ADMIN_PANEL')}
          />
        )}

        {(user.role === UserRole.ADMIN) && (
          <NavItem
            icon={<Building2 size={18} />}
            label="Departments"
            active={currentView === 'DEPARTMENTS'}
            collapsed={isCollapsed}
            onClick={() => onNavigate('DEPARTMENTS')}
          />
        )}

        {(user.role === UserRole.ADMIN) && (
          <NavDropdown
            icon={<Users size={18} />}
            label="User Management"
            isOpen={isManagementOpen}
            toggle={() => setIsManagementOpen(!isManagementOpen)}
            collapsed={isCollapsed}
          >
            <NavSubItem
              label="Faculty Management"
              active={currentView === 'FACULTY_MANAGEMENT'}
              onClick={() => onNavigate('FACULTY_MANAGEMENT')}
            />
            <NavSubItem
              label="Student Management"
              active={currentView === 'STUDENT_MANAGEMENT'}
              onClick={() => onNavigate('STUDENT_MANAGEMENT')}
            />
            <NavSubItem
              label="Non Teaching"
              active={currentView === 'NON_TEACHING_MANAGEMENT'}
              onClick={() => onNavigate('NON_TEACHING_MANAGEMENT')}
            />
          </NavDropdown>
        )}

        {(user.role === UserRole.ADMIN) && (
          <NavItem
            icon={<Calendar size={18} />}
            label="Batch Management"
            active={currentView === 'BATCH_MANAGEMENT'}
            collapsed={isCollapsed}
            onClick={() => onNavigate('BATCH_MANAGEMENT')}
          />
        )}

        {(user.role === UserRole.ADMIN) && (
          <NavItem
            icon={<FileText size={18} />}
            label="Reports"
            active={currentView === 'REPORTS'}
            collapsed={isCollapsed}
            onClick={() => onNavigate('REPORTS')}
          />
        )}

        {(user.role === UserRole.STUDENT || (user.role === UserRole.FACULTY) || (user.role === UserRole.HOD)) && (
          <>
            <NavItem
              icon={<LayoutDashboard size={18} />}
              label={user.role === UserRole.HOD ? (dashboardMode === 'FACULTY' ? 'Faculty Dashboard' : 'Dept. Dashboard') : 'Dashboard'}
              active={currentView === 'DASHBOARD'}
              collapsed={isCollapsed}
              onClick={() => onNavigate('DASHBOARD')}
            />
          </>
        )}






        {((user.role === UserRole.HOD && dashboardMode === 'DEPARTMENT') || user.role === UserRole.NON_TEACHING) && (
          <NavItem
            icon={<Settings size={18} />}
            label="Logbook Config"
            active={currentView === 'LOGBOOK_STRUCTURE'}
            collapsed={isCollapsed}
            onClick={() => onNavigate('LOGBOOK_STRUCTURE')}
          />
        )}

        {user.role === UserRole.HOD && dashboardMode === 'DEPARTMENT' && (
          <>
            <NavItem
              icon={<Users size={18} />}
              label="Faculty List"
              active={currentView === 'FACULTY_LIST'}
              collapsed={isCollapsed}
              onClick={() => onNavigate('FACULTY_LIST')}
            />
            <NavItem
              icon={<GraduationCap size={18} />}
              label="Student List"
              active={currentView === 'STUDENT_LIST'}
              collapsed={isCollapsed}
              onClick={() => onNavigate('STUDENT_LIST')}
            />
            <NavItem
              icon={<UserIcon size={18} />}
              label="Non Teaching List"
              active={currentView === 'NON_TEACHING_LIST'}
              collapsed={isCollapsed}
              onClick={() => onNavigate('NON_TEACHING_LIST')}
            />
          </>
        )}

        {(user.role === UserRole.FACULTY || (user.role === UserRole.HOD && dashboardMode === 'FACULTY')) && (
          <NavItem
            icon={<FileText size={18} />}
            label="Logbook Entries"
            active={currentView === 'LOGBOOK'}
            collapsed={isCollapsed}
            onClick={() => onNavigate('LOGBOOK')}
          />
        )}

        {user.role === UserRole.STUDENT && (
          <div className="space-y-1">
            {!isCollapsed && (
              <div
                onClick={() => setIsLogbookOpen(!isLogbookOpen)}
                className="px-4 pt-4 pb-2 text-[9px] font-bold text-brand-400/60 uppercase tracking-[0.2em] animate-fade-in border-t border-white/5 mt-2 flex items-center justify-between cursor-pointer group hover:text-brand-300 transition-colors"
              >
                <span>LOGBOOK SECTIONS</span>
                <ChevronDown size={12} className={`transition-transform duration-300 ${isLogbookOpen ? 'rotate-180' : ''}`} />
              </div>
            )}

            {/* 1. Personal Details Form (Visible to all students, as requested) */}
            {(isLogbookOpen || isCollapsed) && (
              <NavItem
                icon={<Building2 size={18} />}
                label="Personal Details"
                active={currentView === 'PERSONAL_DETAILS'}
                collapsed={isCollapsed}
                onClick={() => onNavigate('PERSONAL_DETAILS')}
                status="none"
              />
            )}





            {/* 2. Dynamic Sections (Visible based on toggle) */}
            {(isLogbookOpen || isCollapsed) && sections
              .filter(section => {
                if (user.role === UserRole.STUDENT) {
                  const name = section.name.toLowerCase();
                  return name !== 'orientation phase' &&
                    name !== 'orientation' &&
                    name !== 'feedback';
                }
                return true;
              })
              .sort((a, b) => (a.display_order || 0) - (b.display_order || 0))
              .map((section) => {
                const sectionLogs = logs.filter(l => l.sectionId === section.id);
                const isComplete = sectionLogs.some(l => l.status === LogStatus.APPROVED);
                const hasLogs = sectionLogs.length > 0;

                const getSectionIcon = (name: string) => {
                  const n = name.toLowerCase();
                  if (n.includes('research') || n.includes('thesis')) return <Microscope size={18} />;
                  if (n.includes('academic')) return <GraduationCap size={18} />;
                  if (n.includes('clinical') || n.includes('practical')) return <Stethoscope size={18} />;
                  if (n.includes('achievement')) return <Trophy size={18} />;
                  if (n.includes('aetcom')) return <Users size={18} />;
                  if (n.includes('feedback')) return <MessageSquare size={18} />;
                  return <Book size={18} />;
                };

                return (
                  <NavItem
                    key={section.id}
                    icon={getSectionIcon(section.name)}
                    label={section.name}
                    status={isComplete ? 'complete' : (hasLogs ? 'incomplete' : 'none')}
                    active={activeLogbookSection === section.id && (currentView === 'LOGBOOK' || currentView === 'ACADEMIC' || currentView === 'CLINICAL_EXPERIENCE' || currentView === 'ACHIEVEMENTS' || currentView === 'AETCOM' || currentView === 'FORMATIVE' || currentView === 'RESEARCH')}
                    collapsed={isCollapsed}
                    onClick={() => {
                      const name = section.name.toLowerCase();
                      if (name.includes('academic')) {
                        onNavigate('ACADEMIC');
                      } else if (name.includes('clinical') || name.includes('practical')) {
                        onNavigate('CLINICAL_EXPERIENCE');
                      } else if (name.includes('achievement')) {
                        onNavigate('ACHIEVEMENTS');
                      } else if (name.includes('aetcom')) {
                        onNavigate('AETCOM');
                      } else if (name.includes('formative')) {
                        onNavigate('FORMATIVE');
                      } else if (name.includes('research') || name.includes('thesis')) {
                        onNavigate('RESEARCH');
                      } else if (name.includes('feedback')) {
                        onNavigate('STUDENT_FEEDBACK_LOG');
                      } else {
                        onNavigate('LOGBOOK');
                      }
                      if (onSelectSection) onSelectSection(section.id);
                    }}
                  />
                );
              })}

            {(isLogbookOpen || isCollapsed) && (
              <NavItem
                icon={<MessageSquare size={18} />}
                label="Feedback"
                active={currentView === 'FEEDBACK' || currentView === 'STUDENT_FEEDBACK_LOG' || currentView === 'TRAINER_FEEDBACK'}
                collapsed={isCollapsed}
                onClick={() => onNavigate('FEEDBACK')}
                status="none"
              />
            )}

        {/* 3. Feedback and Preview (Visible after sections) */}
        {(isLogbookOpen || isCollapsed) && (
          <>
                <NavItem
                  icon={<Eye size={20} />}
                  label="Logbook Preview"
                  active={currentView === 'DOWNLOADS'}
                  collapsed={isCollapsed}
                  onClick={() => onNavigate('DOWNLOADS')}
                  status="none"
                />
              </>
            )}
          </div>
        )}

        {(user.role === UserRole.FACULTY || (user.role === UserRole.HOD && dashboardMode === 'FACULTY')) && (
          <NavItem
            icon={<Users size={20} />}
            label="My Students"
            active={currentView === 'STUDENTS'}
            collapsed={isCollapsed}
            onClick={() => onNavigate('STUDENTS')}
          />
        )}

        {user.role === UserRole.STUDENT && sections.length === 0 && !loadingSections && (
          <NavItem
            icon={<Eye size={20} />}
            label="Logbook Preview"
            active={currentView === 'DOWNLOADS'}
            collapsed={isCollapsed}
            onClick={() => onNavigate('DOWNLOADS')}
          />
        )}



        {user.role === UserRole.ADMIN && (
          <NavItem
            icon={<GraduationCap size={20} />}
            label="Alumni"
            active={currentView === 'ALUMNI'}
            collapsed={isCollapsed}
            onClick={() => onNavigate('ALUMNI')}
          />
        )}


      </nav>

      {/* Footer Branding */}
      <div className="p-4 shrink-0 mx-2 mb-2">
        {!isCollapsed && (
          <p className="text-center text-[9px] uppercase tracking-[0.2em] text-brand-400/50">
            Elogbook -Product by{' '}
            <a
              href="https://ctronicsinfotech.in"
              target="_blank"
              rel="noreferrer"
              className="text-white hover:text-brand-200 underline-offset-4"
            >
              ctronicsinfotech.in
            </a>
          </p>
        )}
      </div>
    </aside>
  );
};

const NavItem: React.FC<{
  icon: React.ReactNode,
  label: string,
  active: boolean,
  collapsed: boolean,
  onClick: () => void,
  status?: 'complete' | 'incomplete' | 'none'
}> = ({
  icon,
  label,
  active = false,
  collapsed,
  onClick,
  status = 'none'
}) => (
    <div
      onClick={onClick}
      className={`
      relative flex items-center 
      ${collapsed ? 'justify-center w-11 h-11 mx-auto' : 'px-3 py-2.5 mx-2'} 
      rounded-2xl cursor-pointer group 
      transition-all duration-300 ease-[cubic-bezier(0.25,0.8,0.25,1)]
      ${active
          ? 'bg-gradient-to-r from-brand-600 to-brand-500 text-white shadow-lg shadow-brand-900/40 scale-100'
          : 'text-brand-300 hover:bg-white/10 hover:text-white hover:shadow-lg hover:shadow-brand-900/20'
        }
    `}
    >
      {/* Mac Dock Animation: Icon scales up significantly on hover */}
      <div className={`flex-shrink-0 transition-all duration-300 ease-spring group-hover:scale-125 ${active ? 'scale-105' : ''}`}>
        {icon}
      </div>

      {/* Label with slide-in animation */}
      <div className={`overflow-hidden transition-all duration-500 ease-[cubic-bezier(0.25,0.8,0.25,1)] flex items-center justify-between flex-1 ${collapsed ? 'w-0 opacity-0 absolute whitespace-nowrap' : 'w-auto opacity-100 ml-4'}`}>
        <span className={`text-[12px] tracking-wide leading-snug ${active ? 'font-semibold' : 'font-medium'} ${!collapsed ? 'whitespace-normal break-words pr-2' : ''}`}>
          {label}
        </span>

        {status !== 'none' && !collapsed && (
          <span className="ml-2 flex-shrink-0">
            {status === 'complete' ? (
              <CheckCircle2 size={14} className="text-emerald-400" />
            ) : (
              <div className="w-2 h-2 rounded-full bg-brand-400 animate-pulse shadow-[0_0_8px_rgba(147,197,253,0.8)]" />
            )}
          </span>
        )}
      </div>

      {/* Hover "Glow" indicator for active state */}
      {active && !collapsed && (
        <div className="absolute right-3 w-1.5 h-1.5 bg-white rounded-full shadow-[0_0_8px_rgba(255,255,255,0.8)] animate-pulse"></div>
      )}

      {/* Tooltip for collapsed state - Mac Style */}
      {collapsed && (
        <div className="absolute left-16 top-1/2 -translate-y-1/2 px-3 py-1.5 bg-gray-900/90 backdrop-blur-md text-white text-xs font-semibold rounded-lg opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all duration-200 pointer-events-none whitespace-nowrap z-[60] shadow-xl border border-white/10">
          {label}
        </div>
      )}
    </div>
  );

const NavDropdown = ({
  icon,
  label,
  isOpen,
  toggle,
  collapsed,
  children
}: {
  icon: React.ReactNode,
  label: string,
  isOpen: boolean,
  toggle: () => void,
  collapsed: boolean,
  children: React.ReactNode
}) => {
  return (
    <div className={`space-y-1 ${collapsed ? '' : 'mx-2'}`}>
      <div
        onClick={toggle}
        className={`
          relative flex items-center 
          ${collapsed ? 'justify-center w-11 h-11 mx-auto' : 'px-3 py-2.5'} 
          rounded-2xl cursor-pointer group 
          transition-all duration-300 ease-[cubic-bezier(0.25,0.8,0.25,1)]
          text-brand-300 hover:bg-white/10 hover:text-white
        `}
      >
        <div className="flex-shrink-0 transition-all duration-300 group-hover:scale-110">
          {icon}
        </div>

        <div className={`overflow-hidden transition-all duration-500 flex items-center justify-between flex-1 ${collapsed ? 'w-0 opacity-0 absolute whitespace-nowrap' : 'w-auto opacity-100 ml-4'}`}>
          <span className={`text-[13px] font-medium tracking-wide leading-snug ${!collapsed ? 'whitespace-normal break-words pr-2' : ''}`}>
            {label}
          </span>
          {!collapsed && (
            <ChevronDown
              size={14}
              className={`transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`}
            />
          )}
        </div>

        {collapsed && (
          <div className="absolute left-16 top-1/2 -translate-y-1/2 px-3 py-1.5 bg-gray-900/90 backdrop-blur-md text-white text-xs font-semibold rounded-lg opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all duration-200 pointer-events-none whitespace-nowrap z-[60] shadow-xl border border-white/10">
            {label}
          </div>
        )}
      </div>

      {!collapsed && isOpen && (
        <div className="pl-10 space-y-1 animate-fade-in">
          {children}
        </div>
      )}
    </div>
  );
};

const NavSubItem = ({ label, active, onClick }: { label: string, active: boolean, onClick: () => void }) => (
  <div
    onClick={onClick}
    className={`
      px-3 py-1.5 rounded-xl cursor-pointer text-[12px] font-medium transition-all duration-200
      ${active
        ? 'text-white bg-white/10 shadow-sm'
        : 'text-brand-400 hover:text-white hover:bg-white/5'
      }
    `}
  >
    {label}
  </div>
);