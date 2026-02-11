import React, { useState } from "react";
import { Bell, Download, Search } from "lucide-react";
import { useLocation } from "react-router-dom";
import { useUi } from "../ui/UiContext.jsx";

const titles = {
  "/dashboard": { t: "לוח הבקרה המרכזי", s: "מבט על שכבה • KPI • השוואות" },
  "/import": { t: "טעינת נתונים", s: "Drag & Drop • ולידציה • תקופות" },
  "/classes": { t: "מבט כיתתי", s: "כיתה • מפת חום • מצטיינים/מאתגרים" },
  "/subject-teacher": { t: "מבט מקצוע/מורה", s: "התפלגות ציונים • השוואת כיתות" },
  "/student": { t: "כרטיס תלמיד", s: "רדאר ציונים • מד חיסורים • השוואת תקופות" },
  "/settings": { t: "ניהול מערכת", s: "הגדרות • תצורה • ייצוא" },
};

export default function Topbar() {
  const loc = useLocation();
  const meta = titles[loc.pathname] ?? titles["/dashboard"];
  const { pushToast, openModal, closeModal } = useUi();
  const [q, setQ] = useState("");

  const openExport = () => {
    openModal({
      title: "יצוא דוחות",
      body: (
        <div className="bullets">
          <div>בחר פורמט יצוא (דמו):</div>
          <div className="btnRow" style={{ marginTop: 10 }}>
            <button className="ghostAction" type="button" onClick={() => { pushToast("יצוא PDF (דמו)"); closeModal(); }}>PDF</button>
            <button className="ghostAction" type="button" onClick={() => { pushToast("יצוא Excel (דמו)"); closeModal(); }}>Excel</button>
            <button className="ghostAction" type="button" onClick={() => { pushToast("יצוא CSV (דמו)"); closeModal(); }}>CSV</button>
          </div>
        </div>
      ),
    });
  };

  const openNotif = () => {
    openModal({
      title: "התראות",
      body: (
        <div className="bullets">
          <div>• 2 תלמידים ירדו מתחת ל־55 במתמטיקה</div>
          <div>• נוכחות י׳2 ירדה ב־1.2% השבוע</div>
          <div>• הועלה קובץ ציונים חדש (דמו)</div>
        </div>
      ),
    });
  };

  return (
    <div className="topbar">
      <div className="topRight">
        <div className="pageTitle">{meta.t}</div>
        <div className="pageSub">{meta.s}</div>
      </div>

      <div className="topLeft">
        <div className="search">
          <Search size={16} className="searchIcon" />
          <input
            placeholder="חפש תלמיד/כיתה/מורה/מקצוע..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") pushToast(`חיפוש: "${q || "…"}" (דמו)`);
            }}
          />
        </div>

        <button className="primaryBtn" onClick={openExport} type="button">
          <Download size={16} />
          <span>יצוא</span>
        </button>

        <button className="iconBtn" onClick={openNotif} type="button" aria-label="Notifications">
          <Bell size={18} />
        </button>
      </div>
    </div>
  );
}
