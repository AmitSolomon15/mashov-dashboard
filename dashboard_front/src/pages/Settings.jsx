import React, { useState } from "react";
import Card from "../components/Card.jsx";
import { useUi } from "../ui/UiContext.jsx";

export default function Settings() {
  const { pushToast, openModal, closeModal } = useUi();
  const [lang, setLang] = useState("עברית");
  const [view, setView] = useState("גרפים + טבלאות");

  const save = () => pushToast(`נשמר (דמו): ${lang} • ${view}`, "ok");
  const reset = () => { setLang("עברית"); setView("גרפים + טבלאות"); pushToast("אופס (דמו)", "info"); };

  const exportDemo = (fmt) => {
    openModal({
      title: `ייצוא ${fmt} (דמו)`,
      body: <div className="bullets"><div>נוצר קובץ {fmt} (דמו).</div><div className="smallMuted">בהמשך יחובר backend.</div></div>,
      actions: [{ label: "אישור", variant: "primary", onClick: () => { pushToast(`OK (${fmt})`, "ok"); closeModal(); } }],
    });
  };

  return (
    <div className="page">
      <div className="pageHeader">
        <div>
          <div className="hTitle">ניהול מערכת</div>
          <div className="hSub">כל הכפתורים פעילים (דמו): שמירה/איפוס/ייצוא.</div>
        </div>
        <div className="hActions">
          <button className="primaryBtn" type="button" onClick={save}>שמור</button>
          <button className="ghostAction" type="button" onClick={reset}>איפוס</button>
        </div>
      </div>

      <div className="grid2">
        <Card title="הגדרות תצוגה" rightAction={<span className="smallMuted">RTL מלא</span>}>
          <div className="formRow">
            <div className="field">
              <div className="label">שפה</div>
              <select className="select" value={lang} onChange={(e) => setLang(e.target.value)}>
                <option>עברית</option>
                <option>English</option>
              </select>
            </div>
            <div className="field">
              <div className="label">תצוגה</div>
              <select className="select" value={view} onChange={(e) => setView(e.target.value)}>
                <option>גרפים + טבלאות</option>
                <option>טבלאות בלבד</option>
              </select>
            </div>
          </div>
        </Card>

        <Card title="ייצוא" rightAction={<span className="smallMuted">Demo</span>}>
          <div className="bullets">
            <div>• כאן אפשר לבדוק שכפתורים לא מתים.</div>
            <div>• הפעולה כרגע: Modal + Toast.</div>
          </div>
          <div className="btnRow">
            <button className="ghostAction" type="button" onClick={() => exportDemo("PDF")}>ייצא PDF</button>
            <button className="ghostAction" type="button" onClick={() => exportDemo("Excel")}>ייצא Excel</button>
          </div>
        </Card>
      </div>

      <Card title="מודל נתונים (ERD)" rightAction={<span className="smallMuted">Developer</span>}>
        <div className="bullets">
          <div>• SUBJECT, TEACHER, STUDENT, CLASS, PERIOD, SCHOOL_YEAR</div>
          <div>• IMPORT_BATCH</div>
          <div>• GRADE_FACT, ATTENDANCE_FACT, EVENT_TYPE, ATTENDANCE_EVENT_FACT</div>
        </div>
        <div className="btnRow" style={{ marginTop: 10 }}>
          <button className="ghostAction" type="button" onClick={() => pushToast("נפתח ERD (דמו)")}>פתח ERD</button>
        </div>
      </Card>
    </div>
  );
}
