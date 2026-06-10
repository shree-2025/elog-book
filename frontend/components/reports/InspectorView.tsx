import React, { useState } from 'react';
import { User, UserRole } from '../../types';
import AdminDashboard from '../../pages/Admin/AdminDashboard';
import { FileText, Lock, Eye } from 'lucide-react';
import { GoogleGenAI } from '@google/genai';
import { useError } from '../common/GlobalErrorHandler';

const InspectorView = ({ user }: { user: User }) => {
  const [report, setReport] = useState<string>('');
  const [generating, setGenerating] = useState(false);
  const { showError } = useError();

  const generateReport = async () => {
    if (!process.env.API_KEY) {
      setReport("Simulation: API Key not configured. \n\nCompliance Summary: \n- Total Logs: 154\n- Pass Rate: 92%\n- Anomalies: None.");
      return;
    }

    setGenerating(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const model = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: "Generate a formal NMC Inspection Summary Report based on simulated data: 85% completion, 12 active students, 0 critical risks. Tone: Formal, Regulatory."
      });
      setReport(model.text);
    } catch(e: any) {
      showError(e.message || "Failed to generate report");
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="bg-red-50 border border-red-200 p-4 rounded-lg flex justify-between items-center">
        <div className="flex items-center gap-3">
          <Lock className="text-red-600" size={24} />
          <div>
            <h3 className="text-red-800 font-bold">Inspection Mode Active</h3>
            <p className="text-red-600 text-sm">Read-only access enabled. All actions are logged under INSPECTOR role.</p>
          </div>
        </div>
        <div className="text-right">
           <p className="text-xs text-red-500 font-mono">SESSION ID: INS-2023-X99</p>
           <p className="text-xs text-red-500 font-mono">TIMEOUT: 45:00 MIN</p>
        </div>
      </div>

      <div className="flex justify-end gap-4">
        <button 
          onClick={generateReport}
          disabled={generating}
          className="flex items-center gap-2 bg-slate-800 text-white px-4 py-2 rounded shadow hover:bg-slate-700"
        >
          <FileText size={16} /> 
          {generating ? 'Generating Summary...' : 'Generate NMC Summary Report'}
        </button>
      </div>

      {report && (
        <div className="bg-white p-6 rounded shadow border animate-fade-in">
          <h4 className="font-bold border-b pb-2 mb-4">Executive Summary</h4>
          <pre className="whitespace-pre-wrap font-sans text-sm text-gray-700 leading-relaxed">{report}</pre>
        </div>
      )}

      <div className="opacity-75 pointer-events-none select-none grayscale-[0.5]">
        <AdminDashboard user={{...user, role: UserRole.ACADEMIC_OFFICE}} />
        <div className="absolute inset-0 z-10 bg-transparent cursor-not-allowed"></div>
      </div>
    </div>
  );
};

export default InspectorView;