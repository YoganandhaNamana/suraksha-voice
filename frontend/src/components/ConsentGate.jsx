export default function ConsentGate({ checked, onChange }) {
  return <>
    <label className="check-row">
      <input type="checkbox" checked={checked} onChange={onChange} />
      <span>I have read the notice and want to continue.</span>
    </label>
    <details className="privacy-details">
      <summary>Read the privacy notice</summary>
      <p className="privacy-note">Checking sends redacted text to this app's local rules service. If you choose the microphone, Google Chrome speech recognition may process audio. Browser or device speech voices may also use vendor services, and the optional online voice sends only fixed answer sentences, never what you said. Do not speak OTPs, PINs, or passwords. Typing and pasting remain available. Nothing is saved.</p>
    </details>
  </>;
}
