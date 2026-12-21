/**
 * useAsyncAction Hook
 * 
 * Global utility hook for handling async actions with automatic loading state management.
 * Prevents multiple rapid clicks and manages loading UI automatically.
 * 
 * Usage:
 * const { loading, execute } = useAsyncAction();
 * 
 * <Button 
 *   loading={loading}
 *   onClick={() => execute(async () => {
 *     await saveData();
 *   })}
 * >
 *   Save
 * </Button>
 */

import { useState, useCallback, useRef } from 'react';

export function useAsyncAction() {
  const [loading, setLoading] = useState(false);
  const runningRef = useRef(false);

  const execute = useCallback(async (asyncFn) => {
    if (runningRef.current) return;
    
    runningRef.current = true;
    try {
      setLoading(true);
      return await asyncFn();
    } finally {
      runningRef.current = false;
      setLoading(false);
    }
  }, []);

  return { loading, execute };
}

export default useAsyncAction;
