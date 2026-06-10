import { UserRole, Competency } from './types';

export const TENANT_ID = "MED_COLLEGE_001";

// Mock NMC Competencies (Subset)
export const COMPETENCY_MASTER: Competency[] = [
  { code: 'IM1.1', description: 'Describe the pathophysiology of fever', department: 'General Medicine', year: 2, domain: 'K' },
  { code: 'IM2.4', description: 'Perform a systematic examination of the cardiovascular system', department: 'General Medicine', year: 2, domain: 'S' },
  { code: 'SU1.2', description: 'Demonstrate aseptic techniques in OT', department: 'General Surgery', year: 2, domain: 'S' },
  { code: 'OG12.1', description: 'Observe normal delivery', department: 'OBGYN', year: 3, domain: 'S' },
  { code: 'PE4.3', description: 'Assess growth and development in a child', department: 'Pediatrics', year: 3, domain: 'S' }
];

// Mock Users for Demo
export const MOCK_USERS = [
  { id: 'S001', name: 'Rohan Sharma', role: UserRole.STUDENT, department: 'MBBS-2021', tenantId: TENANT_ID, email: 'student@med.edu' },
  { id: 'F001', name: 'Dr. Aditi Gupta', role: UserRole.FACULTY, department: 'General Medicine', tenantId: TENANT_ID, email: 'faculty@med.edu' },
  { id: 'H001', name: 'Dr. Rajesh Kumar', role: UserRole.HOD, department: 'General Medicine', tenantId: TENANT_ID, email: 'hod@med.edu' },
  { id: 'ADM1', name: 'System Admin', role: UserRole.ADMIN, department: 'IT', tenantId: TENANT_ID, email: 'admin@med.edu' },
];

export const ACTIVITY_TYPES = [
  'Early Clinical Exposure',
  'Self-Directed Learning',
  'AETCOM',
  'Attendance',
  'Internal Assessment',
  'Case Presentation',
  'Guest Lectures',
  'Teaching Activity',
  'BCBR',
  'CME',
  'Workshop',
  'Ethical Good Clinical Practices'
];

export const LOG_TYPES = ['LOG', 'SYNOPSIS', 'THESIS'];
