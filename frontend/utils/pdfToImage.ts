import * as pdfjsLib from 'pdfjs-dist';
import pdfWorker from 'pdfjs-dist/build/pdf.worker.mjs?url';

// Use jsDelivr CDN worker matching the exact pdfjs-dist version as the primary source
// to avoid Vite bundling, local MIME type issues, and cross-origin worker script blocking.
// Fallback to local Vite worker URL if the network/CDN is offline or fails.
try {
    pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdn.jsdelivr.net/npm/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`;
} catch (e) {
    console.warn('Failed to set pdfjs-dist worker from CDN, falling back to local bundle worker:', e);
    pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorker;
}

export const convertPdfToImages = async (pdfUrl: string): Promise<string[]> => {
    try {
        let loadingTask;
        
        try {
            // First attempt: Manual fetch to ensure headers/credentials are handled
            const response = await fetch(pdfUrl);
            if (!response.ok) {
                throw new Error(`Failed to fetch PDF: ${response.statusText}`);
            }
            const arrayBuffer = await response.arrayBuffer();
            loadingTask = pdfjsLib.getDocument({ data: new Uint8Array(arrayBuffer) });
        } catch (fetchError) {
            console.warn('Manual PDF fetch failed, falling back to direct URL loader in PDF.js:', fetchError);
            // Second attempt: Pass the URL directly to PDF.js getDocument which uses custom XHR/Fetch internally
            loadingTask = pdfjsLib.getDocument({ 
                url: pdfUrl,
                withCredentials: true
            });
        }

        const pdf = await loadingTask.promise;
        const numPages = pdf.numPages;
        const images: string[] = [];

        for (let pageNum = 1; pageNum <= numPages; pageNum++) {
            const page = await pdf.getPage(pageNum);
            const viewport = page.getViewport({ scale: 1.5 }); // Adjust scale for better quality if needed

            const canvas = document.createElement('canvas');
            const context = canvas.getContext('2d');
            if (!context) continue;

            canvas.height = viewport.height;
            canvas.width = viewport.width;

            const renderContext = {
                canvasContext: context,
                viewport: viewport,
                canvas: canvas, // satisfy latest pdf.js types
            } as any;

            await page.render(renderContext).promise;
            images.push(canvas.toDataURL('image/png'));
        }

        return images;
    } catch (error: any) {
        console.error('Error converting PDF to images:', error);
        return [`ERROR_PDF: ${error.message || error.toString()}`];
    }
};
