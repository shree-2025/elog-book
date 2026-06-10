import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';
import { ErrorProvider, GlobalErrorBoundary } from './components/common/GlobalErrorHandler';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

console.log('Starting application...');

const rootElement = document.getElementById('root');
if (!rootElement) {
  console.error("Context: Root element not found");
  throw new Error("Could not find root element to mount to");
}

console.log('Root element found, creating root');

const MainRouter = () => (
  <Router>
    <Routes>
      <Route path="/*" element={<App />} />
    </Routes>
  </Router>
);

try {
  const root = ReactDOM.createRoot(rootElement);
  console.log('Root created, rendering app');
  root.render(
    <React.StrictMode>
      <GlobalErrorBoundary>
        <ErrorProvider>
          <MainRouter />
        </ErrorProvider>
      </GlobalErrorBoundary>
    </React.StrictMode>
  );
  console.log('Render called');
} catch (e) {
  console.error('Fatal Error during mount:', e);
}