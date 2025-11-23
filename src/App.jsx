import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { WorkspaceProvider } from './context/WorkspaceContext';
import DashboardLayout from './layouts/DashboardLayout';
import WelcomePage from './pages/WelcomePage';
import WorkspacePage from './pages/WorkspacePage';

function App() {
  return (
    <WorkspaceProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<DashboardLayout />}>
            <Route index element={<WelcomePage />} />
            <Route path="workspace/:workspaceId" element={<WorkspacePage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </WorkspaceProvider>
  );
}

export default App;
