import { createContext, useContext } from "react";

const CurrencyContext = createContext(null);

export function CurrencyProvider({ children, currencyCode = "INR" }) {
  return (
    <CurrencyContext.Provider value={{ currencyCode }}>
      {children}
    </CurrencyContext.Provider>
  );
}

export const useCurrency = () => {
  const ctx = useContext(CurrencyContext);
  if (!ctx) {
    // Default to INR if context is not available
    return { currencyCode: "INR" };
  }
  return ctx;
};
