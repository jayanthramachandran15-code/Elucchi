import { CompanionEmotion } from '../../companion/companionStates';

export type BrambleMouthState = 'neutral' | 'speaking-open' | 'speaking-mid' | 'happy' | 'sad';

export const getBrambleMouthState = (emotion: CompanionEmotion, isSpeaking: boolean): BrambleMouthState => {
  if (emotion === 'sleeping') return 'neutral';
  if (emotion === 'disappointed') return 'sad';
  // Reaction poses take priority over the controller's broader isSpeaking flag.
  if (emotion === 'happy' || emotion === 'task_completed' || emotion === 'celebrating' || emotion === 'task_streak') return 'happy';
  if (isSpeaking) return 'speaking-open';
  return 'neutral';
};
