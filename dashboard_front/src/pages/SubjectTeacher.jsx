import React, { useState } from "react";
import Card from "../components/Card.jsx";
import Kebab from "../components/Kebab.jsx";
import { useUi } from "../ui/UiContext.jsx";

export default function SubjectTeacher() {
  const { pushToast, openModal, closeModal } = useUi();
  const [teacher, setTeacher] = useState("רועי כהן");
  const [subject, setSubject] = useState("היסטוריה");

  const pick = (title, options, set) => {
    openModal({
      title,
      body: (
        <div className="pickList">
          {options.map((o) => (
            <button key={o} className="pickItem" type="button" onClick={() => { set(o); pushToast(`נבחר: ${o}`, "ok"); closeModal(); }}>
              {o}
            </button>
          ))}
        </div>
      ),
    });
  };

  return (
    <div className="page">
      <div className="pageHeader">
        <div>
          <div className="hTitle">מבט מקצוע/מורה</div>
          <div className="hSub">נבחר: {subject} • {teacher} (דמו)</div>
        </div>
        <div className="hActions">
          <button className="primaryBtn" type="button" onClick={() => pick("בחר מורה", ["רועי כהן", "דנה לוי", "יוסי מזרחי"], setTeacher)}>בחר מורה</button>
          <button className="ghostAction" type="button" onClick={() => pick("בחר מקצוע", ["מתמטיקה", "אנגלית", "עברית", "מדעים", "היסטוריה", "ספורט"], setSubject)}>בחר מקצוע</button>
          <button className="ghostAction" type="button" onClick={() => pushToast("הופק דוח מקצוע (דמו)")}>הפק דוח</button>
        </div>
      </div>

      <div className="grid2">
        <Card title="התפלגות ציונים" rightAction={<Kebab />}>
          <div className="chartPlaceholder"><div className="axisHints"><span>0–55</span><span>56–70</span><span>71–85</span><span>86–100</span></div></div>
        </Card>
        <Card title="השוואת ממוצע בין כיתות" rightAction={<Kebab />}>
          <div className="chartPlaceholder"><div className="axisHints"><span>י׳1</span><span>י׳2</span><span>י׳3</span><span>י׳4</span></div></div>
        </Card>
      </div>

      <Card title="טבלת מורה/מקצוע" rightAction={<span className="smallMuted">דוגמה</span>}>
        <div className="table">
          <div className="tHead"><div>כיתה</div><div>מקצוע</div><div>מורה</div><div>ממוצע</div></div>
          {[
            { cls: "י׳1", subject: subject, teacher: teacher, avg: 82.1 },
            { cls: "י׳2", subject: subject, teacher: teacher, avg: 78.7 },
            { cls: "י׳3", subject: subject, teacher: teacher, avg: 84.0 },
          ].map((r, i) => (
            <div key={i} className="tRow">
              <div>{r.cls}</div><div>{r.subject}</div><div>{r.teacher}</div><div><span className="badge">{r.avg}</span></div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
