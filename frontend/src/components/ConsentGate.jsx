export default function ConsentGate({ checked, onChange }) {
  return <>
    <p className="privacy-note">Checking sends redacted text to this app's local rules service. If you choose the microphone, Google Chrome speech recognition may process audio. Browser or device speech voices may also use vendor services. Do not speak OTPs, PINs, or passwords. Typing and pasting remain available.</p>
    <label className="check-row">
      <input type="checkbox" checked={checked} onChange={onChange} />
      <span>I have read this notice and want to continue.</span>
    </label>
  </>;
}
