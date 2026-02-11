import React from "react";
function chipColor(v) {
  if (v >= 90) return "chipHigh";
  if (v >= 75) return "chipMid";
  return "chipLow";
}
export default function Chip({ value }) {
  return <div className={`chip ${chipColor(value)}`}>{value}</div>;
}
