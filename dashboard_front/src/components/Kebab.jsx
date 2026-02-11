import React from "react";
import { useUi } from "../ui/UiContext.jsx";

export default function Kebab() {
  const { pushToast } = useUi();
  return (
    <button className="kebab" type="button" onClick={() => pushToast("תפריט (דמו)") } aria-label="Menu">
      ⋮
    </button>
  );
}
