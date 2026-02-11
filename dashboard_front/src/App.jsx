import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import Shell from "./layout/Shell.jsx";

import Dashboard from "./pages/Dashboard.jsx";
import ImportData from "./pages/ImportData.jsx";
import Classes from "./pages/Classes.jsx";
import SubjectTeacher from "./pages/SubjectTeacher.jsx";
import StudentProfile from "./pages/StudentProfile.jsx";
import Settings from "./pages/Settings.jsx";

export default function App() {
  return (
    <Shell>
      <Routes>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/import" element={<ImportData />} />
        <Route path="/classes" element={<Classes />} />
        <Route path="/subject-teacher" element={<SubjectTeacher />} />
        <Route path="/student" element={<StudentProfile />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </Shell>
  );
}
