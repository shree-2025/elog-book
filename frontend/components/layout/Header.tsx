import React from 'react';
import { User, UserRole, AppView } from '../../types';
import { NotificationCenter } from '../common/NotificationCenter';

import { User as UserIcon, LogOut } from 'lucide-react';
import { OrganizationService } from '../../services/organizationService';

interface HeaderProps {
  user: User;
  isCollapsed: boolean;
  onNavigate?: (view: AppView) => void;
  onLogout: () => void;
  dashboardMode?: 'DEPARTMENT' | 'FACULTY';
  onToggleMode?: (mode: 'DEPARTMENT' | 'FACULTY') => void;
}

export const Header: React.FC<HeaderProps> = ({ user, isCollapsed, onNavigate, onLogout, dashboardMode, onToggleMode }) => {
  const [orgData, setOrgData] = React.useState<any>(null);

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
  }, []);

  return (
    <header className={`sticky top-0 z-20 bg-white/95 backdrop-blur-md border-b border-surface-200 py-3 pr-8 flex justify-between items-center shadow-sm transition-all duration-500 ease-[cubic-bezier(0.25,0.8,0.25,1)] ${isCollapsed ? 'pl-28' : 'pl-80'}`}>
      <div className="flex-1 flex items-center gap-6">
        <div className="flex flex-col">
          {orgData?.name && (
            <span className="text-[10px] font-bold text-brand-600 uppercase tracking-widest">
              {orgData.name}
            </span>
          )}
        </div>

        {/* Role Toggle for HOD */}
        {user.role === UserRole.HOD && onToggleMode && (
          <div className="flex items-center gap-2 ml-4">
            <div className="bg-surface-100 p-1 rounded-xl border border-surface-200 flex items-center gap-1">
              <button
                onClick={() => onToggleMode('DEPARTMENT')}
                className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all duration-300 ${
                  dashboardMode === 'DEPARTMENT'
                    ? 'bg-brand-600 text-white shadow-md'
                    : 'text-gray-500 hover:text-brand-600'
                }`}
              >
                Department
              </button>
              <button
                onClick={() => onToggleMode('FACULTY')}
                className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all duration-300 ${
                  dashboardMode === 'FACULTY'
                    ? 'bg-brand-600 text-white shadow-md'
                    : 'text-gray-500 hover:text-brand-600'
                }`}
              >
                Faculty
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="flex items-center gap-6">
        <div className="flex items-center gap-4">
          <NotificationCenter user={user} />
          
          <div className="h-8 w-[1px] bg-surface-200 mx-1"></div>

          {/* User Profile Info */}
          <div className="flex items-center gap-3 pl-2">
            <div className="flex flex-col items-end text-right">
              <span className="text-sm font-bold text-gray-900 leading-tight">{user.name}</span>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="text-[10px] font-semibold text-brand-600 uppercase tracking-wider bg-brand-50 px-2 py-0.5 rounded-md">
                  {(user.role === UserRole.HOD ? (user.designation ? `HOD & ${user.designation}` : 'HOD') : (user.designation || user.role)).replace('_', ' ')}
                </span>
                {user.department && (
                  <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wide border-l border-gray-200 pl-2">
                    {user.department}
                  </span>
                )}
              </div>
            </div>
            
            <button
              onClick={() => onNavigate?.('PROFILE')}
              className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-600 to-brand-500 flex items-center justify-center text-sm font-bold text-white shadow-lg shadow-brand-200/50 hover:scale-110 transition-all duration-300 border border-white/20 active:scale-95 group"
              title="View Profile"
            >
              {user.name.charAt(0)}
            </button>

            <button
              onClick={onLogout}
              className="p-2.5 rounded-xl bg-surface-50 text-gray-500 hover:bg-red-50 hover:text-red-600 transition-all duration-300 border border-surface-200 hover:border-red-200 group active:scale-95"
              title="Sign Out"
            >
              <LogOut className="w-5 h-5 transition-transform duration-300 group-hover:-translate-x-0.5" />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};