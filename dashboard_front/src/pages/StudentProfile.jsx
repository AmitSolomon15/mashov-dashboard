import React, { useState } from "react";
import Card from "../components/Card.jsx";
import Kebab from "../components/Kebab.jsx";
import { useUi } from "../ui/UiContext.jsx";
import {
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar,
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid
} from "recharts";

const baseRadar = [
  { subject: "מתמטיקה", score: 78 },
  { subject: "אנגלית", score: 86 },
  { subject: "עברית", score: 74 },
  { subject: "מדעים", score: 81 },
  { subject: "היסטוריה", score: 69 },
  { subject: "ספורט", score: 92 },
];

export default function StudentProfile() {
  const { pushToast, openModal, closeModal } = useUi();
  const [student, setStudent] = useState("נועה כהן");
  const [periodA, setPeriodA] = useState("רבעון א׳");
  const [periodB, setPeriodB] = useState("רבעון ב׳");

  const comparePeriods = [
    { p: periodA, v: 76 },
    { p: periodB, v: 81 },
  ];

  const pickStudent = () => {
    openModal({
      title: "בחר תלמיד",
      body: (
        <div className="pickList">
          {["נועה כהן", "דני לוי", "איתי מזרחי"].map((s) => (
            <button key={s} className="pickItem" type="button" onClick={() => { setStudent(s); pushToast(`נבחר תלמיד: ${s}`, "ok"); closeModal(); }}>
              {s}
            </button>
          ))}
        </div>
      ),
    });
  };

  const pickPeriods = () => {
    openModal({
      title: "השוואת תקופות",
      body: (
        <div className="formRow">
          <div className="field">
            <div className="label">תקופה A</div>
            <select className="select" value={periodA} onChange={(e) => setPeriodA(e.target.value)}>
              <option>רבעון א׳</option><option>רבעון ב׳</option><option>מחצית א׳</option><option>מחצית ב׳</option>
            </select>
          </div>
          <div className="field">
            <div className="label">תקופה B</div>
            <select className="select" value={periodB} onChange={(e) => setPeriodB(e.target.value)}>
              <option>רבעון א׳</option><option>רבעון ב׳</option><option>מחצית א׳</option><option>מחצית ב׳</option>
            </select>
          </div>
          <div className="btnRow" style={{ marginTop: 10 }}>
            <button className="primaryBtn" type="button" onClick={() => { pushToast("עודכן השוואת תקופות (דמו)", "ok"); closeModal(); }}>החל</button>
          </div>
        </div>
      ),
    });
  };

  return (
    <div className="page">
      <div className="pageHeader">
        <div>
          <div className="hTitle">כרטיס תלמיד</div>
          <div className="hSub">תלמיד נבחר: {student} (דמו)</div>
        </div>
        <div className="hActions">
          <button className="primaryBtn" type="button" onClick={pickStudent}>בחר תלמיד</button>
          <button className="ghostAction" type="button" onClick={pickPeriods}>השווה תקופות</button>
          <button className="ghostAction" type="button" onClick={() => pushToast("נפתח דוח תלמיד (דמו)")}>הפק דוח</button>
        </div>
      </div>

      <div className="grid2">
        <Card title="ציונים לפי מקצוע (Radar)" rightAction={<Kebab />}>
          <div className="chartWrap">
            <ResponsiveContainer width="100%" height={220}>
              <RadarChart data={baseRadar}>
                <PolarGrid stroke="#eef2f7" />
                <PolarAngleAxis dataKey="subject" tick={{ fill: "#94a3b8", fontSize: 12 }} />
                <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fill: "#94a3b8", fontSize: 11 }} />
                <Radar dataKey="score" stroke="#06b6d4" fill="#22d3ee" fillOpacity={0.25} />
                <Tooltip />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card title="השוואת ציון בין תקופות" rightAction={<Kebab />}>
          <div className="chartWrap">
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={comparePeriods} margin={{ top: 12 }}>
                <CartesianGrid stroke="#eef2f7" vertical={false} />
                <XAxis dataKey="p" tick={{ fill: "#94a3b8", fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis domain={[0, 100]} tick={{ fill: "#94a3b8", fontSize: 12 }} axisLine={false} tickLine={false} width={30} />
                <Tooltip />
                <Bar dataKey="v" fill="#22d3ee" radius={[10,10,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      <Card title="מד חיסורים (מול ממוצע כיתתי)" rightAction={<span className="smallMuted">דוגמה</span>}>
        <div className="meter">
          <div className="meterRow">
            <div className="meterLabel">{student}</div>
            <div className="meterTrack"><div className="meterFill" style={{ width: "62%" }} /></div>
            <div className="meterVal">6.2%</div>
          </div>
          <div className="meterRow">
            <div className="meterLabel">ממוצע כיתה</div>
            <div className="meterTrack"><div className="meterFill mutedFill" style={{ width: "48%" }} /></div>
            <div className="meterVal">4.8%</div>
          </div>
          <div className="smallMuted">* יחושב מ־ATTENDANCE_FACT / ATTENDANCE_EVENT_FACT לאחר חיבור Backend.</div>
        </div>
      </Card>
    </div>
  );
}
