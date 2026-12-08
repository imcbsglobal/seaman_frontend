import { formatCurrency } from '../utils/formatUtils';
import { useAuth } from '../features/auth/AuthContext';

/**
 * Custom hook to format currency using the company's currency code
 * 
 * The currency code is synced from the Financial Year API's country-wise settings
 * and stored in the company profile. This hook automatically uses the correct
 * currency symbol based on the company's country selection.
 * 
 * @returns {function} A formatter function that uses the company's currency
 * 
 * @example
 * const formatMoney = useCurrencyFormatter();
 * formatMoney(1000.50) // "₹1,000.50" for INR, "$1,000.50" for USD, "€1,000.50" for EUR, etc.
 * 
 * Supported currencies come from Financial Year API:
 * - INR (₹), USD ($), EUR (€), GBP (£), JPY (¥), AUD (A$), CAD (C$), SGD (S$), HKD (HK$), CNY (¥)
 * - And 15+ additional currencies
 * 
 * Falls back to INR if currency code is not set in company profile.
 */
export function useCurrencyFormatter() {
  const { currencyCode } = useAuth();
  
  return (amount, decimals = 2) => {
    // Use company's currency code, fallback to INR if not available
    const code = currencyCode || 'INR';
    return formatCurrency(amount, code, decimals);
  };
}
