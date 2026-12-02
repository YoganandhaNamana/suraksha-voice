import { useEffect, useState } from "react";

export default function GuardianAlert({ category = "suspicious" }) {
  const [number, setNumber] = useState("");
  const [saved, setSaved] = useState(false);
  const [notice, setNotice] = useState("");
  useEffect(() => {
    try {
      const stored = window.localStorage.getItem("suraksha-trusted-contact") || "";
      setNumber(stored);
      setSaved(Boolean(stored));
    } catch { /* storage may be disabled */ }
  }, []);

  function saveContact(event) {
    event.preventDefault();
    const normalized = number.replace(/[^+\d]/g, "");
    if (!/^\+?\d{8,15}$/.test(normalized)) {
      setNotice("Enter a valid phone number with 8 to 15 digits, or delete the saved contact.");
      return;
    }
    try {
      window.localStorage.setItem("suraksha-trusted-contact", normalized);
      setNumber(normalized);
      setSaved(true);
      setNotice("Contact saved on this device only.");
    } catch { setNotice("This browser could not save the contact. You can still use the phone's share options."); }
  }

  function deleteContact() {
    try { window.localStorage.removeItem("suraksha-trusted-contact"); } catch { /* storage may be disabled */ }
    setNumber("");
    setSaved(false);
    setNotice("Saved contact deleted from this device.");
  }

  async function copyDraft() {
    try {
      await navigator.clipboard.writeText(body);
      setNotice("Draft copied. Review it before sending.");
    } catch {
      setNotice("Copy is unavailable here. You can select and copy the draft text above.");
    }
  }

  const threat = category.replaceAll("_", " ");
  const body = `I received a message that may involve ${threat}. Please call me so we can verify it. I have not shared the message.`;
  const smsHref = number ? `sms:${encodeURIComponent(number)}?body=${encodeURIComponent(body)}` : "";
  return <section className="glass card" aria-labelledby="guardian-heading">
    <h2 id="guardian-heading">Ask a trusted person to call</h2>
    <p>The number stays in this browser on this device. It is never sent to the checker and you can delete it.</p>
    <form onSubmit={saveContact} className="contact-form">
      <label htmlFor="trusted-contact">Trusted contact phone number</label>
      <input id="trusted-contact" type="tel" inputMode="tel" autoComplete="tel" value={number} onChange={(event) => setNumber(event.target.value)} maxLength={24} />
      <div className="button-row">
        <button type="submit">Save on this device</button>
        {(number || saved) && <button type="button" className="secondary" onClick={deleteContact}>Delete saved number</button>}
      </div>
    </form>
    {number && <>
      <p className="draft-copy">{body}</p>
      <div className="button-row">
        <a className="draft-link" href={smsHref}>Open SMS draft</a>
        <button type="button" className="secondary" onClick={copyDraft}>Copy draft text</button>
      </div>
    </>}
    {notice && <p role="status">{notice}</p>}
    <p className="scaffold-note">The SMS app opens with a short draft. Review it yourself; nothing is sent automatically.</p>
  </section>;
}

