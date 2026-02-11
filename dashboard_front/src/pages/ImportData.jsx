import React, { useMemo, useState, useRef } from "react";
import Card from "../components/Card.jsx";
import { UploadCloud, FileSpreadsheet, CheckCircle2, AlertCircle, Eye, Trash2 } from "lucide-react";
import { useUi } from "../ui/UiContext.jsx";

function validateFile(file) {
  if (!file) return null;
  const ok = /\.(xlsx|xls)$/i.test(file.name);
  if (!ok) return { ok: false, msg: "קובץ לא נתמך. צריך xlsx/xls." };
  if (file.size > 30 * 1024 * 1024) return { ok: false, msg: "קובץ גדול מדי (מעל 30MB)." };
  return { ok: true, msg: "הקובץ נראה תקין (ולידציה בסיסית)." };
}

function DropBox({ title, hint, file, setFile }) {
  const [drag, setDrag] = useState(false);
  const inputRef = useRef(null);
  const v = useMemo(() => validateFile(file), [file]);

  const pick = (e) => {
    const f = e.target.files?.[0];
    if (f) setFile(f);
  };

  return (
    <div
      className={`drop ${drag ? "drag" : ""}`}
      role="button"
      tabIndex={0}
      onClick={() => inputRef.current?.click()}
      onKeyDown={(e) => { if (e.key === "Enter") inputRef.current?.click(); }}
      onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
      onDragLeave={(e) => { e.preventDefault(); setDrag(false); }}
      onDrop={(e) => {
        e.preventDefault();
        setDrag(false);
        const f = e.dataTransfer.files?.[0];
        if (f) setFile(f);
      }}
    >
      <div className="dropInner">
        <div className="dropIcon"><UploadCloud size={22} /></div>
        <div className="dropText">
          <div className="dropLabel">{title}</div>
          <div className="dropHint">{hint}</div>
        </div>

        <label className="filePick" onClick={(e) => e.stopPropagation()}>
          <input ref={inputRef} type="file" accept=".xlsx,.xls" onChange={pick} />
          בחר קובץ
        </label>
      </div>

      {file ? (
        <div className="picked">
          <div className="pickedLeft">
            <div className="fileIcon"><FileSpreadsheet size={18} /></div>
            <div>
              <div className="fileName">{file.name}</div>
              <div className="fileSub">{Math.round(file.size / 1024)}KB</div>
            </div>
          </div>

          <div className="statusLine">
            {v?.ok ? (
              <span className="status ok"><CheckCircle2 size={16} /> {v.msg}</span>
            ) : (
              <span className="status bad"><AlertCircle size={16} /> {v?.msg}</span>
            )}
          </div>

          <button className="iconBtn" type="button" onClick={(e) => { e.stopPropagation(); setFile(null); }} aria-label="Remove file">
            ✕
          </button>
        </div>
      ) : (
        <div className="status neutral">לא נבחר קובץ.</div>
      )}
    </div>
  );
}

export default function ImportData() {
  const { pushToast, openModal, closeModal } = useUi();
  const [grades, setGrades] = useState(null);
  const [att, setAtt] = useState(null);

  const clearAll = () => {
    setGrades(null);
    setAtt(null);
    pushToast("נוקה. (דמו)", "ok");
  };

  const preview = () => {
    openModal({
      title: "תצוגה מקדימה (דמו)",
      body: (
        <div className="bullets">
          <div>Grades: {grades ? grades.name : "—"}</div>
          <div>Attendance: {att ? att.name : "—"}</div>
          <div className="smallMuted">* בהמשך כאן תוצג טבלה/מיפוי עמודות.</div>
        </div>
      ),
      actions: [
        { label: "סגור", onClick: closeModal },
      ],
    });
  };

  const load = () => {
    if (!grades && !att) {
      pushToast("בחר לפחות קובץ אחד לפני טעינה.", "warn");
      return;
    }
    pushToast("טעינה התחילה (דמו).", "ok");
    openModal({
      title: "טעינה (דמו)",
      body: (
        <div className="bullets">
          <div>נוצר IMPORT_BATCH (דמו)</div>
          <div>Grades → GRADE_FACT: {grades ? "מוכן" : "לא נבחר"}</div>
          <div>Attendance → ATTENDANCE_FACT: {att ? "מוכן" : "לא נבחר"}</div>
          <div className="smallMuted">כאן יחובר backend בפועל.</div>
        </div>
      ),
    });
  };

  return (
    <div className="page">
      <div className="pageHeader">
        <div>
          <div className="hTitle">טעינת נתונים (Excel)</div>
          <div className="hSub">כפתורים פעילים (דמו): טעינה/ניקוי/תצוגה מקדימה.</div>
        </div>
        <div className="hActions">
          <button className="primaryBtn" type="button" onClick={load}>
            טען
          </button>
          <button className="ghostAction" type="button" onClick={preview}>
            <Eye size={16} /> תצוגה מקדימה
          </button>
          <button className="ghostAction" type="button" onClick={clearAll}>
            <Trash2 size={16} /> נקה
          </button>
        </div>
      </div>

      <div className="grid2">
        <Card title="ציונים (GRADE_FACT)" rightAction={<span className="smallMuted">Import Batch</span>}>
          <DropBox title="גרור לכאן דוח ציונים" hint="xlsx / xls" file={grades} setFile={setGrades} />
        </Card>
        <Card title="נוכחות (ATTENDANCE_FACT)" rightAction={<span className="smallMuted">Events</span>}>
          <DropBox title="גרור לכאן דוח נוכחות" hint="xlsx / xls" file={att} setFile={setAtt} />
        </Card>
      </div>

      <Card title="הערות" rightAction={<span className="smallMuted">Frontend only</span>}>
        <div className="bullets">
          <div>• בהמשך: POST ל־/imports כדי ליצור IMPORT_BATCH.</div>
          <div>• ואז טעינה ל־GRADE_FACT / ATTENDANCE_FACT / ATTENDANCE_EVENT_FACT.</div>
        </div>
      </Card>
    </div>
  );
}
