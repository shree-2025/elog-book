const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, '..', 'frontend', 'pages', 'student', 'ClinicalExperience.tsx');
let content = fs.readFileSync(filePath, 'utf8');

// 1. Let's make sure the table cells have expandable-cell where needed and inputs have the correct classes.
// Replace the isHealthCamp section
const oldHealthCamp = `                                             ) : isHealthCamp ? (
                                                 <>
                                                     <td className="px-4 py-4">
                                                         {editingId === log.id ? (
                                                             <input
                                                                 value={editFormData.duration}
                                                                 onChange={(e) => setEditFormData({ ...editFormData, duration: e.target.value })}
                                                                 className="w-full bg-white border border-blue-200 rounded-lg px-3 py-2 text-[12px]"
                                                             />
                                                         ) : (
                                                             <div className="text-slate-600 text-[12px] font-medium">
                                                                 {log.duration}
                                                             </div>
                                                         )}
                                                     </td>
                                                     <td className="px-4 py-4">
                                                         {editingId === log.id ? (
                                                             <input
                                                                 value={editFormData.title}
                                                                 onChange={(e) => setEditFormData({ ...editFormData, title: e.target.value })}
                                                                 className="w-full bg-white border border-blue-200 rounded-lg px-3 py-2 text-[12px]"
                                                             />
                                                         ) : (
                                                             <div className="font-bold text-slate-700 text-[13px]">
                                                                 {log.title}
                                                             </div>
                                                         )}
                                                     </td>
                                                     <td className="px-4 py-4">
                                                         {editingId === log.id ? (
                                                             <textarea
                                                                 value={editFormData.caseDescription}
                                                                 onChange={(e) => setEditFormData({ ...editFormData, caseDescription: e.target.value })}
                                                                 className="w-full bg-white border border-blue-200 rounded-lg px-3 py-2 text-[12px]"
                                                             />
                                                         ) : (
                                                             <div className="text-[11px] text-slate-500">
                                                                 {log.description}
                                                             </div>
                                                         )}
                                                     </td>
                                                     <td className="px-4 py-4">
                                                         {editingId === log.id ? (
                                                             <input
                                                                 value={editFormData.location}
                                                                 onChange={(e) => setEditFormData({ ...editFormData, location: e.target.value })}
                                                                 className="w-full bg-white border border-blue-200 rounded-lg px-3 py-2 text-[12px]"
                                                             />
                                                         ) : (
                                                             <div className="text-slate-600 text-[12px] font-medium">
                                                                 {log.location}
                                                             </div>
                                                         )}
                                                     </td>`;

const newHealthCamp = `                                             ) : isHealthCamp ? (
                                                 <>
                                                     <td className="px-4 py-4 expandable-cell">
                                                         {editingId === log.id ? (
                                                             <input
                                                                 value={editFormData.duration}
                                                                 onChange={(e) => setEditFormData({ ...editFormData, duration: e.target.value })}
                                                                 className="expandable-input w-full bg-white border border-blue-200 rounded-lg px-3 py-2 text-[12px] outline-none focus:border-blue-500 shadow-sm"
                                                             />
                                                         ) : (
                                                             <div className="text-slate-600 text-[12px] font-medium">
                                                                 {log.duration}
                                                             </div>
                                                         )}
                                                     </td>
                                                     <td className="px-4 py-4 expandable-cell">
                                                         {editingId === log.id ? (
                                                             <input
                                                                 value={editFormData.title}
                                                                 onChange={(e) => setEditFormData({ ...editFormData, title: e.target.value })}
                                                                 className="expandable-input w-full bg-white border border-blue-200 rounded-lg px-3 py-2 text-[12px] outline-none focus:border-blue-500 shadow-sm"
                                                             />
                                                         ) : (
                                                             <div className="font-bold text-slate-700 text-[13px]">
                                                                 {log.title}
                                                             </div>
                                                         )}
                                                     </td>
                                                     <td className="px-4 py-4 expandable-cell">
                                                         {editingId === log.id ? (
                                                             <textarea
                                                                 value={editFormData.caseDescription}
                                                                 onChange={(e) => setEditFormData({ ...editFormData, caseDescription: e.target.value })}
                                                                 className="expandable-textarea w-full bg-white border border-blue-200 rounded-lg px-3 py-2 text-[12px] outline-none focus:border-blue-500 shadow-sm"
                                                             />
                                                         ) : (
                                                             <div className="text-[11px] text-slate-500">
                                                                 {log.description}
                                                             </div>
                                                         )}
                                                     </td>
                                                     <td className="px-4 py-4 expandable-cell">
                                                         {editingId === log.id ? (
                                                             <input
                                                                 value={editFormData.location}
                                                                 onChange={(e) => setEditFormData({ ...editFormData, location: e.target.value })}
                                                                 className="expandable-input w-full bg-white border border-blue-200 rounded-lg px-3 py-2 text-[12px] outline-none focus:border-blue-500 shadow-sm"
                                                             />
                                                         ) : (
                                                             <div className="text-slate-600 text-[12px] font-medium">
                                                                 {log.location}
                                                             </div>
                                                         )}
                                                     </td>`;

// 2. Replace the default branch
const oldDefault = `                                             ) : (
                                                 <>
                                                     <td className="px-4 py-4">
                                                         {editingId === log.id ? (
                                                             <input
                                                                 value={editFormData.setting}
                                                                 onChange={(e) => setEditFormData({ ...editFormData, setting: e.target.value })}
                                                                 className="w-full bg-white border border-blue-200 rounded-lg px-3 py-2 text-[12px]"
                                                             />
                                                         ) : (
                                                             <div className="font-bold text-slate-700 text-[13px]">
                                                                 {log.setting}
                                                             </div>
                                                         )}
                                                     </td>
                                                     <td className="px-4 py-4">
                                                         {editingId === log.id ? (
                                                             <input
                                                                 value={editFormData.topic}
                                                                 onChange={(e) => setEditFormData({ ...editFormData, topic: e.target.value })}
                                                                 className="w-full bg-white border border-blue-200 rounded-lg px-3 py-2 text-[12px]"
                                                             />
                                                         ) : (
                                                             <div className="text-[12px] text-slate-500">
                                                                 {log.topic}
                                                             </div>
                                                         )}
                                                     </td>
                                                 </>
                                             )}`;

const newDefault = `                                             ) : (
                                                 <>
                                                     <td className="px-4 py-4 expandable-cell">
                                                         {editingId === log.id ? (
                                                             <input
                                                                 value={editFormData.setting}
                                                                 onChange={(e) => setEditFormData({ ...editFormData, setting: e.target.value })}
                                                                 className="expandable-input w-full bg-white border border-blue-200 rounded-lg px-3 py-2 text-[12px] outline-none focus:border-blue-500 shadow-sm"
                                                             />
                                                         ) : (
                                                             <div className="font-bold text-slate-700 text-[13px]">
                                                                 {log.setting}
                                                             </div>
                                                         )}
                                                     </td>
                                                     <td className="px-4 py-4 expandable-cell">
                                                         {editingId === log.id ? (
                                                             <input
                                                                 value={editFormData.topic}
                                                                 onChange={(e) => setEditFormData({ ...editFormData, topic: e.target.value })}
                                                                 className="expandable-input w-full bg-white border border-blue-200 rounded-lg px-3 py-2 text-[12px] outline-none focus:border-blue-500 shadow-sm"
                                                             />
                                                         ) : (
                                                             <div className="text-[12px] text-slate-500">
                                                                 {log.topic}
                                                             </div>
                                                         )}
                                                     </td>
                                                 </>
                                             )}`;

// Apply replacements
let replacedCount = 0;
if (content.includes(oldHealthCamp)) {
  content = content.replace(oldHealthCamp, newHealthCamp);
  replacedCount++;
} else {
  console.log("oldHealthCamp block not found exact match!");
}

if (content.includes(oldDefault)) {
  content = content.replace(oldDefault, newDefault);
  replacedCount++;
} else {
  console.log("oldDefault block not found exact match!");
}

fs.writeFileSync(filePath, content, 'utf8');
console.log(`Successfully completed replacements! Count: ${replacedCount}`);
