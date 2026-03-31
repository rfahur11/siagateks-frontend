import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

export const useIsClient = (): boolean => {
  return useSyncExternalStore(subscribe, () => true, () => false);
};
