// Emotions the dreamer felt during the dream — shown as emoji chips on entry,
// stored on the dream, and used to compute the Emotional Resonance chart.

export interface Emotion {
  id: string;
  emoji: string;
  label: string;
  /** 1 (soft) … 5 (intense) — drives the resonance chart */
  intensity: number;
  /** rough valence for colouring: positive | neutral | negative */
  tone: "positive" | "neutral" | "negative";
}

export const EMOTIONS: Emotion[] = [
  { id: "peaceful", emoji: "😴", label: "Peaceful", intensity: 1, tone: "positive" },
  { id: "calm", emoji: "😌", label: "Calm", intensity: 2, tone: "positive" },
  { id: "joyful", emoji: "😊", label: "Joyful", intensity: 3, tone: "positive" },
  { id: "loving", emoji: "🥰", label: "Loving", intensity: 3, tone: "positive" },
  { id: "surprised", emoji: "😲", label: "Surprised", intensity: 3, tone: "neutral" },
  { id: "confused", emoji: "🤔", label: "Confused", intensity: 2, tone: "neutral" },
  { id: "sad", emoji: "😢", label: "Sad", intensity: 3, tone: "negative" },
  { id: "anxious", emoji: "😰", label: "Anxious", intensity: 4, tone: "negative" },
  { id: "fearful", emoji: "😨", label: "Fearful", intensity: 5, tone: "negative" },
  { id: "angry", emoji: "😠", label: "Angry", intensity: 4, tone: "negative" },
];

const BY_ID = new Map(EMOTIONS.map((e) => [e.id, e]));

export function emotionById(id: string): Emotion | undefined {
  return BY_ID.get(id);
}
