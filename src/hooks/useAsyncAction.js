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

import { useState, useCallback } from 'react';

export function useAsyncAction() {
  const [loading, setLoading] = useState(false);

  const execute = useCallback(async (asyncFn) => {
    if (loading) return; // Prevent multiple clicks
    
    try {
      setLoading(true);
      await asyncFn();
    } catch (error) {
      // Error handling is done by the caller
      throw error;
    } finally {
      setLoading(false);
    }
  }, [loading]);

  return { loading, execute };
}

export default useAsyncAction;
