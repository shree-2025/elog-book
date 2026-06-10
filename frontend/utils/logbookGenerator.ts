import { LogEntry, User } from '../types';
// @ts-ignore
import html2pdf from 'html2pdf.js';

// Helper function to map activity names to display names
const getActivityDisplayName = (name: string): string => {
    if (!name) return '';
    const lowerName = name.toLowerCase();
    if (lowerName.includes('extracurricular') || lowerName.includes('extacurricular') || lowerName.includes('extracuricular') || lowerName.includes('extacuricular') || lowerName.includes('extra-curricular')) {
        return 'Extracurricular Achievements';
    }
    if (lowerName.includes('curricular achievements') || lowerName === 'curricular' || lowerName === 'achievements') {
        return 'Curricular Achievements';
    }
    const nameMap: Record<string, string> = {
        'rotation in various departments/fields': 'Rotation Posting',
        'theory lectures attended': 'Lectures Attended',
        'theory lectures': 'Lectures Attended',
        'journal clubs attended': 'Journal Clubs',
        'journal clubs': 'Journal Clubs'
    };
    return nameMap[lowerName] || name;
};

// Helper function to get signature status display based on log status
const getSignatureStatus = (log: LogEntry | null, guideName?: string): string => {
    if (!log) return '';
    const status = log.status?.toUpperCase();
    const isLecture = log.activityName?.toLowerCase().includes('lecture') || 
                     log.activityName?.toLowerCase().includes('lectures attended') ||
                     (log as any).title?.toLowerCase().includes('lecture');

    // Determine the faculty name to display
    const facultyName = log.facultyName || log.faculty_name || log.moderatorName || log.moderator_name || guideName || 'FACULTY';

    const formatDate = (d: string | undefined | null) => {
        if (!d) return '';
        const dateObj = new Date(d);
        if (isNaN(dateObj.getTime())) return '';
        return dateObj.toLocaleDateString('en-IN', { day: '2-digit', month: '2-digit', year: '2-digit' });
    };

    if (status === 'APPROVED' || status === 'VERIFIED' || status === 'SIGNED') {
        if (isLecture) {
            return `<div style="color:#15803d; font-weight:bold; font-size:10px; text-transform:uppercase; line-height:1.2;">SIGNED</div>`;
        }
        const dateStr = formatDate(log.approvalDate || log.updatedAt || log.updated_at);
        return `
            <div style="color:#15803d; font-weight:bold; font-size:9px; text-transform:uppercase; line-height:1.2;">APPROVED BY</div>
            <div style="color:#15803d; font-weight:bold; font-size:10px; text-transform:uppercase; line-height:1.2;">${facultyName}</div>
            ${dateStr ? `<div style="color:#15803d; font-size:9px; margin-top:2px;">${dateStr}</div>` : ''}
        `;
    } else if (status === 'PENDING_FACULTY' || status === 'PENDING' || status === 'PENDING_HOD') {
        if (isLecture) {
            return `<div style="color:#d97706; font-weight:bold; font-size:10px; text-transform:uppercase; line-height:1.2;">PENDING</div>`;
        }
        return `
            <div style="color:#d97706; font-weight:bold; font-size:9px; text-transform:uppercase; line-height:1.2;">PENDING FOR</div>
            <div style="color:#d97706; font-weight:bold; font-size:10px; text-transform:uppercase; line-height:1.2;">${facultyName}</div>
        `;
    } else if (status === 'REJECTED') {
        const dateStr = formatDate(log.updatedAt || log.updated_at);
        return `
            <div style="color:#dc2626; font-weight:bold; font-size:9px; text-transform:uppercase; line-height:1.2;">REJECTED BY</div>
            <div style="color:#dc2626; font-weight:bold; font-size:10px; text-transform:uppercase; line-height:1.2;">${facultyName}</div>
            ${dateStr ? `<div style="color:#dc2626; font-size:9px; margin-top:2px;">${dateStr}</div>` : ''}
        `;
    } else if (status === 'DRAFT') {
        return '<span style="color:#6b7280; font-weight:bold; font-size:10px; text-transform:uppercase;">DRAFT</span>';
    }

    return `
        <div style="color:#d97706; font-weight:bold; font-size:9px; text-transform:uppercase; line-height:1.2;">PENDING FOR</div>
        <div style="color:#d97706; font-weight:bold; font-size:10px; text-transform:uppercase; line-height:1.2;">${facultyName}</div>
    `;
};

const AETCOM_FIXED_SKILLS = [
    { sr: 'A', text: 'Attitudes' },
    { sr: '', text: 'Interest, Motivation, Initiative' },
    { sr: '', text: 'Helpfulness, Respect for others' },
    { sr: '', text: 'Punctuality, Responsibility' },
    { sr: '', text: 'Ability to take Advice & Criticism' },
    { sr: 'B', text: 'Ethics & Values' },
    { sr: '', text: 'Trustworthiness' },
    { sr: '', text: 'Confidentiality, Taking Consent' },
    { sr: 'C', text: 'Responsiveness' },
    { sr: '', text: 'Proactiveness, Preparedness' },
    { sr: '', text: 'Prioritizing, Appropriateness' },
    { sr: '', text: 'Response to Error' },
    { sr: 'D', text: 'Communication' },
    { sr: '', text: 'Doctor-Patient' },
    { sr: '', text: 'Doctor-Caregiver' },
    { sr: '', text: 'Intradepartmental' },
    { sr: '', text: 'Interdepartmental' },
    { sr: 'E', text: 'Emotion skills' },
    { sr: '', text: 'Emotion Regulation' },
    { sr: '', text: 'Asking for help' },
    { sr: '', text: 'Active listening, Empathy' },
    { sr: 'F', text: 'Cognitive skills' },
    { sr: '', text: 'Critical Thinking' },
    { sr: '', text: 'Creative Thinking' },
    { sr: '', text: 'Problem Solving' },
    { sr: '', text: 'Decision making' },
];

const MANAGEMENT_FIXED_SKILLS = [
    { sr: 'G', text: 'Organizing Skills' },
    { sr: '', text: 'Internal session, Group Discussion' },
    { sr: '', text: 'Workshop, Conference, CME etc.' },
    { sr: '', text: 'Extracurricular' },
    { sr: 'H', text: 'Leadership Skills' },
    { sr: '', text: 'Patient welfare' },
    { sr: '', text: 'Student welfare' },
    { sr: '', text: 'Team building' },
    { sr: '', text: 'Project related' },
    { sr: '', text: 'Extracurricular' },
    { sr: 'I', text: 'Management Skills' },
    { sr: '', text: 'Patient, Caregiver' },
    { sr: '', text: 'OPD work, Ward work' },
    { sr: '', text: 'Referral, Negotiation' },
    { sr: '', text: 'Budget handling' },
    { sr: '', text: 'Project management' },
    { sr: 'J', text: 'Reporting Skills' },
    { sr: '', text: 'Clinical data' },
    { sr: '', text: 'Admin data' },
    { sr: '', text: 'Project report' },
    { sr: '', text: 'Thesis, Publication' },
    { sr: 'K', text: 'Oratory Skills' },
    { sr: '', text: 'Teaching related' },
    { sr: '', text: 'Group, Debate etc.' },
    { sr: '', text: 'Dialogue with Community' },
    { sr: '', text: 'Language & Vocabulary' },
];

export type ActivityCategory = 'THESIS' | 'POSTER' | 'ACADEMIC' | 'SYLLABUS' | 'ROTATION' | 'GENERIC' | 'APPRAISAL' | 'CLINICAL_EXP' | 'CURRICULAR_ACHIEVEMENTS' | 'EXTRACURRICULAR_ACHIEVEMENTS' | 'FORMATIVE' | 'TERMINAL' | 'AETCOM';

export const getActivityCategory = (name: string, dbCategory?: string) => {
    const n = name.toLowerCase();

    // Check for assessments first by name to ensure they are correctly identified
    // even if the database has them marked as 'APPRAISAL' or 'GENERIC'
    if (n.includes('formative') || n.includes('assessment')) return 'FORMATIVE';
    if (n.includes('terminal') || n.includes('exam')) return 'TERMINAL';

    if (dbCategory && dbCategory !== 'GENERIC') return dbCategory as ActivityCategory;

    if (n.includes('aetcom')) return 'AETCOM';
    if (n.includes('thesis') || n.includes('dissertation') || n.includes('research')) return 'THESIS';
    // Check for case presentation first (should be ACADEMIC, not POSTER)
    if (n.includes('case presentation') || n.includes('academic activity')) return 'ACADEMIC';
    if (n.includes('extracurricular') || n.includes('extacurricular') || n.includes('extracuricular') || n.includes('extacuricular') || n.includes('extra-curricular')) return 'EXTRACURRICULAR_ACHIEVEMENTS';
    if (n.includes('curricular achievements')) return 'CURRICULAR_ACHIEVEMENTS';
    // Fallback if the name is just "Achievements" but we are in an Achievements context
    if (n === 'achievements' || n.includes('achievement')) return 'CURRICULAR_ACHIEVEMENTS';
    if (n.includes('presentation') || n.includes('poster') || n.includes('paper')) return 'POSTER';
    if (n.includes('rotation') || n.includes('posting') || n.includes('drp') || n.includes('district residency')) return 'ROTATION';
    if (n.includes('clinical') || n.includes('field work') || n.includes('health camp') || n.includes('lab activity')) return 'CLINICAL_EXP';
    if (n.includes('seminar') || n.includes('theory') || n.includes('lecture') || n.includes('academic') || n.includes('activity') || n.includes('discussion') || n.includes('group') || n.includes('journal') || n.includes('departmental meeting') || n.includes('bcbr') || n.includes('biomedical research') || n.includes('cme') || n.includes('workshop') || n.includes('conference')) return 'ACADEMIC';
    if (n.includes('syllabus') || n.includes('curriculum') || n.includes('roles') || n.includes('responsibilities')) return 'SYLLABUS';
    if (n.includes('appraisal') || n.includes('skills') || n.includes('aetcom')) return 'APPRAISAL';
    return 'GENERIC';
};

async function renderEvidenceImage(log: any, isAppendix: boolean = false) {
    if (!log) return '';
    // Check multiple potential field names for the evidence path/filename (checking both camelCase and snake_case)
    const rawPath = log.evidence || log.certificate_path || log.certificatePath || log.evidenceUrl || log.evidence_url || (log as any).filePath || (log as any).certificate;
    if (!rawPath) return '';

    const path = String(rawPath).trim();
    const isImage = path.toLowerCase().match(/\.(jpg|jpeg|png|webp|gif)$/);

    let fullUrl = path;
    if (!path.startsWith('http')) {
        // Build a robust base URL for the backend
        const origin = window.location.origin;
        let baseUrl = import.meta.env.VITE_API_URL?.replace('/api', '') || '';
        
        // Fallback if VITE_API_URL is relative or missing
        if (!baseUrl || baseUrl.startsWith('/')) {
            baseUrl = origin.includes('localhost') ? 'http://localhost:5002' : origin;
        }

        // Clean up double slashes
        baseUrl = baseUrl.replace(/\/$/, '');

        if (path.startsWith('/')) {
            fullUrl = baseUrl + path;
        } else {
            // For older paths or specifically Achievements which uses /uploads/ prefix in UI
            if (path.includes('uploads/')) {
                fullUrl = baseUrl + (path.startsWith('/') ? '' : '/') + path;
            } else {
                fullUrl = baseUrl + '/uploads/' + path;
            }
        }
    }

    const isPdf = path.toLowerCase().split('?')[0].endsWith('.pdf');

    if (isImage) {
        if (isAppendix) {
            return `<div style="margin-top:20px; text-align:center; padding: 10px; border: 1px solid #ccc; background: #fafafa; border-radius: 8px; page-break-inside: avoid; break-inside: avoid; page-break-after: always;"><img src="${fullUrl}" crossOrigin="anonymous" style="max-width:90%; max-height:600px; border:1px solid #eee; padding:5px; display:block; margin:auto; background: #fff; object-fit: contain;" /></div>`;
        }
        return `<div style="margin-top:5px; text-align:center;"><img src="${fullUrl}" crossOrigin="anonymous" style="max-width:70px; max-height:70px; border:1px solid #eee; padding:2px; display:block; margin:auto;" /></div>`;
    }

    if (isAppendix) {
        if (isPdf) {
            try {
                const { convertPdfToImages } = await import('./pdfToImage');
                const images = await convertPdfToImages(fullUrl);
                
                if (images && images.length > 0) {
                     if (images[0].startsWith('ERROR_PDF')) {
                          return `<div style="margin-top:20px; text-align:center; padding: 20px; border: 1px solid #ffcccc; background: #fff5f5; border-radius: 8px; color: red;">Failed to load PDF: ${images[0]}<br><a href="${fullUrl}" target="_blank" style="font-size:16px; color:#2563eb; text-decoration:none; font-weight:bold;">[View Attached Document]</a></div>`;
                     }
                     const imgsHtml = images.map(img => `<div style="margin-top:20px; text-align:center; padding: 10px; border: 1px solid #ccc; background: #fafafa; border-radius: 8px; page-break-inside: avoid; break-inside: avoid; page-break-after: always;"><img src="${img}" style="max-width:90%; max-height:850px; border:1px solid #eee; padding:5px; display:block; margin:auto; background: #fff; object-fit: contain;" /></div>`).join('');
                     return imgsHtml;
                }
            } catch (err: any) {
                console.error("Error loading or using pdfToImage utility:", err);
                return `<div style="margin-top:20px; text-align:center; padding: 20px; border: 1px solid #ffcccc; background: #fff5f5; border-radius: 8px; color: red;">Failed to parse PDF pages: ${err.message || err.toString()}<br><a href="${fullUrl}" target="_blank" style="font-size:16px; color:#2563eb; text-decoration:none; font-weight:bold;">[View Attached Document]</a></div>`;
            }
            return `<div style="margin-top:20px; text-align:center; padding: 20px; border: 1px solid #ccc; background: #fafafa; border-radius: 8px; page-break-inside: avoid; break-inside: avoid; page-break-after: always;"><a href="${fullUrl}" target="_blank" style="font-size:16px; color:#2563eb; text-decoration:none; font-weight:bold;">[View Attached Document]</a></div>`;
        }
        return `<div style="margin-top:20px; text-align:center; padding: 20px; border: 1px solid #ccc; background: #fafafa; border-radius: 8px; page-break-inside: avoid; break-inside: avoid; page-break-after: always;"><a href="${fullUrl}" target="_blank" style="font-size:16px; color:#2563eb; text-decoration:none; font-weight:bold;">[View Attached Document]</a></div>`;
    }
    return `<div style="margin-top:5px; text-align:center;"><a href="${fullUrl}" target="_blank" style="font-size:9px; color:#2563eb; text-decoration:none; font-weight:bold;">[View Attachment]</a></div>`;
}

export const buildLogbookHtml = async (user: User, logs: LogEntry[], department?: string, orgData?: any, logStructure?: any[], aetcomGradesMap?: any, feedbackData?: any): Promise<string> => {
    const validLogs = (Array.isArray(logs) ? logs : []).filter(l => {
        const s = l.status?.toUpperCase();
        return !s || ['APPROVED', 'VERIFIED', 'SIGNED', 'PENDING', 'PENDING_FACULTY', 'PENDING_HOD'].includes(s);
    });

    const getLogsForActivity = (activity: any, section: any) => {
        return validLogs.filter(l => {
            const logActivityId = l.activityId || l.activity_id;
            const logSectionId = l.sectionId || l.section_id;
            const logTypeName = (l.logType || (l as any).log_type || '').toUpperCase();
            const entrySource = (l.entrySource || (l as any).entry_source || '').toUpperCase();
            const category = getActivityCategory(activity.name, activity.category);

            if (category === 'FORMATIVE' && logTypeName === 'FORMATIVE') return true;
            if (category === 'TERMINAL' && logTypeName === 'TERMINAL') return true;

            if (logActivityId && activity.id && logActivityId == activity.id) return true;

            if ((logTypeName === category || entrySource === category) && category !== 'ACADEMIC' && category !== 'GENERIC') {
                if (category === 'ROTATION') {
                    const isDrpActivity = activity.name.toLowerCase().includes('drp') || activity.name.toLowerCase().includes('district residency');
                    const entryIsDrp = entrySource === 'DRP';
                    if (isDrpActivity !== entryIsDrp) return false;
                }
                if (!logSectionId || !section.id || logSectionId == section.id) return true;
            }

            const logTitle = (l.topic || l.title || '').toLowerCase().trim();
            const activityName = (activity.name || '').toLowerCase().trim();

            if (logTitle && activityName && logTitle === activityName) {
                if (logSectionId && section.id && logSectionId != section.id) return false;
                return true;
            }

            return false;
        });
    };

    const filteredLogStructure = logStructure ? logStructure.map((section: any) => {
        if (!section.activities) return section;
        const validActivities = section.activities.filter((activity: any) => {
            const category = getActivityCategory(activity.name, activity.category);
            
            if (category === 'SYLLABUS' || category === 'APPRAISAL') return true;
            if (activity.syllabus_items) return true;

            const activityLogs = getLogsForActivity(activity, section);
            
            if (category === 'THESIS') {
                const mainTopicLog = activityLogs.find(l => !l.date && (l.topic || l.title)) || activityLogs[0];
                let filteredThesisLogs = [...activityLogs];
                if (mainTopicLog && !mainTopicLog.date && !mainTopicLog.caseDescription && !mainTopicLog.setting && !mainTopicLog.remarks && !mainTopicLog.faculty_remarks) {
                    filteredThesisLogs = activityLogs.filter(l => l.id !== mainTopicLog.id);
                }
                return filteredThesisLogs.length > 0;
            }

            return activityLogs.length > 0;
        });
        return { ...section, activities: validActivities };
    }).filter((section: any) => section.activities && section.activities.length > 0) : [];

    const finalContainer = document.createElement('div');
    const roms = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];
    const guideName = (user as any).mentor_name || (user as any).hod_name || '';

    const templateUrl = `/templates/logbook_template.html`;
    const response = await fetch(templateUrl);
    if (!response.ok) throw new Error(`Failed to fetch logbook template`);
    const templateHtml = await response.text();

    const baseOrigin = window.location.origin;
    const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5002/api';
    const apiBase = apiUrl.replace('/api', '');
    const logoToUse = orgData?.logbook_logo_url || orgData?.logo_url;
    const collegeLogoUrl = logoToUse ? `${apiBase}${logoToUse}` : `${baseOrigin}/logo.png`;
    const collegeName = orgData?.name || user.organizationName || 'Medical College';
    const collegeAddress = orgData?.address || '';
    const deptName = department || user.department || 'Department';

    const parsed = new DOMParser().parseFromString(templateHtml, 'text/html');
    const styleText = Array.from(parsed.querySelectorAll('style')).map(s => s.textContent || '').join('\n');
    const container = document.createElement('div');
    container.innerHTML = parsed.body.innerHTML;

    // --- Template Injection (Standardized Headers, Cover, Bio-Data, etc.) ---
    const collegeNameHeaders = Array.from(container.querySelectorAll('.college-name-placeholder'));
    collegeNameHeaders.forEach(el => {
        el.textContent = collegeName;
    });

    // Update logo and handle placeholder
    const logoEl = container.querySelector('#college-logo') as HTMLImageElement;
    const placeholderEl = container.querySelector('#logo-placeholder') as HTMLElement;

    if (logoEl) {
        if (logoToUse) {
            logoEl.src = collegeLogoUrl;
            logoEl.style.display = 'block';
            if (placeholderEl) placeholderEl.style.display = 'none';
        } else {
            logoEl.style.display = 'none';
            if (placeholderEl) placeholderEl.style.display = 'flex';
        }
    }
    const watermarkEl = container.querySelector('#watermark-logo') as HTMLImageElement;
    if (watermarkEl) watermarkEl.src = collegeLogoUrl;

    const fill = (id: string, text: string) => {
        const el = container.querySelector(`#${id}`);
        if (el) el.textContent = text;
    };

    fill('college-name-main', collegeName);
    fill('college-address-main', collegeAddress);
    fill('college-name-cert', collegeName);
    fill('department-name-main', deptName.toUpperCase());
    fill('student-name', user.name);
    fill('student-roll', user.email.split('@')[0].toUpperCase());
    fill('student-id', (user as any).student_id || '');
    fill('batch-year-main', user.batch || user.admissionYear || '202_');
    fill('student-admission-year', user.batch || user.admissionYear || '___________');

    // Certificate Fields
    fill('cert-student-name', user.name);
    fill('cert-student-roll', user.email.split('@')[0].toUpperCase());
    fill('cert-student-id', (user as any).student_id || '');
    fill('cert-admission-year', user.batch || user.admissionYear || '___________');
    fill('cert-subject', deptName);
    fill('cert-guide-name', (user as any).mentor_name || (user as any).guide_name || 'Prof. ____________________');
    fill('cert-guide-dept', deptName);
    fill('cert-coguide-name', (user as any).co_guide_name || (user as any).coGuide_name || 'Dr. ____________________');
    fill('cert-coguide-dept', deptName);
    fill('cert-hod-name', (user as any).hod_name ? `Prof. ${(user as any).hod_name}` : `Prof. ____________________`);
    fill('cert-hod-dept', deptName);

    // Bio-Data Fields
    fill('bio-name', user.name);
    fill('bio-student-id', (user as any).student_id || '');

    // Format Date of Birth
    const dobValue = (user as any).date_of_birth || (user as any).dob;
    fill('bio-dob', dobValue ? new Date(dobValue).toLocaleDateString('en-IN') : '___________');

    fill('bio-mobile', (user as any).mobile_no || '___________');
    fill('bio-email', user.email || '___________');
    fill('bio-mbbs-college', (user as any).mbbs_college || '___________');
    fill('bio-mbbs-university', (user as any).mbbs_university || '___________');
    fill('bio-reg-no', (user as any).medical_registration_no || (user as any).medical_reg_no || '___________');
    const regDateVal = (user as any).medical_registration_date || (user as any).medical_reg_date;
    fill('bio-reg-date', regDateVal ? new Date(regDateVal).toLocaleDateString('en-IN') : '___________');
    fill('bio-medical-council', (user as any).medical_council_name || '___________');

    // PG details
    const joiningVal = (user as any).date_of_joining_pg || (user as any).pg_joining_date;
    fill('bio-pg-joining', joiningVal ? new Date(joiningVal).toLocaleDateString('en-IN') : '___________');

    const endVal = (user as any).expected_end_date_pg;
    fill('bio-pg-end', endVal ? new Date(endVal).toLocaleDateString('en-IN') : '___________');

    fill('bio-guide', (user as any).mentor_name || (user as any).guide_name || '___________');
    fill('bio-address', (user as any).permanent_address || '___________');

    const bioPhotoEl = container.querySelector('#bio-student-photo') as HTMLImageElement;
    const bioPhotoPlaceholder = container.querySelector('#bio-photo-placeholder') as HTMLElement;
    const profilePhotoPath = (user as any).profile_photo || (user as any).profilePhoto;

    if (bioPhotoEl && profilePhotoPath) {
        bioPhotoEl.src = profilePhotoPath.startsWith('http') ? profilePhotoPath : `${apiBase}${profilePhotoPath}`;
        if (bioPhotoPlaceholder) bioPhotoPlaceholder.style.display = 'none';
        bioPhotoEl.style.display = 'block';
    } else if (bioPhotoEl) {
        bioPhotoEl.style.display = 'none';
    }

    // Identify Template Pages
    const allPages = Array.from(container.querySelectorAll('.page'));

    // 1. FRONT MATTER (Cover, Introduction & Preface)
    if (allPages[0]) finalContainer.appendChild(allPages[0].cloneNode(true)); // Cover

    const introDiv = document.createElement('div');
    introDiv.classList.add('page');
    introDiv.style.padding = '60px 45px';
    introDiv.style.fontFamily = "'Times New Roman', serif";

    introDiv.innerHTML = `
        <div style="height: 275mm; display: flex; flex-direction: column; border: 1px solid #000; padding: 50px 40px; border-radius: 4px; box-sizing: border-box; text-align: justify; line-height: 1.6;">
            <div style="text-align:center; font-size:24pt; font-weight:bold; margin-bottom:40px; text-transform:uppercase;">INTRODUCTION</div>
            
            <div style="font-size:14pt; margin-bottom:20px;">
                This personal training file (‘log book’) has been developed by the Department of ${deptName} as a means of
                helping you and your trainers to review the progress of your training. Go through the log book while you are
                oriented in the course.
            </div>

            <div style="font-size:14pt; margin-bottom:20px;">
                It should help in assessment of your training needs and will be very useful when preparing job applications
                and updating your Resume. This log book should be made available to your teacher as and when necessary.
            </div>

            <div style="font-size:14pt; margin-bottom:20px;">
                Although every effort has been made to make the log book as comprehensive and flexible as possible,
                certain sections may need modification from time to time. Make use of the reverse of the printed pages as
                necessary if there is insufficient room in some sections. You will keep this log book ‘with you all the time
                and it is your responsibility to maintain it. Get it signed by the concerned teacher as and when any task is
                completed or skill is learned.
            </div>

            <div style="font-size:14pt; margin-bottom:40px;">
                Please contact the consultants or senior colleagues if you find any difficulties regarding this log book.
                Suggestions are always welcome.
            </div>

            <div style="margin-top: auto; text-align: right; font-size: 14pt; line-height: 1.4;">
                <p style="margin: 0; font-weight: bold;">Professor & Head</p>
                <p style="margin: 0; font-weight: bold;">Department of ${deptName}</p>
                <p style="margin: 0; font-weight: bold;">${collegeName}</p>
                <p style="margin: 0; font-weight: bold;">${collegeAddress}</p>
            </div>
        </div>
    `;
    finalContainer.appendChild(introDiv);

    if (allPages[1]) finalContainer.appendChild(allPages[1].cloneNode(true)); // Preface

    // 2. CERTIFICATE PAGE (Page 3)
    if (allPages[2]) finalContainer.appendChild(allPages[2].cloneNode(true)); // Certificate

    // 3. BIO-DATA PAGE (Page 4)
    if (allPages[3]) finalContainer.appendChild(allPages[3].cloneNode(true)); // Bio-Data

    // 4. INDEX PAGE (Page 5)
    if (filteredLogStructure && filteredLogStructure.length > 0) {
        const roms = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV'];
        let actualCurrentPage = 7; // As per the comment, activities start from page 7
        
        interface IndexRow {
            sectionId: any;
            sectionRom: string;
            sectionName: string;
            aIdx: number;
            activityName: string;
            pageStr: string;
        }
        
        const allIndexRows: IndexRow[] = [];

        filteredLogStructure.forEach((section: any, sIdx: number) => {
            const activities = section.activities || [];
            const rom = roms[sIdx + 1] || (sIdx + 1).toString();

            // Each section starts with a separator page
            actualCurrentPage += 1;

            // 2. Add Activities for this Section
            activities.forEach((activity: any, aIdx: number) => {
                const activityLogs = getLogsForActivity(activity, section);
                const category = getActivityCategory(activity.name, activity.category);

                // Calculate number of pages this activity will take
                const chunkSize = category === 'THESIS' ? 8 : 10;
                let numPages = 0;
                if (activityLogs.length === 0) {
                    numPages = 1;
                } else {
                    numPages = Math.ceil(activityLogs.length / chunkSize);
                }

                const pageStr = numPages > 1 ? `${actualCurrentPage}-${actualCurrentPage + numPages - 1}` : `${actualCurrentPage}`;

                allIndexRows.push({
                    sectionId: section.id || sIdx,
                    sectionRom: rom,
                    sectionName: section.name,
                    aIdx,
                    activityName: activity.name,
                    pageStr
                });

                // Move page offset for next activity
                actualCurrentPage += numPages;
            });
        });

        const INDEX_CHUNK_SIZE = 18;
        const indexChunks = [];
        for (let i = 0; i < allIndexRows.length; i += INDEX_CHUNK_SIZE) {
            indexChunks.push(allIndexRows.slice(i, i + INDEX_CHUNK_SIZE));
        }

        indexChunks.forEach((chunk, chunkIdx) => {
            const indexDiv = document.createElement('div');
            indexDiv.classList.add('page');
            indexDiv.style.pageBreakBefore = 'always';
            indexDiv.style.padding = '60px 45px 80px 45px';
            indexDiv.style.boxSizing = 'border-box';

            let indexRowsHtml = '';
            
            const sectionRowCounts = new Map<any, number>();
            chunk.forEach(row => {
                sectionRowCounts.set(row.sectionId, (sectionRowCounts.get(row.sectionId) || 0) + 1);
            });

            const renderedSections = new Set<any>();

            chunk.forEach(row => {
                let sectionCell = '';
                if (!renderedSections.has(row.sectionId)) {
                    renderedSections.add(row.sectionId);
                    const count = sectionRowCounts.get(row.sectionId);
                    sectionCell = `
                        <td rowspan="${count}" style="border:1px solid #000; width:20%; text-align:center; vertical-align:middle; font-weight:bold; padding:10px;">
                            Section ${row.sectionRom}<br/>${row.sectionName}
                        </td>
                    `;
                }

                indexRowsHtml += `
                    <tr style="page-break-inside: avoid;">
                        ${sectionCell}
                        <td style="border:1px solid #000; width:10%; text-align:center; padding:10px; font-weight:bold; vertical-align:middle;">${row.sectionRom}-${row.aIdx + 1}</td>
                        <td style="border:1px solid #000; width:55%; text-align:left; padding:10px 15px; vertical-align:middle;">${row.activityName}</td>
                        <td style="border:1px solid #000; width:15%; text-align:center; padding:10px; font-weight:bold; vertical-align:middle;">${row.pageStr}</td>
                    </tr>
                `;
            });

            indexDiv.innerHTML = `
                <div style="text-align:center;">
                    <div style="text-align:center; font-size:28px; font-weight:900; letter-spacing:4px; margin-bottom:30px; font-family:'Times New Roman', serif;">APPENDIX</div>
                    <table style="width:100%; border-collapse:collapse; font-size:12px; border: 1.5px solid #000; page-break-inside: auto;">
                        <thead>
                            <tr style="background:#f7f7eb; color:#000; font-family:'Times New Roman', serif; font-weight:bold; text-transform:uppercase;">
                                <th style="border:1px solid #000; padding:12px 10px; width:20%;">Sections</th>
                                <th style="border:1px solid #000; padding:12px 10px; width:10%;">Sr.No.</th>
                                <th style="border:1px solid #000; padding:12px 10px; text-align:left; width:55%;">Topic</th>
                                <th style="border:1px solid #000; padding:12px 10px; width:15%;">Page no.</th>
                            </tr>
                        </thead>
                        <tbody>${indexRowsHtml}</tbody>
                    </table>
                </div>
            `;
            finalContainer.appendChild(indexDiv);
        });
    }


    // 3. ACTIVITY PAGES (One Activity per Page, with Automatic Splitting)
    if (filteredLogStructure && filteredLogStructure.length > 0) {
        const roms = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV'];

        filteredLogStructure
            .forEach((section: any, sIdx: number) => {
                if (section.activities && section.activities.length > 0) {
                    // Add Section Separator Page (Image 1 Style)
                    const separatorDiv = document.createElement('div');
                    separatorDiv.classList.add('page');
                    separatorDiv.style.pageBreakBefore = 'always';
                    separatorDiv.innerHTML = `
                    <div style="height: 1000px; display: flex; flex-direction: column; justify-content: center; align-items: center; font-family: 'Times New Roman', serif;">
                        <div style="font-size: 36px; font-weight: bold; text-align: center; line-height: 1.5; text-transform: uppercase;">
                            SECTION - ${roms[sIdx + 1]}<br/>
                            ${section.name}
                        </div>
                    </div>
                `;
                    finalContainer.appendChild(separatorDiv);

                    section.activities.forEach((activity: any, aIdx: number) => {
                        const activityLogs = getLogsForActivity(activity, section);
                        const category = getActivityCategory(activity.name, activity.category);

                        // Special handling for THESIS category
                        let filteredLogs = [...activityLogs];
                        let mainTopic = '__________________________________________________________________';

                        if (category === 'THESIS') {
                            // Find the log that represents the main topic (usually the one where topic is set but caseDescription/setting is minimal or first log)
                            const mainTopicLog = activityLogs.find(l => !l.date && (l.topic || l.title)) || activityLogs[0];
                            if (mainTopicLog) {
                                mainTopic = mainTopicLog.topic || mainTopicLog.title || mainTopic;
                                // Filter out the main topic log from the table rows ONLY if it's purely a topic placeholder (no date, no details)
                                if (!mainTopicLog.date && !mainTopicLog.caseDescription && !mainTopicLog.setting && !mainTopicLog.remarks && !mainTopicLog.faculty_remarks) {
                                    filteredLogs = activityLogs.filter(l => l.id !== mainTopicLog.id);
                                }
                            }
                        }

                        // Page Splitting Logic: Chunk logs into groups of 10
                        const chunkSize = category === 'THESIS' ? 8 : 10;
                        const logChunks = [];

                        if (filteredLogs.length === 0 && !activity.syllabus_items) {
                            // Provide only one row indicating no entries
                            logChunks.push([{ isNoEntry: true }]);
                        } else if (category === 'SYLLABUS') {
                            // For Syllabus, we use the syllabus_items instead of logs
                            const items = JSON.parse(activity.syllabus_items || '[]');
                            if (items.length === 0) {
                                // Provide 15 blank syllabus rows for Orientation/Syllabus phase
                                logChunks.push(new Array(15).fill({ sr: '', text: '' }));
                            } else {
                                // Chunk syllabus items
                                for (let i = 0; i < items.length; i += 15) {
                                    logChunks.push(items.slice(i, i + 15));
                                }
                            }
                        } else {
                            for (let i = 0; i < filteredLogs.length; i += chunkSize) {
                                logChunks.push(filteredLogs.slice(i, i + chunkSize));
                            }
                        }

                        if (category === 'APPRAISAL') {
                            activityLogs.forEach((log: any) => {
                                const grades = aetcomGradesMap && aetcomGradesMap[log.id] ? aetcomGradesMap[log.id] : [];
                                const title = (activity.name || '').toUpperCase();
                                let dynamicSkills = activity?.syllabus_items ? JSON.parse(activity.syllabus_items) : [];

                                // Fallback logic for PDF
                                if (dynamicSkills.length === 0) {
                                    if (title.includes('MANAGEMENT')) {
                                        dynamicSkills = MANAGEMENT_FIXED_SKILLS;
                                    } else {
                                        dynamicSkills = AETCOM_FIXED_SKILLS;
                                    }
                                }
                                const isManagement = title.includes('MANAGEMENT');
                                const headers = isManagement
                                    ? ['Departmental', 'College', 'State', 'National', 'Community']
                                    : ['As a Student/Learner', 'As a Doctor', 'As a Team member', 'As a Person'];
                                const fields = isManagement
                                    ? ['dept', 'college', 'state', 'national', 'community']
                                    : ['student', 'doctor', 'team', 'person'];

                                const activityDiv = document.createElement('div');
                                activityDiv.classList.add('page');
                                activityDiv.style.padding = '60px 45px';
                                activityDiv.style.pageBreakBefore = 'always';

                                let html = `
                                <div style="text-align:center; font-size:24px; font-weight:bold; margin-bottom:15px; font-family:'Times New Roman', serif; text-transform:uppercase;">${isManagement ? 'MANAGEMENT SKILLS' : 'AETCOM SKILLS'}</div>
                                
                                <div style="display:flex; justify-content:space-between; font-size:13px; margin-bottom:10px; font-family:'Times New Roman', serif; font-weight:bold; padding: 0 5px;">
                                    <div style="text-decoration:underline;">1<sup>st</sup> Term – end Appraisal</div>
                                    <div style="text-decoration:underline;">MCI Grading - 1-3 = Poor, 4-6 = Fair, 7-9 = Good</div>
                                </div>
                                
                                <table style="width:100%; border-collapse:collapse; font-size:11px; border: 1.5px solid #000;">
                                    <thead>
                                        <tr style="background:#fff; font-weight:bold;">
                                            <th style="border:1px solid #000; padding:10px; text-align:center; width:5%;"></th>
                                            <th style="border:1px solid #000; padding:10px; text-align:left; width:25%;">Rate as Good/Fair/Poor</th>
                                            ${headers.map(h => `<th style="border:1px solid #000; padding:10px; text-align:center; width:9%;">${h}</th>`).join('')}
                                            <th style="border:1px solid #000; padding:10px; text-align:center; width:12%;">Sign& Date</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                            `;

                                dynamicSkills.forEach((item: any) => {
                                    const isHeader = item.sr && item.sr.match(/^[A-Z]$/); // Allow all A-Z headers including F and G
                                    if (isHeader) {
                                        html += `
                                        <tr style="background:#fff;">
                                            <td style="border:1px solid #000; padding:8px; font-weight:bold; text-align:center;">${item.sr}</td>
                                            <td colspan="${headers.length + 2}" style="border:1px solid #000; padding:8px; font-weight:bold; color:#000;">${item.text}</td>
                                        </tr>`;
                                    } else {
                                        const grade = grades.find((g: any) => g.skill_name === item.text) || { student: '-', doctor: '-', team: '-', person: '-', dept: '-', college: '-', state: '-', national: '-', community: '-' };
                                        html += `
                                        <tr>
                                            <td style="border:1px solid #000; padding:8px; text-align:center;">${item.sr || ''}</td>
                                            <td style="border:1px solid #000; padding:8px; padding-left:20px;">${item.text}</td>
                                            ${fields.map(f => `<td style="border:1px solid #000; padding:8px; text-align:center; font-weight:bold;">${grade[f] || '-'}</td>`).join('')}
                                            <td style="border:1px solid #000; padding:8px; text-align:center; font-size:9px; color:#000; font-style:italic; border-bottom: 1.5px solid #000;"></td>
                                        </tr>
                                    `;
                                    }
                                });

                                html += `
                                    </tbody>
                                </table>
                            `;
                                activityDiv.innerHTML = html;
                                finalContainer.appendChild(activityDiv);
                            });
                            return; // Done with this activity
                        }

                        logChunks.forEach((chunk, cIdx) => {
                            const activityDiv = document.createElement('div');
                            activityDiv.classList.add('page');
                            activityDiv.style.padding = '60px 45px 80px 45px';
                            activityDiv.style.pageBreakBefore = 'always';

                            const displayName = getActivityDisplayName(activity.name);
                            const isAetcom = category === 'AETCOM';
                            const isJournal = displayName === 'Journal Clubs';
                            const isTheoryLectures = displayName === 'Lectures Attended';
                            const isSeminar = displayName === 'Seminar';
                            const isCasePresentation = displayName === 'Case Presentation';
                            const isGroupDiscussion = displayName === 'Group Discussion' || activity.name.toLowerCase().includes('group discussion');
                            const isGuestLecture = activity.name.toLowerCase().includes('guest lecture');
                            const isOrientationPhase = section.name === 'Orientation Phase';
                            const isClinicalActivity = activity.name.toLowerCase().includes('clinical activity');
                            const isMeeting = activity.name.toLowerCase().includes('meeting');
                            const isBCBR = activity.name.toLowerCase().includes('bcbr');
                            const isWorkshop = activity.name.toLowerCase().includes('workshop');
                            const isTeachingActivity = activity.name.toLowerCase().includes('teaching activity');
                            const isDRP = activity.name.toLowerCase().includes('drp') || displayName.toLowerCase().includes('drp');
                            const isLabActivity = activity.name.toLowerCase().includes('lab activity');
                            const isFieldWork = activity.name.toLowerCase().includes('field work');
                            const isHealthCamp = activity.name.toLowerCase().includes('health camp');
                            const isRotationPosting = (activity.name.toLowerCase().includes('rotation') || displayName.toLowerCase().includes('rotation posting')) && !isDRP;

                            const isCurricular = displayName.toLowerCase().includes('curricular achievements');
                            const isExtracurricular = displayName.toLowerCase().includes('extracurricular achievements');

                            // Header logic
                            let specializedHeader = '';
                            if (category === 'THESIS' && cIdx === 0) {
                                specializedHeader = `
                                <div style="text-align:left; margin-bottom:40px; font-family:'Times New Roman', serif; padding: 0 45px;">
                                    <div style="font-size:24px; font-weight:bold; color:#000; text-transform:uppercase; margin-bottom:20px;">THESIS</div>
                                    
                                    <div style="margin-top:10px;">
                                        <div style="font-size:12px; font-weight:bold; color:#64748b; text-transform:uppercase; letter-spacing:0.5px; margin-bottom:8px;">PROPOSED DISSERTATION TOPIC:</div>
                                        <div style="font-size:17px; font-weight:bold; color:#000; line-height:1.5;">
                                            ${mainTopic}
                                        </div>
                                    </div>
                                </div>
                            `;
                            } else if (cIdx === 0) {
                                // Regular Activity Header (Professional Centered)
                                specializedHeader = `<div style="font-size:18px; font-weight:bold; margin-bottom:15px; font-family:'Times New Roman', serif; text-align:center; text-transform:uppercase;">${displayName}</div>`;
                            } else {
                                // Continued Page Header - Centered
                                specializedHeader = `<div style="font-size:18px; font-weight:bold; margin-bottom:15px; font-family:'Times New Roman', serif; text-align:center; text-transform:uppercase;">${displayName} </div>`;
                            }

                            let activityHtml = `
                            ${specializedHeader}
                            <table style="width:100%; border-collapse:collapse; font-size:12px; border: 1px solid #000;">
                                <thead>
                                    <tr style="background-color:#fff; color:#000; font-weight:bold;">
                        `;

                            if (category === 'AETCOM') {
                                activityHtml += `
                                    <th style="border:1px solid #000; padding:10px; width:7%;">Sr.No.</th>
                                    <th style="border:1px solid #000; padding:10px; width:13%;">Date</th>
                                    <th style="border:1px solid #000; padding:10px; width:30%;">Topic</th>
                                    <th style="border:1px solid #000; padding:10px; width:20%;">Facilitator</th>
                                    <th style="border:1px solid #000; padding:10px; width:15%;">Feedback</th>
                                    <th style="border:1px solid #000; padding:10px; width:15%;">Signature</th>
                                `;
                            } else if (category === 'THESIS') {
                                activityHtml += `
                                <th style="border:1px solid #000; padding:10px; width:7%;">Sr.No.</th>
                                <th style="border:1px solid #000; padding:10px; width:12%;">START DATE</th>
                                <th style="border:1px solid #000; padding:10px; width:12%;">END DATE</th>
                                <th style="border:1px solid #000; padding:10px; width:54%;">DETAILS OF DISCUSSION REGARDING RESEARCH DESIGN & PROFORMA</th>
                                <th style="border:1px solid #000; padding:10px; width:15%;">SIGN</th>
                            `;
                            } else if (category === 'CLINICAL_EXP') {
                                if (isClinicalActivity) {
                                    activityHtml += `
                                        <th style="border:1px solid #000; padding:10px; width:5%;">SR.NO.</th>
                                        <th style="border:1px solid #000; padding:10px; width:10%;">Date</th>
                                        <th style="border:1px solid #000; padding:10px; width:15%;">Patient Details</th>
                                        <th style="border:1px solid #000; padding:10px; width:20%;">Procedure</th>
                                        <th style="border:1px solid #000; padding:10px; width:10%;">Role</th>
                                        <th style="border:1px solid #000; padding:10px; width:15%;">Moderator</th>
                                        <th style="border:1px solid #000; padding:10px; width:15%;">Feedback</th>
                                        <th style="border:1px solid #000; padding:10px; width:10%;">Signature</th>
                                    `;
                                } else if (isLabActivity) {
                                    activityHtml += `
                                        <th style="border:1px solid #000; padding:10px; width:5%;">SR.NO.</th>
                                        <th style="border:1px solid #000; padding:10px; width:12%;">Date</th>
                                        <th style="border:1px solid #000; padding:10px; width:35%;">Topic</th>
                                        <th style="border:1px solid #000; padding:10px; width:18%;">Moderator</th>
                                        <th style="border:1px solid #000; padding:10px; width:15%;">Feedback</th>
                                        <th style="border:1px solid #000; padding:10px; width:15%;">Signature</th>
                                    `;
                                } else if (isFieldWork) {
                                    activityHtml += `
                                        <th style="border:1px solid #000; padding:10px; width:5%;">SR.NO.</th>
                                        <th style="border:1px solid #000; padding:10px; width:10%;">Date</th>
                                        <th style="border:1px solid #000; padding:10px; width:20%;">Topic</th>
                                        <th style="border:1px solid #000; padding:10px; width:20%;">Description</th>
                                        <th style="border:1px solid #000; padding:10px; width:15%;">Moderator</th>
                                        <th style="border:1px solid #000; padding:10px; width:15%;">Feedback</th>
                                        <th style="border:1px solid #000; padding:10px; width:15%;">Signature</th>
                                    `;
                                } else if (isHealthCamp) {
                                    activityHtml += `
                                        <th style="border:1px solid #000; padding:10px; width:5%;">SR.NO.</th>
                                        <th style="border:1px solid #000; padding:10px; width:10%;">Date</th>
                                        <th style="border:1px solid #000; padding:10px; width:10%;">Duration</th>
                                        <th style="border:1px solid #000; padding:10px; width:15%;">Title</th>
                                        <th style="border:1px solid #000; padding:10px; width:15%;">Description</th>
                                        <th style="border:1px solid #000; padding:10px; width:15%;">Location</th>
                                        <th style="border:1px solid #000; padding:10px; width:15%;">Feedback</th>
                                        <th style="border:1px solid #000; padding:10px; width:15%;">Signature</th>
                                    `;
                                }
                            } else if (category === 'ACADEMIC') {
                                let topicHeader = 'Topic / Discussion';
                                if (isTheoryLectures) topicHeader = 'Lectures Attended';
                                else if (isJournal) topicHeader = 'Journal Clubs';
                                else if (isSeminar) topicHeader = 'Seminar Topic';
                                else if (isCasePresentation) topicHeader = 'Diagnosis Title';
                                else if (isGuestLecture) topicHeader = 'Lectures';
                                else if (isGroupDiscussion) topicHeader = 'Topic / Discussion';

                                // Calculate column widths based on activity type
                                const needsModeratorFeedback = isGroupDiscussion || isSeminar || isCasePresentation || isJournal || isMeeting || isGuestLecture;

                                // Custom Column Logic for Special Activities
                                if (isBCBR) {
                                    activityHtml += `
                                            <th style="border:1px solid #000; padding:10px; width:6%;">Sr.No.</th>
                                            <th style="border:1px solid #000; padding:10px; width:14%;">Date</th>
                                            <th style="border:1px solid #000; padding:10px; width:65%;">Course / Workshop</th>
                                            <th style="border:1px solid #000; padding:10px; width:15%;">Signature</th>
                                        `;
                                } else if (isWorkshop) {
                                    activityHtml += `
                                            <th style="border:1px solid #000; padding:10px; width:6%;">Sr.No.</th>
                                            <th style="border:1px solid #000; padding:10px; width:12%;">Date</th>
                                            <th style="border:1px solid #000; padding:10px; width:25%;">Workshop Type</th>
                                            <th style="border:1px solid #000; padding:10px; width:42%;">Workshop Details</th>
                                            <th style="border:1px solid #000; padding:10px; width:15%;">Signature</th>
                                        `;
                                } else if (isTeachingActivity) {
                                    activityHtml += `
                                            <th style="border:1px solid #000; padding:10px; width:6%;">Sr.No.</th>
                                            <th style="border:1px solid #000; padding:10px; width:14%;">Date</th>
                                            <th style="border:1px solid #000; padding:10px; width:45%;">Activity</th>
                                            <th style="border:1px solid #000; padding:10px; width:20%;">Attended</th>
                                            <th style="border:1px solid #000; padding:10px; width:15%;">Signature</th>
                                        `;
                                } else if (isMeeting) {
                                    activityHtml += `
                                            <th style="border:1px solid #000; padding:10px; width:6%;">Sr.No.</th>
                                            <th style="border:1px solid #000; padding:10px; width:12%;">Date</th>
                                            <th style="border:1px solid #000; padding:10px; width:18%;">Meeting Type</th>
                                            <th style="border:1px solid #000; padding:10px; width:34%;">Description</th>
                                            <th style="border:1px solid #000; padding:10px; width:15%;">Moderator</th>
                                            <th style="border:1px solid #000; padding:10px; width:15%;">Signature</th>
                                        `;
                                } else {
                                    let topicHeader = 'Topic / Discussion';
                                    if (isTheoryLectures) topicHeader = 'Lectures Attended';
                                    else if (isJournal) topicHeader = 'Journal Clubs';
                                    else if (isSeminar) topicHeader = 'Seminar Topic';
                                    else if (isCasePresentation) topicHeader = 'Diagnosis Title';
                                    else if (isGuestLecture) topicHeader = 'Lectures';
                                    else if (isGroupDiscussion) topicHeader = 'Topic / Discussion';

                                    if (isCasePresentation) {
                                        activityHtml += `
                                                <th style="border:1px solid #000; padding:10px; width:5%;">Sr.No.</th>
                                                <th style="border:1px solid #000; padding:10px; width:10%;">Date</th>
                                                <th style="border:1px solid #000; padding:10px; width:12%;">Patient ID</th>
                                                <th style="border:1px solid #000; padding:10px; width:23%;">${topicHeader}</th>
                                                <th style="border:1px solid #000; padding:10px; width:10%;">Type</th>
                                                <th style="border:1px solid #000; padding:10px; width:15%;">Moderator</th>
                                                <th style="border:1px solid #000; padding:10px; width:15%;">Feedback</th>
                                                <th style="border:1px solid #000; padding:10px; width:10%;">Signature</th>
                                            `;
                                    } else if (isJournal || isSeminar) {
                                        activityHtml += `
                                                <th style="border:1px solid #000; padding:10px; width:6%;">Sr.No.</th>
                                                <th style="border:1px solid #000; padding:10px; width:12%;">Date</th>
                                                <th style="border:1px solid #000; padding:10px; width:30%;">${topicHeader}</th>
                                                <th style="border:1px solid #000; padding:10px; width:10%;">Type</th>
                                                <th style="border:1px solid #000; padding:10px; width:15%;">Moderator</th>
                                                <th style="border:1px solid #000; padding:10px; width:15%;">Feedback</th>
                                                <th style="border:1px solid #000; padding:10px; width:12%;">Signature</th>
                                            `;
                                    } else if (isGuestLecture) {
                                        activityHtml += `
                                                <th style="border:1px solid #000; padding:10px; width:6%;">Sr.No.</th>
                                                <th style="border:1px solid #000; padding:10px; width:12%;">Date</th>
                                                <th style="border:1px solid #000; padding:10px; width:35%;">${topicHeader}</th>
                                                <th style="border:1px solid #000; padding:10px; width:15%;">Guest Name</th>
                                                <th style="border:1px solid #000; padding:10px; width:17%;">Guest Details</th>
                                                <th style="border:1px solid #000; padding:10px; width:15%;">Signature</th>
                                            `;
                                    } else if (isGroupDiscussion) {
                                        activityHtml += `
                                                <th style="border:1px solid #000; padding:10px; width:6%;">Sr.No.</th>
                                                <th style="border:1px solid #000; padding:10px; width:12%;">Date</th>
                                                <th style="border:1px solid #000; padding:10px; width:37%;">${topicHeader}</th>
                                                <th style="border:1px solid #000; padding:10px; width:15%;">Moderator</th>
                                                <th style="border:1px solid #000; padding:10px; width:15%;">Feedback</th>
                                                <th style="border:1px solid #000; padding:10px; width:15%;">Signature</th>
                                            `;
                                    } else if (isTheoryLectures) {
                                        activityHtml += `
                                                <th style="border:1px solid #000; padding:10px; width:8%;">Sr.No.</th>
                                                <th style="border:1px solid #000; padding:10px; width:22%;">Date</th>
                                                <th style="border:1px solid #000; padding:10px; width:70%;">${topicHeader}</th>
                                            `;
                                    } else {
                                        activityHtml += `
                                                <th style="border:1px solid #000; padding:10px; width:6%;">Sr.No.</th>
                                                <th style="border:1px solid #000; padding:10px; width:14%;">Date</th>
                                                <th style="border:1px solid #000; padding:10px; width:60%;">${topicHeader}</th>
                                                <th style="border:1px solid #000; padding:10px; width:20%;">Signature</th>
                                            `;
                                    }
                                }
                            } else if (category === 'POSTER') {
                                activityHtml += `
                                <th style="border:1px solid #000; padding:10px; width:6%;">Sr.No.</th>
                                <th style="border:1px solid #000; padding:10px; width:14%;">Date</th>
                                <th style="border:1px solid #000; padding:10px; width:20%;">Conference</th>
                                <th style="border:1px solid #000; padding:10px; width:15%;">Paper/ Poster</th>
                                <th style="border:1px solid #000; padding:10px; width:30%;">Topic</th>
                                <th style="border:1px solid #000; padding:10px; width:15%;">Signature</th>
                            `;
                            } else if (category === 'CURRICULAR_ACHIEVEMENTS') {
                                activityHtml += `
                                    <th style="border:1px solid #000; padding:10px; width:5%;">Sr.No.</th>
                                    <th style="border:1px solid #000; padding:10px; width:10%;">Date</th>
                                    <th style="border:1px solid #000; padding:10px; width:20%;">Forum</th>
                                    <th style="border:1px solid #000; padding:10px; width:30%;">Topic</th>
                                    <th style="border:1px solid #000; padding:10px; width:15%;">Type</th>
                                    <th style="border:1px solid #000; padding:10px; width:20%;">Signature</th>
                                `;
                            } else if (category === 'EXTRACURRICULAR_ACHIEVEMENTS') {
                                activityHtml += `
                                    <th style="border:1px solid #000; padding:10px; width:5%;">Sr.No.</th>
                                    <th style="border:1px solid #000; padding:10px; width:12%;">Date</th>
                                    <th style="border:1px solid #000; padding:10px; width:48%;">Topic</th>
                                    <th style="border:1px solid #000; padding:10px; width:15%;">Type</th>
                                    <th style="border:1px solid #000; padding:10px; width:20%;">Signature</th>
                                `;
                            } else if (category === 'FORMATIVE') {
                                activityHtml += `
                                    <th style="border:1px solid #000; padding:10px; width:6%;">Sr.No.</th>
                                    <th style="border:1px solid #000; padding:10px; width:12%;">Date</th>
                                    <th style="border:1px solid #000; padding:10px; width:25%;">Case / Procedure</th>
                                    <th style="border:1px solid #000; padding:10px; width:15%;">Category</th>
                                    <th style="border:1px solid #000; padding:10px; width:10%;">Score</th>
                                    <th style="border:1px solid #000; padding:10px; width:17%;">Assessor</th>
                                    <th style="border:1px solid #000; padding:10px; width:15%;">Signature</th>
                                `;
                            } else if (category === 'TERMINAL') {
                                activityHtml += `
                                    <th style="border:1px solid #000; padding:10px; width:6%;">Sr.No.</th>
                                    <th style="border:1px solid #000; padding:10px; width:14%;">Date</th>
                                    <th style="border:1px solid #000; padding:10px; width:65%;">Terminal Exam Number</th>
                                    <th style="border:1px solid #000; padding:10px; width:15%;">Signature</th>
                                `;
                            } else if (category === 'SYLLABUS') {
                                activityHtml += `
                                <th style="border:1px solid #000; padding:10px; width:10%;">Sr.No.</th>
                                <th style="border:1px solid #000; padding:10px; width:${isOrientationPhase ? '90%' : '65%'}; text-align:left;">Syllabus / Topic</th>
                                ${!isOrientationPhase ? '<th style="border:1px solid #000; padding:10px; width:25%;">Signature / Remarks</th>' : ''}
                            `;
                            } else if (category === 'ROTATION') {
                                if (isDRP) {
                                    activityHtml += `
                                        <th style="border:1px solid #000; padding:10px; width:6%;">Sr.No.</th>
                                        <th style="border:1px solid #000; padding:10px; width:13%;">Start Date</th>
                                        <th style="border:1px solid #000; padding:10px; width:13%;">End Date</th>
                                        <th style="border:1px solid #000; padding:10px; width:53%;">Hospital Name</th>
                                        <th style="border:1px solid #000; padding:10px; width:15%;">Signature</th>
                                    `;
                                } else {
                                    activityHtml += `
                                        <th style="border:1px solid #000; padding:10px; width:6%;">Sr.No.</th>
                                        <th style="border:1px solid #000; padding:10px; width:12%;">Start Date</th>
                                        <th style="border:1px solid #000; padding:10px; width:12%;">End Date</th>
                                        <th style="border:1px solid #000; padding:10px; width:25%;">Department</th>
                                        <th style="border:1px solid #000; padding:10px; width:15%;">Moderator</th>
                                        <th style="border:1px solid #000; padding:10px; width:15%;">Feedback</th>
                                        <th style="border:1px solid #000; padding:10px; width:15%;">Signature</th>
                                    `;
                                }
                            } else {
                                // Default/Generic table columns fallback
                                activityHtml += `
                                    <th style="border:1px solid #000; padding:10px; width:8%;">Sr.No.</th>
                                    <th style="border:1px solid #000; padding:10px; width:15%;">Date</th>
                                    <th style="border:1px solid #000; padding:10px; width:62%;">Topic / Details</th>
                                    <th style="border:1px solid #000; padding:10px; width:15%;">Signature</th>
                                `;
                            }

                            activityHtml += `</tr></thead><tbody>`;

                            // DYNAMIC ROWS
                            chunk.forEach((log: any, lIdx: number) => {
                                if (log && log.isNoEntry) {
                                    // Calculate total columns based on category
                                    let colSpan = 5; // Default for ACADEMIC
                                    if (category === 'THESIS') colSpan = 5;
                                    else if (category === 'POSTER') colSpan = 6;
                                    else if (category === 'ROTATION') {
                                        if (isDRP) colSpan = 5;
                                        else colSpan = 7;
                                    }
                                    else if (category === 'FORMATIVE') colSpan = 7;
                                    else if (category === 'TERMINAL') colSpan = 4;
                                    else if (category === 'CURRICULAR_ACHIEVEMENTS') colSpan = 6;
                                    else if (category === 'EXTRACURRICULAR_ACHIEVEMENTS') colSpan = 5;
                                    else if (category === 'CLINICAL_EXP') {
                                        if (isClinicalActivity) colSpan = 8;
                                        else if (isLabActivity) colSpan = 6;
                                        else if (isFieldWork) colSpan = 7;
                                        else if (isHealthCamp) colSpan = 8;
                                        else colSpan = 6;
                                    }
                                    else {
                                        const needsMod = isGroupDiscussion || isSeminar || isCasePresentation;
                                        if (isTheoryLectures) colSpan = 3;
                                        else if (isBCBR) colSpan = 4;
                                        else if (isWorkshop) colSpan = 5;
                                        else if (isTeachingActivity) colSpan = 5;
                                        else if (isMeeting) colSpan = 6;
                                        else colSpan = needsMod ? 7 : (isJournal || isSeminar || isCasePresentation ? 6 : 5);
                                    }

                                    activityHtml += `
                                        <tr>
                                            <td colspan="${colSpan}" style="border:1px solid #000; padding:20px; text-align:center; color:#6b7280; font-style:italic;">No entries available for this activity.</td>
                                        </tr>
                                    `;
                                    return;
                                }

                                const globalIdx = (cIdx * chunkSize) + lIdx + 1;

                                const formatDate = (d: string, showTime = false) => {
                                    const dateObj = new Date(d);
                                    const options: Intl.DateTimeFormatOptions = { day: '2-digit', month: '2-digit', year: '2-digit' };
                                    if (showTime) {
                                        options.hour = '2-digit';
                                        options.minute = '2-digit';
                                        options.hour12 = true;
                                    }
                                    return dateObj.toLocaleString('en-IN', options);
                                };
                                const isAcademicDate = category === 'ACADEMIC' &&
                                    !activity.name.toLowerCase().includes('clinical activity') &&
                                    !activity.name.toLowerCase().includes('field work') &&
                                    !activity.name.toLowerCase().includes('health camp') &&
                                    !activity.name.toLowerCase().includes('lab activity');
                                let dateStr = log?.date ? formatDate(log.date, isAcademicDate) : (log ? '-' : '');
                                if (log?.endDate) {
                                    dateStr += ` - ${formatDate(log.endDate, isAcademicDate)}`;
                                }

                                if (category === 'THESIS') {
                                    activityHtml += `
                                    <tr style="page-break-inside:avoid; min-height:45px;">
                                        <td style="border:1px solid #000; padding:10px; text-align:center; font-weight:bold;">${globalIdx}</td>
                                        <td style="border:1px solid #000; padding:10px; text-align:center; vertical-align:middle;">${(log?.date || (log as any)?.start_date) ? formatDate(log?.date || (log as any)?.start_date) : ''}</td>
                                        <td style="border:1px solid #000; padding:10px; text-align:center; vertical-align:middle;">${(log?.endDate || (log as any)?.end_date) ? formatDate(log?.endDate || (log as any)?.end_date) : ''}</td>
                                         <td style="border:1px solid #000; padding:10px; vertical-align:middle; word-break:break-word; white-space:normal;">
                                             ${log ? `<div style="font-size:13px; color:#000;">${(log as any).detail_of_discussion || (log as any).detailOfDiscussion || log.setting || log.caseDescription || (log.topic !== mainTopic ? log.topic : '') || ''}</div>` : ''}
                                         </td>
                                        <td style="border:1px solid #000; padding:10px; text-align:center; vertical-align:middle;">${log ? getSignatureStatus(log, guideName) : ''}</td>
                                    </tr>
                                `;
                                } else if (category === 'CLINICAL_EXP') {
                                    if (isClinicalActivity) {
                                        activityHtml += `
                                        <tr style="page-break-inside:avoid; min-height:45px;">
                                            <td style="border:1px solid #000; padding:10px; text-align:center;">${log ? globalIdx : ''}</td>
                                            <td style="border:1px solid #000; padding:10px; text-align:center;">${log?.date ? formatDate(log.date) : ''}</td>
                                            <td style="border:1px solid #000; padding:10px;">
                                                <div style="font-weight:bold;">${log ? (log.patientName || log.patient_name || log.title || '') : ''}</div>
                                                <div style="font-size:11px; color:#666;">${log ? (log.patientAgeGender || log.patient_age_gender || log.ageGender || '') : ''}</div>
                                            </td>
                                            <td style="border:1px solid #000; padding:10px;">${log ? (log.procedureInvestigation || log.procedure_investigation || '-') : ''}</td>
                                            <td style="border:1px solid #000; padding:10px; text-align:center; font-weight:bold; color:#4338ca;">${log ? (log.clinicalRole || log.role || 'Observed') : ''}</td>
                                            <td style="border:1px solid #000; padding:10px; text-align:center; font-size:11px;">${log ? (log.moderatorName || log.moderator_name || '-') : ''}</td>
                                            <td style="border:1px solid #000; padding:10px; vertical-align:middle; font-size:10px; word-break:break-word; white-space:normal;">${log ? (log.facultyRemarks || log.faculty_remarks || log.feedback || '') : ''}</td>
                                            <td style="border:1px solid #000; padding:10px; text-align:center; vertical-align:middle;">${log ? getSignatureStatus(log, guideName) : ''}</td>
                                         </tr>
                                    `;
                                    } else if (isLabActivity) {
                                        activityHtml += `
                                        <tr style="page-break-inside:avoid; min-height:45px;">
                                            <td style="border:1px solid #000; padding:10px; text-align:center; vertical-align:middle;">${log ? globalIdx : ''}</td>
                                            <td style="border:1px solid #000; padding:10px; text-align:center; vertical-align:middle;">${log ? dateStr : ''}</td>
                                            <td style="border:1px solid #000; padding:10px; vertical-align:middle; font-weight:bold;">${log ? (log.topic || '') : ''}</td>
                                            <td style="border:1px solid #000; padding:10px; text-align:center; vertical-align:middle; font-size:11px;">${log ? (log.moderatorName || log.moderator_name || '-') : ''}</td>
                                            <td style="border:1px solid #000; padding:10px; vertical-align:middle; font-size:10px; word-break:break-word; white-space:normal;">${log ? (log.facultyRemarks || log.faculty_remarks || log.feedback || '') : ''}</td>
                                            <td style="border:1px solid #000; padding:10px; text-align:center; vertical-align:middle;">${log ? getSignatureStatus(log, guideName) : ''}</td>
                                        </tr>
                                        `;
                                    } else if (isFieldWork) {
                                        activityHtml += `
                                        <tr style="page-break-inside:avoid; min-height:45px;">
                                            <td style="border:1px solid #000; padding:10px; text-align:center; vertical-align:middle;">${log ? globalIdx : ''}</td>
                                            <td style="border:1px solid #000; padding:10px; text-align:center; vertical-align:middle;">${log ? dateStr : ''}</td>
                                            <td style="border:1px solid #000; padding:10px; vertical-align:middle; font-weight:bold;">${log ? (log.topic || '') : ''}</td>
                                            <td style="border:1px solid #000; padding:10px; vertical-align:middle; font-size:11px;">${log ? (log.caseDescription || log.case_description || log.description || '') : ''}</td>
                                            <td style="border:1px solid #000; padding:10px; text-align:center; vertical-align:middle; font-size:11px;">${log ? (log.moderatorName || log.moderator_name || '-') : ''}</td>
                                            <td style="border:1px solid #000; padding:10px; vertical-align:middle; font-size:10px; word-break:break-word; white-space:normal;">${log ? (log.facultyRemarks || log.faculty_remarks || log.feedback || '') : ''}</td>
                                            <td style="border:1px solid #000; padding:10px; text-align:center; vertical-align:middle;">${log ? getSignatureStatus(log, guideName) : ''}</td>
                                        </tr>
                                        `;
                                    } else if (isHealthCamp) {
                                        activityHtml += `
                                        <tr style="page-break-inside:avoid; min-height:45px;">
                                            <td style="border:1px solid #000; padding:10px; text-align:center; vertical-align:middle;">${log ? globalIdx : ''}</td>
                                            <td style="border:1px solid #000; padding:10px; text-align:center; vertical-align:middle;">${log ? dateStr : ''}</td>
                                            <td style="border:1px solid #000; padding:10px; text-align:center;">${log ? (log.duration || '-') : ''}</td>
                                            <td style="border:1px solid #000; padding:10px; font-weight:bold;">${log ? (log.title || log.topic || '') : ''}</td>
                                            <td style="border:1px solid #000; padding:10px; font-size:11px;">${log ? (log.description || log.caseDescription || log.case_description || '') : ''}</td>
                                            <td style="border:1px solid #000; padding:10px; font-size:11px;">${log ? (log.location || '-') : ''}</td>
                                            <td style="border:1px solid #000; padding:10px; vertical-align:middle; font-size:10px; word-break:break-word; white-space:normal;">${log ? (log.facultyRemarks || log.faculty_remarks || log.feedback || '') : ''}</td>
                                            <td style="border:1px solid #000; padding:10px; text-align:center; vertical-align:middle;">${log ? getSignatureStatus(log, guideName) : ''}</td>
                                        </tr>
                                        `;
                                    }
                                } else if (category === 'AETCOM') {
                                    activityHtml += `
                                        <tr style="page-break-inside:avoid; min-height:45px;">
                                            <td style="border:1px solid #000; padding:10px; text-align:center; vertical-align:middle;">${log ? globalIdx : ''}</td>
                                            <td style="border:1px solid #000; padding:10px; text-align:center; vertical-align:middle;">${log ? dateStr : ''}</td>
                                            <td style="border:1px solid #000; padding:10px; vertical-align:middle; word-break:break-word; white-space:normal;">
                                                 ${log ? `<strong>${log.topic || log.title || ''}</strong>` : ''}
                                             </td>
                                            <td style="border:1px solid #000; padding:10px; text-align:center; vertical-align:middle; font-size:11px;">${log ? (log.moderatorName || log.moderator_name || '') : ''}</td>
                                            <td style="border:1px solid #000; padding:10px; vertical-align:middle; font-size:10px; word-break:break-word; white-space:normal;">${log ? (log.feedback || log.facultyRemarks || log.faculty_remarks || '') : ''}</td>
                                            <td style="border:1px solid #000; padding:10px; text-align:center; vertical-align:middle;">${log ? getSignatureStatus(log, guideName) : ''}</td>
                                        </tr>
                                    `;
                                } else if (category === 'ACADEMIC') {
                                    const needsModeratorFeedback = isGroupDiscussion || isSeminar || isCasePresentation || isJournal || isMeeting || isGuestLecture;

                                    if (isBCBR) {
                                        activityHtml += `
                                        <tr style="page-break-inside:avoid; min-height:45px;">
                                            <td style="border:1px solid #000; padding:10px; text-align:center; vertical-align:middle;">${log ? globalIdx : ''}</td>
                                            <td style="border:1px solid #000; padding:10px; text-align:center; vertical-align:middle;">${log ? dateStr : ''}</td>
                                            <td style="border:1px solid #000; padding:10px; vertical-align:middle; word-break:break-word; white-space:normal;">
                                                 ${log ? `<strong>${log.topic || log.title || ''}</strong>` : ''}
                                             </td>

                                            <td style="border:1px solid #000; padding:10px; text-align:center; vertical-align:middle;">${log ? getSignatureStatus(log, guideName) : ''}</td>
                                        </tr>
                                        `;
                                    } else if (isWorkshop) {
                                        activityHtml += `
                                        <tr style="page-break-inside:avoid; min-height:45px;">
                                            <td style="border:1px solid #000; padding:10px; text-align:center; vertical-align:middle;">${log ? globalIdx : ''}</td>
                                            <td style="border:1px solid #000; padding:10px; text-align:center; vertical-align:middle;">${log ? dateStr : ''}</td>
                                            <td style="border:1px solid #000; padding:10px; text-align:center; vertical-align:middle;">${log ? (log.workshopType || log.workshop_type || '-') : ''}</td>
                                            <td style="border:1px solid #000; padding:10px; vertical-align:middle; word-break:break-word; white-space:normal;">
                                                 ${log ? `<strong>${log.topic || log.title || ''}</strong>` : ''}
                                             </td>

                                            <td style="border:1px solid #000; padding:10px; text-align:center; vertical-align:middle;">${log ? getSignatureStatus(log, guideName) : ''}</td>
                                        </tr>
                                        `;
                                    } else if (isTeachingActivity) {
                                        activityHtml += `
                                        <tr style="page-break-inside:avoid; min-height:45px;">
                                            <td style="border:1px solid #000; padding:10px; text-align:center; vertical-align:middle;">${log ? globalIdx : ''}</td>
                                            <td style="border:1px solid #000; padding:10px; text-align:center; vertical-align:middle;">${log ? dateStr : ''}</td>
                                            <td style="border:1px solid #000; padding:10px; vertical-align:middle; word-break:break-word; white-space:normal;">
                                                 ${log ? `<strong>${log.topic || log.title || ''}</strong>` : ''}
                                             </td>
                                            <td style="border:1px solid #000; padding:10px; text-align:center; vertical-align:middle; font-weight:bold;">${log ? (log.attendedBy || log.attended_by || '-') : ''}</td>
                                            <td style="border:1px solid #000; padding:10px; text-align:center; vertical-align:middle;">${log ? getSignatureStatus(log, guideName) : ''}</td>
                                        </tr>
                                        `;
                                    } else if (isMeeting) {
                                        activityHtml += `
                                        <tr style="page-break-inside:avoid; min-height:45px;">
                                            <td style="border:1px solid #000; padding:10px; text-align:center; vertical-align:middle;">${log ? globalIdx : ''}</td>
                                            <td style="border:1px solid #000; padding:10px; text-align:center; vertical-align:middle;">${log ? dateStr : ''}</td>
                                            <td style="border:1px solid #000; padding:10px; text-align:center; vertical-align:middle;">${log ? (log.meetingType || log.meeting_type || '-') : ''}</td>
                                            <td style="border:1px solid #000; padding:10px; vertical-align:middle; word-break:break-word; white-space:normal;">
                                                 ${log ? `<strong>${log.topic || log.title || ''}</strong>` : ''}
                                             </td>
                                            <td style="border:1px solid #000; padding:10px; text-align:center; vertical-align:middle; font-size:11px;">${log ? (log.moderatorName || log.moderator_name || '') : ''}</td>
                                            <td style="border:1px solid #000; padding:10px; text-align:center; vertical-align:middle;">${log ? getSignatureStatus(log, guideName) : ''}</td>
                                        </tr>
                                        `;
                                    } else if (isTheoryLectures) {
                                        activityHtml += `
                                        <tr style="page-break-inside:avoid; min-height:35px;">
                                            <td style="border:1px solid #000; padding:10px; text-align:center; vertical-align:middle;">${log ? globalIdx : ''}</td>
                                            <td style="border:1px solid #000; padding:10px; text-align:center; vertical-align:middle;">${log ? dateStr : ''}</td>
                                            <td style="border:1px solid #000; padding:10px; vertical-align:middle; word-break:break-word; white-space:normal;">
                                                 ${log ? `<strong>${log.topic || log.title || ''}</strong>` : ''}
                                             </td>
                                        </tr>
                                        `;
                                    } else {
                                        activityHtml += `
                                        <tr style="page-break-inside:avoid; min-height:35px;">
                                            <td style="border:1px solid #000; padding:10px; text-align:center; vertical-align:middle;">${log ? globalIdx : ''}</td>
                                            <td style="border:1px solid #000; padding:10px; text-align:center; vertical-align:middle;">${log ? dateStr : ''}</td>
                                            ${isCasePresentation ? `<td style="border:1px solid #000; padding:10px; text-align:center; vertical-align:middle; font-size:11px;">${log ? (log.patientId || log.patient_id || log.title || '') : ''}</td>` : ''}
                                            <td style="border:1px solid #000; padding:10px; vertical-align:middle; word-break:break-word; white-space:normal;">
                                                 ${log ? `<strong>${log.topic || log.title || ''}</strong>` : ''}
                                             </td>
                                            ${isGuestLecture ? `
                                                <td style="border:1px solid #000; padding:10px; text-align:center; vertical-align:middle; font-size:11px;">${log ? (log.guestName || log.guest_name || '') : ''}</td>
                                                <td style="border:1px solid #000; padding:10px; vertical-align:middle; font-size:10px; word-break:break-word; white-space:normal;">${log ? (log.guestDetails || log.guest_details || '') : ''}</td>
                                            ` : ''}
                                            ${(isJournal || isSeminar || isCasePresentation) ? `
                                                <td style="border:1px solid #000; padding:10px; text-align:center; vertical-align:middle;">
                                                    <span style="font-size:11px; font-weight:bold; color:#4338ca;">${log ? (log.presentedAttended || log.presented_attended || 'Attended') : ''}</span>
                                                </td>
                                            ` : ''}
                                            ${(needsModeratorFeedback && !isGuestLecture) ? `<td style="border:1px solid #000; padding:10px; text-align:center; vertical-align:middle; font-size:11px;">${log ? (log.moderatorName || log.moderator_name || log.moderatorId || log.moderator_id || log.moderator || '') : ''}</td>` : ''}
                                            ${(needsModeratorFeedback && !isGuestLecture) ? `<td style="border:1px solid #000; padding:10px; vertical-align:middle; font-size:10px; word-break:break-word; white-space:normal;">${log ? (log.feedback || log.facultyRemarks || log.faculty_remarks || '') : ''}</td>` : ''}
                                            <td style="border:1px solid #000; padding:10px; text-align:center; vertical-align:middle;">${log ? getSignatureStatus(log, guideName) : ''}</td>
                                        </tr>
                                        `;
                                    }
                                } else if (category === 'POSTER') {
                                    activityHtml += `
                                    <tr style="page-break-inside:avoid; min-height:35px;">
                                        <td style="border:1px solid #000; padding:10px; text-align:center; vertical-align:middle;">${log ? globalIdx : ''}</td>
                                        <td style="border:1px solid #000; padding:10px; text-align:center; vertical-align:middle;">${dateStr}</td>
                                        <td style="border:1px solid #000; padding:10px; vertical-align:middle;">${log ? (log.title || '-') : ''}</td>
                                        <td style="border:1px solid #000; padding:10px; vertical-align:middle; text-align:center;">${log ? (log.setting || '-') : ''}</td>
                                        <td style="border:1px solid #000; padding:10px; vertical-align:middle;">${log ? (log.topic || '-') : ''}</td>
                                        <td style="border:1px solid #000; padding:10px; text-align:center; vertical-align:middle;">${getSignatureStatus(log, guideName)}</td>
                                    </tr>
                                `;
                                } else if (category === 'CURRICULAR_ACHIEVEMENTS') {
                                    activityHtml += `
                                        <tr style="page-break-inside:avoid; min-height:45px;">
                                            <td style="border:1px solid #000; padding:10px; text-align:center; vertical-align:middle;">${log ? globalIdx : ''}</td>
                                            <td style="border:1px solid #000; padding:10px; text-align:center; vertical-align:middle;">${dateStr}</td>
                                            <td style="border:1px solid #000; padding:10px; vertical-align:middle;">${log ? (log.caseDescription || log.case_description || log.forum || '-') : ''}</td>
                                            <td style="border:1px solid #000; padding:10px; vertical-align:middle; font-weight:bold;">${log ? (log.topic || log.title || '-') : ''}</td>
                                            <td style="border:1px solid #000; padding:10px; text-align:center; vertical-align:middle; font-size:11px;">
                                                <span style="background:#e0e7ff; color:#4338ca; padding:2px 6px; border-radius:4px; font-weight:bold; text-transform:uppercase;">${log ? ((log as any).achievement_type || (log as any).type || '-') : ''}</span>
                                            </td>

                                            <td style="border:1px solid #000; padding:10px; text-align:center; vertical-align:middle;">${log ? getSignatureStatus(log, guideName) : ''}</td>
                                        </tr>
                                    `;
                                } else if (category === 'EXTRACURRICULAR_ACHIEVEMENTS') {
                                    activityHtml += `
                                        <tr style="page-break-inside:avoid; min-height:45px;">
                                            <td style="border:1px solid #000; padding:10px; text-align:center; vertical-align:middle;">${log ? globalIdx : ''}</td>
                                            <td style="border:1px solid #000; padding:10px; text-align:center; vertical-align:middle;">${dateStr}</td>
                                            <td style="border:1px solid #000; padding:10px; vertical-align:middle; font-weight:bold;">${log ? (log.topic || log.title || '-') : ''}</td>
                                            <td style="border:1px solid #000; padding:10px; text-align:center; vertical-align:middle; font-size:11px;">
                                                <span style="background:#e0e7ff; color:#4338ca; padding:2px 6px; border-radius:4px; font-weight:bold; text-transform:uppercase;">${log ? ((log as any).achievement_type || (log as any).type || '-') : ''}</span>
                                            </td>

                                            <td style="border:1px solid #000; padding:10px; text-align:center; vertical-align:middle;">${log ? getSignatureStatus(log, guideName) : ''}</td>
                                        </tr>
                                    `;
                                } else if (category === 'FORMATIVE') {
                                    activityHtml += `
                                        <tr style="page-break-inside:avoid; min-height:45px;">
                                            <td style="border:1px solid #000; padding:10px; text-align:center; vertical-align:middle;">${log ? globalIdx : ''}</td>
                                            <td style="border:1px solid #000; padding:10px; text-align:center; vertical-align:middle;">${dateStr}</td>
                                            <td style="border:1px solid #000; padding:10px; vertical-align:middle; font-weight:bold;">${log ? (log.topic || '-') : ''}</td>
                                            <td style="border:1px solid #000; padding:10px; text-align:center; vertical-align:middle;">${log ? (log.category || '-') : ''}</td>
                                            <td style="border:1px solid #000; padding:10px; text-align:center; vertical-align:middle; font-weight:bold;">${log ? (log.score || '-') : ''}</td>
                                            <td style="border:1px solid #000; padding:10px; vertical-align:middle; text-align:center;">${log ? (log.moderatorName || log.moderator_name || '-') : ''}</td>
                                            <td style="border:1px solid #000; padding:10px; text-align:center; vertical-align:middle;">${log ? getSignatureStatus(log, guideName) : ''}</td>
                                        </tr>
                                    `;
                                } else if (category === 'TERMINAL') {
                                    activityHtml += `
                                        <tr style="page-break-inside:avoid; min-height:45px;">
                                            <td style="border:1px solid #000; padding:10px; text-align:center; vertical-align:middle;">${log ? globalIdx : ''}</td>
                                            <td style="border:1px solid #000; padding:10px; text-align:center; vertical-align:middle;">${dateStr}</td>
                                            <td style="border:1px solid #000; padding:10px; vertical-align:middle; font-weight:bold;">Terminal Exam ${log ? (log.exam_number || log.examNumber || '-') : ''}</td>

                                            <td style="border:1px solid #000; padding:10px; text-align:center; vertical-align:middle;">${log ? getSignatureStatus(log, guideName) : ''}</td>
                                        </tr>
                                    `;
                                } else if (category === 'SYLLABUS') {
                                    // In SYLLABUS category, 'log' is actually a syllabus item object {sr, text}
                                    activityHtml += `
                                    <tr style="page-break-inside:avoid; min-height:40px;">
                                        <td style="border:1px solid #000; padding:12px 10px; text-align:center; font-weight:bold; vertical-align:middle;">${log.sr || (lIdx + 1)}</td>
                                        <td style="border:1px solid #000; padding:12px 15px; text-align:left; vertical-align:middle; font-size:13px;">${log.text || ''}</td>
                                        ${!isOrientationPhase ? `
                                        <td style="border:1px solid #000; padding:12px 10px; vertical-align:middle; text-align:center;">
                                            <div style="width:80%; border-bottom:1px solid #000; margin:10px auto; height:15px;"></div>
                                        </td>
                                        ` : ''}
                                    </tr>
                                `;
                                } else if (category === 'ROTATION') {
                                    if (isDRP) {
                                        activityHtml += `
                                        <tr style="page-break-inside:avoid; min-height:45px;">
                                            <td style="border:1px solid #000; padding:10px; text-align:center; font-weight:bold;">${globalIdx}</td>
                                            <td style="border:1px solid #000; padding:10px; text-align:center; vertical-align:middle;">${(log?.startDate || log?.date) ? formatDate(log.startDate || log.date) : ''}</td>
                                            <td style="border:1px solid #000; padding:10px; text-align:center; vertical-align:middle;">${(log?.endDate || (log as any)?.end_date) ? formatDate(log.endDate || (log as any).end_date) : ''}</td>
                                            <td style="border:1px solid #000; padding:10px; font-weight:bold;">${log ? (log.hospitalName || log.hospital_name || '-') : ''}</td>

                                            <td style="border:1px solid #000; padding:10px; text-align:center; vertical-align:middle;">${log ? getSignatureStatus(log, guideName) : ''}</td>
                                        </tr>
                                        `;
                                    } else {
                                        activityHtml += `
                                        <tr style="page-break-inside:avoid; min-height:45px;">
                                            <td style="border:1px solid #000; padding:10px; text-align:center; font-weight:bold;">${globalIdx}</td>
                                            <td style="border:1px solid #000; padding:10px; text-align:center; vertical-align:middle;">${(log?.startDate || log?.date) ? formatDate(log.startDate || log.date) : ''}</td>
                                            <td style="border:1px solid #000; padding:10px; text-align:center; vertical-align:middle;">${(log?.endDate || (log as any)?.end_date) ? formatDate(log.endDate || (log as any).end_date) : ''}</td>
                                            <td style="border:1px solid #000; padding:10px; font-weight:bold;">${log ? (log.rotationDepartment || log.rotation_department || log.department || log.department_name || '-') : ''}</td>
                                            <td style="border:1px solid #000; padding:10px; text-align:center; vertical-align:middle; font-size:11px;">${log ? (log.moderatorName || log.moderator_name || '-') : ''}</td>
                                            <td style="border:1px solid #000; padding:10px; vertical-align:middle; font-size:10px; word-break:break-word; white-space:normal;">${log ? (log.feedback || log.facultyRemarks || log.faculty_remarks || '') : ''}</td>
                                            <td style="border:1px solid #000; padding:10px; text-align:center; vertical-align:middle;">${log ? getSignatureStatus(log, guideName) : ''}</td>
                                        </tr>
                                        `;
                                    }
                                } else {
                                    activityHtml += `
                                    <tr style="page-break-inside:avoid;">
                                        <td style="border:1px solid #000; padding:10px; text-align:center; vertical-align:middle;">${log ? globalIdx : ''}</td>
                                        <td style="border:1px solid #000; padding:10px; text-align:center; vertical-align:middle;">${log ? dateStr : ''}</td>
                                        <td style="border:1px solid #000; padding:10px; vertical-align:middle;">
                                            <div style="font-weight:bold;">${log ? (log.title || '') : ''}</div>
                                            <div style="font-size:11px; font-style:italic;">${log ? (log.topic || '') : ''}</div>
                                        </td>
                                        <td style="border:1px solid #000; padding:10px; vertical-align:middle;">${log ? (log.caseDescription || '') : ''}</td>
                                        <td style="border:1px solid #000; padding:10px; text-align:center; vertical-align:middle;">${log ? getSignatureStatus(log, guideName) : ''}</td>
                                    </tr>
                                `;
                                }
                            });

                            activityHtml += `</tbody></table>`;
                            activityDiv.innerHTML = activityHtml;
                            finalContainer.appendChild(activityDiv);
                        });
                    });
                }
            });
    }

    // 6. TRAINEE FEEDBACK SECTION (If available)
    if (feedbackData) {
        const feedbackDiv = document.createElement('div');
        feedbackDiv.classList.add('page');
        feedbackDiv.style.padding = '60px 45px';
        feedbackDiv.style.pageBreakBefore = 'always';
        feedbackDiv.style.fontFamily = "'Times New Roman', serif";

        feedbackDiv.innerHTML = `
            <div style="text-align:center; font-size:24px; font-weight:bold; margin-bottom:40px; text-decoration: underline;">TRAINEE'S FEEDBACK FORM</div>
            <div style="font-size: 16px; line-height: 1.8; margin-top: 30px;">
                <p><strong>Experience during the PG course:</strong><br/>
                <span style="border-bottom: 1px dotted #000; display: block; min-height: 60px; padding: 5px;">${feedbackData.experience || 'Not filled'}</span></p>
                
                <p style="margin-top: 30px;"><strong>Difficulty / Problems encountered:</strong><br/>
                <span style="border-bottom: 1px dotted #000; display: block; min-height: 60px; padding: 5px;">${feedbackData.problems || 'Not filled'}</span></p>
                
                <p style="margin-top: 50px; text-align: right;"><strong>Signature of Candidate:</strong> ____________________</p>
                <p style="text-align: right;"><strong>Date:</strong> ${new Date().toLocaleDateString('en-IN')}</p>
            </div>
        `;
        finalContainer.appendChild(feedbackDiv);
    }
    // --- APPENDIX GENERATION ---
    let appendixHtml = '';
    let hasAnyAppendix = false;

    for (const section of filteredLogStructure) {
        let sectionHasEvidence = false;
        let sectionHtml = '';
        
        for (const activity of section.activities) {
            const activityLogs = getLogsForActivity(activity, section);
            // check which logs have a valid evidence
            const logsWithEvidence = activityLogs.filter((log: any) => {
                if (!log || log.isNoEntry) return false;
                const path = log.evidence || log.certificate_path || log.certificatePath || log.evidenceUrl || log.evidence_url || (log as any).filePath || (log as any).certificate;
                return !!path;
            });

            if (logsWithEvidence.length > 0) {
                sectionHasEvidence = true;
                hasAnyAppendix = true;
                
                const formatAppxDate = (d: string | undefined | null) => {
                    if (!d) return '';
                    const dateObj = new Date(d);
                    if (isNaN(dateObj.getTime())) return '';
                    return dateObj.toLocaleDateString('en-IN', { day: '2-digit', month: '2-digit', year: 'numeric' });
                };

                let imagesHtml = '';
                let index = 0;
                for (const log of logsWithEvidence) {
                    const dateStr = formatAppxDate(log.date || (log as any).start_date || log.startDate || '');
                    const topicStr = log.topic || log.title || (log as any).caseDescription || (log as any).hospitalName || (log as any).examNumber || '';
                    const rendered = await renderEvidenceImage(log, true);
                    
                    const logBlock = `
                        <div style="margin-bottom: 40px; text-align: center; border: 1px solid #ddd; padding: 20px; border-radius: 8px; page-break-inside: avoid; break-inside: avoid;">
                            <div style="font-size:16px; font-weight:bold; margin-bottom:15px; color:#333;">
                                ${dateStr ? `Date: ${dateStr}` : ''} ${dateStr && topicStr ? '|' : ''} ${topicStr ? `Topic / Details: ${topicStr}` : ''}
                            </div>
                            ${rendered}
                        </div>
                    `;

                    if (index === 0) {
                        imagesHtml += `
                            <div style="page-break-inside: avoid; break-inside: avoid; margin-top: 30px;">
                                <h3 style="text-decoration: underline; color: #2c3e50; margin-bottom: 15px;">Activity: ${getActivityDisplayName(activity.name)}</h3>
                                ${logBlock}
                            </div>
                        `;
                    } else {
                        imagesHtml += logBlock;
                    }
                    index++;
                }
                
                sectionHtml += imagesHtml;
            }
        }

        if (sectionHasEvidence) {
            appendixHtml += `
                <div class="page" style="padding: 60px 45px; page-break-before: always; font-family: 'Times New Roman', serif;">
                    <h2 style="text-align: center; text-transform: uppercase; font-size: 24px; border-bottom: 2px solid #000; padding-bottom: 10px; margin-bottom: 30px;">Section: ${section.name}</h2>
                    ${sectionHtml}
                </div>
            `;
        }
    }

    if (hasAnyAppendix) {
        // Create an Appendix Title Page
        const appendixTitle = document.createElement('div');
        appendixTitle.classList.add('page');
        appendixTitle.style.pageBreakBefore = 'always';
        appendixTitle.innerHTML = `
            <div style="height: 1000px; display: flex; flex-direction: column; justify-content: center; align-items: center; font-family: 'Times New Roman', serif;">
                <div style="font-size: 42px; font-weight: bold; text-align: center; line-height: 1.5; text-transform: uppercase; letter-spacing: 4px;">
                    APPENDIX<br/>
                    <span style="font-size:24px; font-weight: normal; letter-spacing: 2px;">(Attachments & Certificates)</span>
                </div>
            </div>
        `;
        finalContainer.appendChild(appendixTitle);

        // Append the rest of the appendix pages
        const tempDiv = document.createElement('div');
        tempDiv.innerHTML = appendixHtml;
        Array.from(tempDiv.children).forEach(child => {
            finalContainer.appendChild(child);
        });
    }
    // --- END APPENDIX GENERATION ---

    // Wrap in a standard container for reliable rendering
    const finalContent = `<div class="preview-container" style="width:210mm; margin:0 auto; background: white !important; color: black !important; display: block !important; opacity: 1 !important; visibility: visible !important;">${finalContainer.innerHTML}</div>`;

    // Construct the full HTML document with embedded styles for maximum compatibility
    return `
        <!DOCTYPE html>
        <html>
            <head>
                <meta charset="UTF-8">
                <style>
                    ${styleText}
                    
                    table td {
                        word-break: break-word !important;
                        white-space: normal !important;
                    }

                    /* Force visibility for PDF generation */
                    html, body { 
                        background: white !important; 
                        color: black !important;
                        margin: 0 !important;
                        padding: 0 !important;
                        width: 210mm;
                        display: block !important;
                        opacity: 1 !important;
                    }
                    .page {
                        background: white !important;
                        color: black !important;
                        overflow: visible !important;
                        box-shadow: none !important;
                        border: none !important;
                        page-break-after: always !important;
                        display: block !important;
                        visibility: visible !important;
                        position: relative !important;
                        width: 210mm !important;
                        min-height: 297mm !important;
                        height: auto !important;
                        box-sizing: border-box !important;
                        opacity: 1 !important;
                    }
                    .preview-container { 
                        background: white !important; 
                        color: black !important;
                        width: 210mm !important;
                        display: block !important;
                        opacity: 1 !important;
                    }
                    * {
                        -webkit-print-color-adjust: exact !important;
                        color-adjust: exact !important;
                        box-sizing: border-box !important;
                    }
                </style>
            </head>
            <body>
                ${finalContent}
            </body>
        </html>
    `;
};

/**
 * Generates a PDF Blob for preview or download
 */
export const generateLogbookBlob = async (user: User, logs: LogEntry[], department?: string, orgData?: any, logStructure?: any[], aetcomGradesMap?: any, feedbackData?: any): Promise<Blob> => {
    const html = await buildLogbookHtml(user, logs, department, orgData, logStructure, aetcomGradesMap, feedbackData);

    const opt = {
        margin: 0,
        filename: `Logbook_${user.name.replace(/\s+/g, '_')}.pdf`,
        image: { type: 'jpeg' as const, quality: 0.98 },
        html2canvas: {
            scale: 1, // Reduced from 2 to prevent blank pages on some browsers
            useCORS: true,
            logging: true,
            letterRendering: true,
            allowTaint: true,
            backgroundColor: '#ffffff'
        },
        jsPDF: {
            unit: 'mm' as const,
            format: 'a4' as const,
            orientation: 'portrait' as const
        },
        pagebreak: { mode: ['css', 'legacy', 'avoid-all'] }
    };

    return await html2pdf().set(opt).from(html).output('blob');
};

/**
 * Generates a dynamic logbook PDF and saves it
 */
export const generateLogbookDynamic = async (user: User, logs: LogEntry[], department?: string, orgData?: any, logStructure?: any[], aetcomGradesMap?: any) => {
    try {
        const blob = await generateLogbookBlob(user, logs, department, orgData, logStructure, aetcomGradesMap);
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `Logbook_${user.name.replace(/\s+/g, '_')}.pdf`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    } catch (error: any) {
        console.error('Error generating logbook PDF:', error);
        alert('Failed to generate logbook PDF. Please try again.');
    }
};


