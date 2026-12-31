import { createContext, useContext } from "react";

export const GeminiContext = createContext(null);

export function useGemini() {
  return useContext(GeminiContext);
}
