import {
  AbsoluteFill,
  Easing,
  Sequence,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import {Audio} from "@remotion/media";
import {staticFile} from "remotion";

type Props = { liveUrl: string };

const colors = { ink: "#f5f7fb", muted: "#aab4c8", blue: "#56b4ff", mint: "#68e0b2", amber: "#ffc66d", red: "#ff7c8a", panel: "rgba(255,255,255,0.08)" };
const sceneStyle = { width: "100%", height: "100%", padding: "72px 96px", fontFamily: "Inter, Arial, sans-serif", color: colors.ink, background: "#07111f" };
const fade = (frame: number, start = 0, duration = 18) => interpolate(frame, [start, start + duration], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.16, 1, 0.3, 1) });
const rise = (frame: number, start = 0, distance = 36) => interpolate(frame, [start, start + 22], [distance, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.bezier(0.16, 1, 0.3, 1) });

const Pill = ({children, color = colors.blue}: {children: React.ReactNode; color?: string}) => <div style={{display: "inline-flex", padding: "10px 18px", borderRadius: 999, color, border: `1px solid ${color}66`, background: `${color}14`, fontSize: 22, fontWeight: 700, letterSpacing: 0.3}}>{children}</div>;

const Header = ({eyebrow, title, subtitle}: {eyebrow: string; title: string; subtitle?: string}) => {
  const frame = useCurrentFrame();
  return <div style={{opacity: fade(frame), transform: `translateY(${rise(frame)}px)`}}><div style={{fontSize: 22, color: colors.blue, fontWeight: 800, letterSpacing: 3, textTransform: "uppercase"}}>{eyebrow}</div><div style={{fontSize: 68, lineHeight: 1.04, fontWeight: 850, marginTop: 20, maxWidth: 1040}}>{title}</div>{subtitle ? <div style={{fontSize: 30, lineHeight: 1.3, color: colors.muted, marginTop: 24, maxWidth: 900}}>{subtitle}</div> : null}</div>;
};

const DotField = () => <div style={{position: "absolute", inset: 0, opacity: 0.16, backgroundImage: "radial-gradient(#56b4ff 1px, transparent 1px)", backgroundSize: "34px 34px"}} />;

const Card = ({title, body, color = colors.blue, symbol}: {title: string; body: string; color?: string; symbol: string}) => {
  const frame = useCurrentFrame();
  return <div style={{opacity: fade(frame, 8), transform: `translateY(${rise(frame, 8)}px)`, flex: 1, minHeight: 250, borderRadius: 28, padding: 28, background: colors.panel, border: `1px solid ${color}55`, boxShadow: `0 20px 60px ${color}14`}}><div style={{fontSize: 48, color, marginBottom: 24}}>{symbol}</div><div style={{fontSize: 32, fontWeight: 800}}>{title}</div><div style={{fontSize: 23, color: colors.muted, lineHeight: 1.35, marginTop: 14}}>{body}</div></div>;
};

const Hook = () => {
  const frame = useCurrentFrame();
  const pulse = spring({frame, fps: 30, config: {damping: 14, stiffness: 100}});
  return <AbsoluteFill style={{...sceneStyle, justifyContent: "center", overflow: "hidden"}}><DotField /><div style={{position: "relative", maxWidth: 1120, opacity: fade(frame), transform: `translateY(${rise(frame)}px)`}}><Pill color={colors.mint}>SURAKSHA VOICE · OPEN-SOURCE PROTOTYPE</Pill><div style={{fontSize: 94, lineHeight: 1.02, fontWeight: 900, marginTop: 30}}>Pause before you tap.</div><div style={{fontSize: 38, color: colors.muted, marginTop: 26, maxWidth: 850}}>A voice-first scam checker that helps people understand suspicious messages, links, and calls in English, Hindi, and Telugu.</div><div style={{marginTop: 54, fontSize: 34, color: colors.mint, fontWeight: 800, transform: `scale(${0.94 + pulse * 0.06})`, transformOrigin: "left center"}}>Speak · Check · Stay safer</div></div></AbsoluteFill>;
};

const Problem = () => <AbsoluteFill style={sceneStyle}><Header eyebrow="The problem" title="Scams are designed to create urgency." subtitle="A warning that is hard to understand is easy to ignore. Suraksha Voice turns a suspicious message into a clear next step." /><div style={{display: "flex", gap: 24, marginTop: 70}}><Card symbol="SMS" title="Suspicious messages" body="Spot pressure, fake KYC requests, OTP traps, and impersonation patterns." color={colors.red} /><Card symbol="↗" title="Risky links" body="Inspect a link without opening it, with reasons instead of a mysterious score." color={colors.amber} /><Card symbol="☎" title="Scam calls" body="Use Call Guard guidance to recognize digital-arrest and fake-authority tactics." color={colors.blue} /></div></AbsoluteFill>;

const Flow = () => { const frame = useCurrentFrame(); return <AbsoluteFill style={sceneStyle}><Header eyebrow="One calm workflow" title="Speak, type, or paste." subtitle="The user stays in control at every step." /><div style={{display: "flex", alignItems: "center", gap: 18, marginTop: 86}}>{["Share the message", "Get a cautious explanation", "Choose the next safe step"].map((label, index) => <div key={label} style={{opacity: fade(frame, 10 + index * 8), transform: `translateY(${rise(frame, 10 + index * 8)}px)`, display: "flex", alignItems: "center", gap: 18, flex: 1}}><div style={{width: 76, height: 76, borderRadius: 24, display: "grid", placeItems: "center", background: index === 1 ? colors.mint : colors.blue, color: "#07111f", fontSize: 30, fontWeight: 900}}>{index + 1}</div><div style={{fontSize: 28, lineHeight: 1.15, fontWeight: 800}}>{label}</div>{index < 2 ? <div style={{fontSize: 40, color: colors.muted}}>→</div> : null}</div>)}</div></AbsoluteFill>; };

const Shields = () => <AbsoluteFill style={sceneStyle}><Header eyebrow="Three shields" title="Protection is layered, not magical." subtitle="Each result explains what it saw and what the person can do next." /><div style={{display: "flex", gap: 24, marginTop: 62}}><Card symbol="✦" title="Message triage" body="Identifies patterns such as OTP pressure, fake police calls, remote-access requests, and family-emergency scams." color={colors.mint} /><Card symbol="⌁" title="Link Shield" body="Checks the address on-device and never opens the link for the user." color={colors.blue} /><Card symbol="#" title="Mobile Number Shield" body="Understands Indian service series, foreign numbers, and suspicious claims without calling a number safe." color={colors.amber} /></div></AbsoluteFill>;

const Voice = () => { const frame = useCurrentFrame(); return <AbsoluteFill style={{...sceneStyle, justifyContent: "center"}}><div style={{display: "flex", gap: 90, alignItems: "center"}}><div style={{flex: 1}}><Header eyebrow="Built for voice" title="Safety advice should be understandable." subtitle="English, Hindi, Telugu, and mixed-language input are part of the prototype flow." /></div><div style={{width: 430, height: 430, borderRadius: 215, border: `2px solid ${colors.mint}88`, display: "grid", placeItems: "center", position: "relative", opacity: fade(frame)}}>{[0, 1, 2].map((i) => <div key={i} style={{position: "absolute", inset: 26 + i * 28, border: `1px solid ${colors.mint}${i === 0 ? "99" : "44"}`, borderRadius: "50%", transform: `scale(${1 + Math.sin((frame + i * 18) / 14) * 0.04})`}} />)}<div style={{textAlign: "center", zIndex: 1}}><div style={{fontSize: 82}}>◉</div><div style={{fontSize: 25, fontWeight: 800, marginTop: 12}}>VOICE CHECK</div></div></div></div></AbsoluteFill>; };

const Guardrails = () => <AbsoluteFill style={sceneStyle}><Header eyebrow="Designed with guardrails" title="Useful guidance, without false certainty." subtitle="The prototype does not automatically send messages, open links, or claim that an unknown number is safe." /><div style={{display: "flex", gap: 24, marginTop: 62}}><Card symbol="✓" title="User reviews drafts" body="Suggested replies and SMS drafts stay unsent until the user chooses what to do." color={colors.mint} /><Card symbol="!" title="Warnings stay cautious" body="A no-warning result is never presented as proof that a message or link is genuine." color={colors.amber} /><Card symbol="⌑" title="Privacy is explicit" body="The app documents local storage, redaction, and what is not implemented yet." color={colors.blue} /></div></AbsoluteFill>;

const Status = ({liveUrl}: Props) => { const frame = useCurrentFrame(); return <AbsoluteFill style={{...sceneStyle, justifyContent: "center"}}><div style={{opacity: fade(frame), transform: `translateY(${rise(frame)}px)`}}><Pill color={colors.amber}>STATUS · EARLY PROTOTYPE</Pill><div style={{fontSize: 66, fontWeight: 900, marginTop: 26, maxWidth: 1050}}>Open source, testable, and ready for the next level.</div><div style={{fontSize: 30, color: colors.muted, lineHeight: 1.4, marginTop: 28, maxWidth: 940}}>Suraksha Voice is MIT-licensed and maintained with CI, tests, issue templates, pull-request review, and contribution guidance. It is not a production-grade detection service yet.</div><div style={{fontSize: 26, color: colors.blue, marginTop: 42, fontWeight: 700}}>{liveUrl}</div></div></AbsoluteFill>; };

const Outro = ({liveUrl}: Props) => { const frame = useCurrentFrame(); return <AbsoluteFill style={{...sceneStyle, justifyContent: "center", alignItems: "center", textAlign: "center"}}><div style={{opacity: fade(frame), transform: `translateY(${rise(frame)}px)`}}><div style={{fontSize: 80, fontWeight: 900}}>Before you tap, check.</div><div style={{fontSize: 32, color: colors.muted, marginTop: 24}}>Try the prototype and help us make digital safety easier to hear and understand.</div><div style={{fontSize: 28, color: colors.mint, fontWeight: 800, marginTop: 40}}>{liveUrl}</div><div style={{fontSize: 20, color: colors.muted, marginTop: 34}}>Suraksha Voice · MIT-licensed · early prototype</div></div></AbsoluteFill>; };

export const SurakshaVoiceExplainer: React.FC<Props> = ({liveUrl}) => { const {fps} = useVideoConfig(); return <AbsoluteFill style={{background: "#07111f"}}><Audio src={staticFile("suraksha-voiceover.mp3")} volume={1} /><Sequence durationInFrames={5 * fps}><Hook /></Sequence><Sequence from={5 * fps} durationInFrames={5 * fps}><Problem /></Sequence><Sequence from={10 * fps} durationInFrames={6 * fps}><Flow /></Sequence><Sequence from={16 * fps} durationInFrames={10 * fps}><Shields /></Sequence><Sequence from={26 * fps} durationInFrames={7 * fps}><Voice /></Sequence><Sequence from={33 * fps} durationInFrames={7 * fps}><Guardrails /></Sequence><Sequence from={40 * fps} durationInFrames={7 * fps}><Status liveUrl={liveUrl} /></Sequence><Sequence from={47 * fps} durationInFrames={11 * fps}><Outro liveUrl={liveUrl} /></Sequence></AbsoluteFill>; };
