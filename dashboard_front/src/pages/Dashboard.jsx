import React from "react";
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
  BarChart, Bar
} from "recharts";
import { AlertTriangle, Calendar, BarChart3, ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import Card from "../components/Card.jsx";
import Kebab from "../components/Kebab.jsx";
import Chip from "../components/Chip.jsx";
import { useUi } from "../ui/UiContext.jsx";

const kpis = [
  { key: "risk", delta: "-10%", deltaType: "neg", icon: <AlertTriangle size={18} />, label: "תלמידים בסיכון", value: "5", iconBg: "iconDanger", go: "/classes" },
  { key: "att", delta: "+0.5%", deltaType: "pos", icon: <Calendar size={18} />, label: "אחוז נוכחות", value: "94%", iconBg: "iconInfo", go: "/dashboard" },
  { key: "avg", delta: "+2.1%", deltaType: "pos", icon: <BarChart3 size={18} />, label: "ממוצע שכבה", value: "82.5", iconBg: "iconSuccess", go: "/subject-teacher" },
];

const attendanceTrend = [
  { name: "אוק׳", v: 58 }, { name: "נוב׳", v: 66 }, { name: "דצמ׳", v: 74 },
  { name: "ינו׳", v: 71 }, { name: "פבר׳", v: 64 }, { name: "מרץ", v: 69 }, { name: "אפר׳", v: 86 },
];

const classAvg = [
  { cls: "י׳1", avg: 83.2 },
  { cls: "י׳2", avg: 79.4 },
  { cls: "י׳3", avg: 84.8 },
  { cls: "י׳4", avg: 82.1 },
];

const subjects = ["ספורט", "היסטוריה", "מדעים", "עברית", "אנגלית", "מתמטיקה"];
const heatRows = [
  { label: "י׳1", values: [100, 95, 76, 88, 85, 92] },
  { label: "י׳2", values: [91, 88, 62, 82, 90, 68] },
];

function KpiCard({ delta, deltaType, icon, label, value, iconBg, onClick }) {
  return (
    <button className="kpiCard kpiBtn" type="button" onClick={onClick}>
      <div className="kpiTop">
        <div className={`delta ${deltaType === "neg" ? "neg" : "pos"}`}>{delta}</div>
        <div className={`kpiIcon ${iconBg}`}>{icon}</div>
      </div>
      <div className="kpiLabel">{label}</div>
      <div className="kpiValue">{value}</div>
      <div className="kpiGo">
        <span>פתח פירוט</span>
        <ArrowLeft size={16} />
      </div>
    </button>
  );
}

export default function Dashboard() {
  const nav = useNavigate();
  const { pushToast } = useUi();

  return (
    <div className="page">
      <div className="kpiRow">
        {kpis.map((k) => (
          <KpiCard
            key={k.key}
            {...k}
            onClick={() => {
              pushToast(`${k.label} • פתיחת פירוט (דמו)`);
              nav(k.go);
            }}
          />
        ))}
      </div>

      <div className="grid2">
        <Card title="מגמת היעדרויות שנתית (שכבה)" rightAction={<Kebab />}>
          <div className="chartWrap">
            <ResponsiveContainer width="100%" height={190}>
              <AreaChart data={attendanceTrend} margin={{ left: 0, right: 0, top: 8 }}>
                <defs>
                  <linearGradient id="fillCyan" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#22d3ee" stopOpacity={0.35} />
                    <stop offset="100%" stopColor="#22d3ee" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="#eef2f7" vertical={false} />
                <XAxis dataKey="name" tick={{ fill: "#94a3b8", fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: "#94a3b8", fontSize: 12 }} axisLine={false} tickLine={false} width={30} />
                <Tooltip />
                <Area type="monotone" dataKey="v" stroke="#06b6d4" strokeWidth={3} fill="url(#fillCyan)"
                      dot={{ r: 4, strokeWidth: 2, fill: "#fff" }} activeDot={{ r: 6 }} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card title="השוואת ממוצע ציונים בין הכיתות" rightAction={<Kebab />}>
          <div className="chartWrap">
            <ResponsiveContainer width="100%" height={190}>
              <BarChart data={classAvg} margin={{ left: 0, right: 0, top: 12 }}>
                <CartesianGrid stroke="#eef2f7" vertical={false} />
                <XAxis dataKey="cls" tick={{ fill: "#94a3b8", fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: "#94a3b8", fontSize: 12 }} axisLine={false} tickLine={false} width={30} />
                <Tooltip />
                <Bar dataKey="avg" fill="#22d3ee" radius={[10,10,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      <Card title="פירוט הישגים לפי מקצוע" rightAction={<span className="smallMuted">כמות תלמידים: 55</span>}>
        <div className="legend">
          <span className="legendDot high" /> <span>גבוה</span>
          <span className="legendDot mid" /> <span>בינוני</span>
          <span className="legendDot low" /> <span>נמוך</span>
        </div>

        <div className="heatTable">
          <div className="heatHeader">
            <div className="heatRowLabel">כיתה</div>
            {subjects.map((s) => <div key={s} className="heatCol">{s}</div>)}
          </div>

          {heatRows.map((r) => (
            <div key={r.label} className="heatRow">
              <div className="heatRowLabel">{r.label}</div>
              {r.values.map((v, idx) => <Chip key={idx} value={v} />)}
            </div>
          ))}
        </div>
      </Card>

      <div className="spacer" />
    </div>
  );
}
