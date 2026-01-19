import { createContext, useContext } from "react";

export const DateFilterContext = createContext({
  startDate: "",
  endDate: "",
  setStartDate: () => {},
  setEndDate: () => {},
});

export function useDateFilter() {
  return useContext(DateFilterContext);
}
