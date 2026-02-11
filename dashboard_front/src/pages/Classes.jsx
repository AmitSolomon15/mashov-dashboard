import React, { useState } from "react";
import Card from "../components/Card.jsx";
import Chip from "../components/Chip.jsx";
import Kebab from "../components/Kebab.jsx";
import { useUi } from "../ui/UiContext.jsx";
import { useNavigate } from "react-router-dom";

const subjects = ["מתמטיקה", "אנגלית", "עברית", "מדעים", "היסטוריה", "ספורט"];
const students = [
  { name: "דני לוי", vals: [88, 92, 67, 81, 90, 75] },
  { name: "נועה כהן", vals: [94, 86, 71, 77, 89, 68] },
  { name: "איתי מזרחי", vals: [55, 62, 58, 60, 66, 64] },
];

export default function Classes() {
  const { pushToast, openModal, closeModal } = useUi();
  const nav = useNavigate();
  const [selectedClass, setSelectedClass] = useState("י׳1");

  const pickClass = () => {
    openModal({
      title: "בחר כיתה",
      body: (
        <div className="pickList">
          {["י׳1", "י׳2", "י׳3", "י׳4"].map((c) => (
            <button key={c} className="pickItem" type="button" onClick={() => { setSelectedClass(c); pushToast(`נבחרה כיתה ${c}`, "ok"); closeModal(); }}>
              {c}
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
          <div className="hTitle">מבט כיתתי</div>
          <div className="hSub">Heatmap: תלמידים × מקצועות (דמו) • כיתה נבחרת: {selectedClass}</div>
        </div>
        <div className="hActions">
          <button className="primaryBtn" type="button" onClick={pickClass}>פתח כיתה</button>
          <button className="ghostAction" type="button" onClick={() => pushToast("סימון מאתגרים (דמו)", "info")}>סמן מאתגרים</button>
          <button className="ghostAction" type="button" onClick={() => nav("/student")}>כרטיס תלמיד</button>
        </div>
      </div>

      <div className="grid2">
        <Card title="ממוצע כיתה (Placeholder)" rightAction={<Kebab />}>
          <div className="chartPlaceholder" role="img" aria-label="Placeholder chart">
            <div className="axisHints"><span>מתמטיקה</span><span>אנגלית</span><span>עברית</span><span>מדעים</span></div>
          </div>
        </Card>

        <Card title="מצטיינים / מאתגרים" rightAction={<span className="smallMuted">דוגמה</span>}>
          <div className="twoTables">
            <div className="miniTable">
              <div className="miniTitle">מצטיינים</div>
              {["נועה כהן", "דני לוי"].map((x) => (
                <button key={x} className="miniRow" type="button" onClick={() => pushToast(`פתיחת כרטיס: ${x} (דמו)`)} >
                  {x}<span className="badge">מעל 90</span>
                </button>
              ))}
            </div>
            <div className="miniTable">
              <div className="miniTitle">מאתגרים</div>
              {["איתי מזרחי"].map((x) => (
                <button key={x} className="miniRow" type="button" onClick={() => pushToast(`פתיחת כרטיס: ${x} (דמו)`)} >
                  {x}<span className="badge danger">מתחת 55</span>
                </button>
              ))}
            </div>
          </div>
        </Card>
      </div>

      <Card title="Heatmap ציונים לפי תלמיד" rightAction={<span className="smallMuted">כיתה: {selectedClass}</span>}>
        <div className="heatTable">
          <div className="heatHeader">
            <div className="heatRowLabel">תלמיד</div>
            {subjects.map((s) => <div key={s} className="heatCol">{s}</div>)}
          </div>

          {students.map((r) => (
            <div key={r.name} className="heatRow">
              <div className="heatRowLabel">{r.name}</div>
              {r.vals.map((v, i) => <Chip key={i} value={v} />)}
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
