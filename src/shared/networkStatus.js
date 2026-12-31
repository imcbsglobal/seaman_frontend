export const NETWORK_FAILURE_EVENT = "seaman:network-failure";
export const NETWORK_RECOVERY_EVENT = "seaman:network-recovery";

let networkFailureActive = false;

export function reportNetworkFailure() {
  if (networkFailureActive) return;
  networkFailureActive = true;
  window.dispatchEvent(new Event(NETWORK_FAILURE_EVENT));
}

export function reportNetworkRecovery() {
  if (!networkFailureActive) return;
  networkFailureActive = false;
  window.dispatchEvent(new Event(NETWORK_RECOVERY_EVENT));
}

export function hasNetworkFailure() {
  return networkFailureActive;
}

export async function fetchWithNetworkStatus(...args) {
  try {
    const response = await fetch(...args);
    reportNetworkRecovery();
    return response;
  } catch (error) {
    if (error instanceof TypeError) reportNetworkFailure();
    throw error;
  }
}
