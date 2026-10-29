import { useSyncExternalStore } from "react";
import { readTheme, serverTheme, subscribeToTheme } from "@/app/theme";

export function useTheme() {
  return useSyncExternalStore(subscribeToTheme, readTheme, serverTheme);
}
