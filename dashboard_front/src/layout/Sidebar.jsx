import React, { useMemo, useState } from "react";
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Upload,
  School,
  GraduationCap,
  UserRound,
  Settings as SettingsIcon,
} from "lucide-react";

function NavItem({ to, icon, label }) {
  return (
    <NavLink to={to} className={({ isActive }) => "navItem" + (isActive ? " active" : "")}>
      <div className="navIcon">{icon}</div>
      <div className="navText">{label}</div>
    </NavLink>
  );
}

function FilterSelect({ label, value, setValue, options }) {
  return (
    <div className="filter">
      <div className="filterLabel">{label}</div>
      <select className="sidebarSelect" value={value} onChange={(e) => setValue(e.target.value)}>
        {options.map((o) => (
          <option key={o} value={o}>{o}</option>
        ))}
      </select>
    </div>
  );
}

export default function Sidebar() {
  const yearOptions = useMemo(() => ["תשפ״ד (2023–2024)", "תשפ״ה (2024–2025)"], []);
  const periodOptions = useMemo(() => ["רבעון א׳ מול רבעון ב׳", "מחצית א׳ מול מחצית ב׳"], []);
  const classOptions = useMemo(() => ["הכל (י׳1–י׳4)", "י׳1", "י׳2", "י׳3", "י׳4"], []);
  const subjectOptions = useMemo(() => ["הכל", "מתמטיקה", "אנגלית", "עברית", "מדעים", "היסטוריה", "ספורט"], []);
  const teacherOptions = useMemo(() => ["הכל", "רועי כהן", "דנה לוי", "יוסי מזרחי"], []);

  const [year, setYear] = useState(yearOptions[0]);
  const [period, setPeriod] = useState(periodOptions[0]);
  const [cls, setCls] = useState(classOptions[0]);
  const [subject, setSubject] = useState(subjectOptions[0]);
  const [teacher, setTeacher] = useState(teacherOptions[0]);

  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brandMark" />
        <div className="brandText">
          <div className="brandTitle">EduDash BI</div>
          <div className="brandSub">דשבורד פדגוגי</div>
        </div>
      </div>

      <nav className="nav">
        <NavItem to="/dashboard" icon={<LayoutDashboard size={18} />} label="לוח בקרה" />
        <NavItem to="/import" icon={<Upload size={18} />} label="טעינת נתונים" />
        <NavItem to="/classes" icon={<School size={18} />} label="כיתות" />
        <NavItem to="/subject-teacher" icon={<GraduationCap size={18} />} label="מקצוע/מורה" />
        <NavItem to="/student" icon={<UserRound size={18} />} label="כרטיס תלמיד" />

        <div className="navSection">מסננים</div>

        <FilterSelect label="שנת לימודים" value={year} setValue={setYear} options={yearOptions} />
        <FilterSelect label="השוואת תקופות" value={period} setValue={setPeriod} options={periodOptions} />
        <FilterSelect label="כיתה" value={cls} setValue={setCls} options={classOptions} />
        <FilterSelect label="מקצוע" value={subject} setValue={setSubject} options={subjectOptions} />
        <FilterSelect label="מורה" value={teacher} setValue={setTeacher} options={teacherOptions} />
      </nav>

      <div className="sidebarFooter">
        <NavLink to="/settings" className={({ isActive }) => "ghostBtn" + (isActive ? " activeBtn" : "")}>
          <SettingsIcon size={18} />
          <span>ניהול מערכת</span>
        </NavLink>

        <div className="userPill">
          <div className="userDot" />
          <div className="userText">
            <div className="userName">admin@school.edu</div>
            <div className="userRole">מנהל/רכז שכבה</div>
          </div>
        </div>
      </div>
    </aside>
  );
}
