import {Composition} from "remotion";
import {SurakshaVoiceExplainer} from "./Composition";

export const RemotionRoot: React.FC = () => <Composition id="SurakshaVoiceExplainer" component={SurakshaVoiceExplainer} durationInFrames={58 * 30} fps={30} width={1920} height={1080} defaultProps={{liveUrl: "https://suraksha-voice-1.onrender.com/"}} />;
