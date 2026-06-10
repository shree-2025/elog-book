<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# NMC CBME Digital Logbook (eLogbook) — Frontend

Welcome to the frontend application of the **NMC CBME Digital Logbook** (eLogbook), an intelligent digital ecosystem designed for modern medical institutions. This application fully complies with the National Medical Commission (NMC) Competency Based Medical Education (CBME) guidelines, replacing traditional paper/spreadsheet-based logging with an orchestrated, audit-grade workspace.

---

## 🌟 Key Features

### 👨‍🎓 Student Cockpit
* **Structured Case Logging:** Fast, template-based logging mapped directly to NMC-mandated competencies.
* **AI-Assisted Guidance:** Smart validation, learning objective suggestions, and real-time correction nudges.
* **Media & Evidence Upload:** Direct attachment of camera evidence, documents, and voice-annotated descriptions.
* **Offline-First Logging:** Queue logs during ward visits; automatic synchronization when internet connectivity is restored.

### 👩‍🏫 Faculty Validation Portal
* **Priority Assessment Queues:** Review pending submissions instantly sorted by posting or urgency.
* **One-Click Actions:** Fast-track approvals, request corrections, or append localized contextual feedback.
* **Escalation Workflows:** Seamless routing of complex or edge-case validations to Department Heads (HODs).

### 🏢 Department & Institution Leadership
* **Cross-Campus Compliance:** High-level dashboards to surface learning gaps, tracking progress, and departmental risk alerts.
* **Audit & Inspection Readiness:** Instant generation of exportable student dossiers, audit logs, and compliance portfolios.
* **Multi-Tenant Operations:** Segregated views for HODs, coordinators, and administrators with role-based alerts.

---

## 🛠️ Tech Stack

* **Core Framework:** [React 19](https://react.dev/) with [TypeScript](https://www.typescriptlang.org/)
* **Build Tooling:** [Vite](https://vite.dev/)
* **Styling:** [Tailwind CSS](https://tailwindcss.com/)
* **Icons:** [Lucide React](https://lucide.dev/)
* **Data Visualization:** [Recharts](https://recharts.org/)
* **Export Libraries:** `jsPDF`, `jspdf-autotable`, `html2pdf.js`, and `xlsx` (Excel exports)
* **HTTP Client:** [Axios](https://axios-http.com/)

---

## 🚀 Getting Started

### Prerequisites
* **Node.js** (v18 or higher recommended)
* **NPM** (v9 or higher)

### Installation
1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```

### Configuration
Configure the environment variables by editing or creating `.env` in the root of the frontend folder:
```env
VITE_API_URL=http://localhost:5002/api
```

### Running the App
* **Development Server:**
  ```bash
  npm run dev
  ```
  This spins up a local server (typically at `http://localhost:5173/`).
* **Production Build:**
  ```bash
  npm run build
  ```
  Compiles and minifies assets into the `dist/` directory for deployment.

---

## 🖼️ Image asset used in this README

This README uses a GitHub user-attachment banner image for visual representation:
* **Source URL:** `https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6`
* **Alt text:** `GHBanner`
* **Layout dimensions:** `1200` width × `475` height (pixels)

