// Asks the browser for microphone permission once, up front, so nothing interrupts the person later.
export async function requestMic() {
  if (!navigator.mediaDevices?.getUserMedia) return "unsupported";
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    stream.getTracks().forEach((track) => track.stop()); // we only wanted the permission, not to record
    return "granted";
  } catch (error) {
    return error && (error.name === "NotAllowedError" || error.name === "SecurityError") ? "denied" : "unsupported";
  }
}

export async function micState() {
  try {
    const status = await navigator.permissions?.query({ name: "microphone" });
    return status ? { granted: "granted", denied: "denied", prompt: "unknown" }[status.state] || "unknown" : "unknown";
  } catch { return "unknown"; }
}
