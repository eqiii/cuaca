import { useState } from "react";

export function useToggle(initial = true) {
  const [state, setState] = useState(initial);
  const toggle = () => setState((s) => !s);
  return [state, toggle];
}
