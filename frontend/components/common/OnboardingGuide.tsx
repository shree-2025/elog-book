import React, { useState, useEffect } from 'react';
import { UserRole, User } from '../../types';
import { X, ArrowRight, BookOpen, CheckCircle, Shield, ClipboardList, AlertTriangle } from 'lucide-react';

interface OnboardingProps {
  user: User;
}

const TOUR_DATA: Partial<Record<UserRole, { title: string, content: string, icon: any }[]>> = {
  [UserRole.STUDENT]: [
    { 
      title: "Welcome to your Digital Logbook", 
      content: "This is your official NMC-compliant CBME logbook. All your clinical activities, procedures, and seminars must be recorded here.", 
      icon: BookOpen 
    },
    { 
      title: "Creating Logs", 
      content: "Click the 'New Entry' button on your dashboard to log a new activity. You must select the correct Competency Code from the NMC list.", 
      icon: ClipboardList 
    },
    { 
      title: "Validation Process", 
      content: "Once submitted, your log goes to the Faculty for approval. You will be notified instantly when it is Approved or Rejected.", 
      icon: CheckCircle 
    }
  ],
  [UserRole.FACULTY]: [
    { 
      title: "Faculty Validation Portal", 
      content: "Welcome, Professor. This dashboard allows you to validate student logs in real-time.", 
      icon: Shield 
    },
    { 
      title: "Review Queue", 
      content: "Logs pending your action appear in the main table. Click 'Review' to see details and provide feedback.", 
      icon: ClipboardList 
    },
    { 
      title: "AI Quality Check", 
      content: "Use the built-in AI assistant to verify if the student's description matches the required competency level before approving.", 
      icon: CheckCircle 
    }
  ],
  [UserRole.HOD]: [
    { 
      title: "Department Compliance", 
      content: "Monitor your department's adherence to CBME guidelines. You have oversight on all student logs and faculty approvals.", 
      icon: Shield 
    },
    { 
      title: "Risk Alerts", 
      content: "The dashboard highlights students who are lagging behind in required competencies.", 
      icon: AlertTriangle 
    }
  ],
  [UserRole.ADMIN]: [
    { 
      title: "Admin Oversight", 
      content: "View institutional compliance metrics. Track Departmental performance and export logs for NMC inspections.", 
      icon: BookOpen 
    },
    { 
      title: "System Management", 
      content: "Manage users and institutional configurations.", 
      icon: Shield 
    }
  ]
};

export const OnboardingGuide: React.FC<OnboardingProps> = ({ user }) => {
  const [step, setStep] = useState(0);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // Check local storage if user has seen onboarding
    const hasSeen = localStorage.getItem(`onboarding_seen_${user.role}`);
    if (!hasSeen) {
      setIsVisible(true);
    }
  }, [user]);

  const handleNext = () => {
    const steps = TOUR_DATA[user.role] || [];
    if (step < steps.length - 1) {
      setStep(step + 1);
    } else {
      handleClose();
    }
  };

  const handleClose = () => {
    setIsVisible(false);
    localStorage.setItem(`onboarding_seen_${user.role}`, 'true');
  };

  const steps = TOUR_DATA[user.role];

  if (!isVisible || !steps || steps.length === 0) return null;

  const currentStepData = steps[step];
  const StepIcon = currentStepData.icon;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-8 relative overflow-hidden">
        {/* Background Decorative Blob */}
        <div className="absolute -top-10 -right-10 w-32 h-32 bg-blue-50 rounded-full blur-2xl"></div>
        
        <button 
          onClick={handleClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors"
        >
          <X size={20} />
        </button>

        <div className="relative">
          <div className="w-14 h-14 bg-blue-100 rounded-xl flex items-center justify-center mb-6 text-blue-600">
            <StepIcon size={28} />
          </div>

          <h2 className="text-2xl font-bold text-gray-900 mb-3">
            {currentStepData.title}
          </h2>
          
          <p className="text-gray-600 leading-relaxed mb-8">
            {currentStepData.content}
          </p>

          <div className="flex items-center justify-between">
            <div className="flex gap-1.5">
              {steps.map((_, idx) => (
                <div 
                  key={idx} 
                  className={`h-1.5 rounded-full transition-all duration-300 ${idx === step ? 'w-6 bg-blue-600' : 'w-1.5 bg-gray-200'}`} 
                />
              ))}
            </div>

            <button 
              onClick={handleNext}
              className="flex items-center gap-2 bg-blue-600 text-white px-6 py-2.5 rounded-full font-medium hover:bg-blue-700 transition-all hover:pr-4 group"
            >
              {step === steps.length - 1 ? 'Get Started' : 'Next'}
              <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};