
export enum UserRole {
  STUDENT = 'STUDENT',
  FACULTY = 'FACULTY',
  HOD = 'HOD',
  ADMIN = 'ADMIN',
  NON_TEACHING = 'NON_TEACHING',
  TUTOR = 'TUTOR',
  ACADEMIC_OFFICE = 'ACADEMIC_OFFICE'
}

export type AppView = 'DASHBOARD' | 'LOGBOOK' | 'COMPETENCY' | 'USERS' | 'ADMIN_PANEL' | 'STUDENTS' | 'DEPARTMENTS' | 'DOWNLOADS' | 'ADD_STUDENTS' | 'PROFILE' | 'PERSONAL_DETAILS' | 'ATTENDANCE_LEAVE' | 'ALUMNI' | 'SUBJECTS' | 'FACULTY_MANAGEMENT' | 'STUDENT_MANAGEMENT' | 'NON_TEACHING_MANAGEMENT' | 'FACULTY_LIST' | 'STUDENT_LIST' | 'NON_TEACHING_LIST' | 'BATCH_MANAGEMENT' | 'LOGBOOK_STRUCTURE' | 'FEEDBACK' | 'TRAINER_FEEDBACK' | 'REPORTS' | 'RESEARCH' | 'ACADEMIC' | 'CLINICAL_EXPERIENCE' | 'AETCOM' | 'ACHIEVEMENTS' | 'FORMATIVE' | 'STUDENT_FEEDBACK_LOG';

export type DashboardMode = 'DEPARTMENT' | 'FACULTY';


export enum LogStatus {
  DRAFT = 'DRAFT',
  PENDING_FACULTY = 'PENDING_FACULTY',
  PENDING_HOD = 'PENDING_HOD', // If faculty rejects or escalates
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED'
}

export enum ActivityType {
  ECE = 'Early Clinical Exposure',
  SDL = 'Self-Directed Learning, Seminars, Projects, Quizzes',
  AETCOM = 'AETCOM Module – 1.1 and 1.5',
  ATTENDANCE = 'Attendance Records',
  ASSESSMENT = 'Records of Internal Assessment',
  CASE_PRESENTATION = 'Case Presentation',
  GUEST_LECTURES = 'Guest Lectures',
  TEACHING_ACTIVITY = 'Teaching Activity',
  BCBR = 'BCBR',
  CME = 'CME',
  WORKSHOP = 'Workshop',
  ETHICAL_CLINICAL_PRACTICES = 'Ethical Good Clinical Practices'
}

export enum ActivityCategory {
  GENERIC = 'GENERIC',
  ROTATION = 'ROTATION',
  THESIS = 'THESIS',
  SYLLABUS = 'SYLLABUS',
  APPRAISAL = 'APPRAISAL'
}

export enum NotificationType {
  INFO = 'INFO',
  SUCCESS = 'SUCCESS',
  WARNING = 'WARNING',
  ALERT = 'ALERT'
}

export interface User {
  id: string;
  organization_id: number;
  name: string;
  email: string;
  role: UserRole;
  status: 'ACTIVE' | 'INVITED' | 'SUSPENDED' | 'INACTIVE' | 'DELETED';
  is_password_changed: boolean;
  created_at: string;
  department?: string; // Fetched from relationship
  departmentId?: number; // Fetched from relationship
  organizationName?: string;
  mentor_name?: string;
  batch?: string;
  hod_name?: string;
  admissionYear?: string;
  gender?: 'Male' | 'Female' | 'Other';
  designation?: string;
  student_id?: string; // Student ID for students
}

export interface Competency {
  code: string; // e.g., IM1.1
  description: string;
  department: string;
  year: number; // MBBS Year (1, 2, 3, 4)
  domain: 'K' | 'S' | 'A' | 'C'; // Knowledge, Skill, Attitude, Communication
}

export interface AuditLog {
  id: string;
  action: string;
  entityId: string;
  entityType: 'LOG' | 'USER' | 'COMPETENCY';
  actorId: string;
  actorName: string;
  actorRole: UserRole;
  timestamp: string;
  details: string; // "Changed status from PENDING to APPROVED"
}

export interface LogEntry {
  id: string;
  logType?: 'LOG' | 'SYNOPSIS' | 'THESIS' | string;
  studentId: string;
  studentName: string;
  studentEmail?: string;
  studentBatch?: string;
  studentDepartment?: string;
  department: string;
  departmentId?: number;
  subjectId?: number;
  subjectName?: string;
  competencyId?: number;
  competencyName?: string;
  competencyCode?: string;
  title: string;
  topic?: string;
  setting?: string;
  correlation?: string;
  date: string;
  startDate?: string;
  endDate?: string;
  durationMinutes: number;
  achievementType?: string;
  forum?: string;
  caseDescription: string;
  status: LogStatus;
  facultyId?: string;
  facultyName?: string;
  faculty_name?: string;
  facultyRemarks?: string;
  faculty_remarks?: string;
  submissionDate: string;
  approvalDate?: string;
  evidenceUrl?: string;
  // Added fields for Health Camp activity
  duration?: string;
  location?: string;
  tenantId: string;
  sectionId?: number;
  sectionName?: string;
  section_id?: number | string;
  activityId?: number;
  activityName?: string;
  activity_id?: number | string;
  moderator?: string;
  feedback?: string;
  attendees?: string;
  guestName?: string;
  guestDetails?: string;
  attendedBy?: string;
  moderatorName?: string;
  moderator_name?: string;
  moderatorId?: string;
  moderator_id?: string;
  presented_attended?: string;
  patient_id?: string;
  patientId?: string;
  certificate_path?: string;
  workshopType?: string;
  meetingType?: string;
  rotationDepartment?: string;
  rotation_department?: string;
  hospitalName?: string;
  hospital_name?: string;
  evidence_url?: string;
  patientName?: string;
  patient_name?: string;
  ageGender?: string;
  patient_age_gender?: string;
  procedureInvestigation?: string;
  procedure_investigation?: string;
  clinicalRole?: 'Observed' | 'Assisted' | 'Performed' | string;
  role?: string;
  remarks?: string;
  otherModeratorName?: string;
  otherModeratorEmail?: string;
  entrySource?: string;
  entry_source?: string;
  category?: string;
  score?: string;
  examNumber?: string;
  exam_number?: string;
  updatedAt?: string;
  updated_at?: string;
}

export interface AnalyticsSummary {
  totalLogs: number;
  pendingValidation: number;
  completionPercentage: number;
  riskAlerts: number;
}

export interface Notification {
  id: string;
  recipientId?: string;
  recipientRole?: UserRole; // Broadcast to role
  message: string;
  type: NotificationType;
  isRead: boolean;
  timestamp: string;
  actionLink?: string;
}
