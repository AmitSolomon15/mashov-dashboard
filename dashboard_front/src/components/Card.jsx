import React from "react";
export default function Card({ title, rightAction, children }) {
  return (
    <section className="card">
      <header className="cardHeader">
        <div className="cardTitle">{title}</div>
        <div className="cardAction">{rightAction}</div>
      </header>
      <div className="cardBody">{children}</div>
    </section>
  );
}
