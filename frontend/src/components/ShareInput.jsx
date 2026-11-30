export default function ShareInput({ value, onChange }) {
  return (
    <textarea
      value={value}
      onChange={(event) => onChange(event.target.value)}
      maxLength={12000}
      rows={7}
      aria-label="Shared message text"
      aria-describedby="message-help"
      placeholder="Paste a message here. Avoid private details."
    />
  );
}
