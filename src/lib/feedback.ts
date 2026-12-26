export const FEEDBACK_TOPICS = ['Something broke', 'Reading', 'Paintings', 'Reminders', 'An idea'] as const;
export type FeedbackTopic = (typeof FEEDBACK_TOPICS)[number];
export const FEEDBACK_WORDS = 100;

export const wordCount = (text: string) => text.trim().split(/\s+/).filter(Boolean).length;
export const canSend = (text: string) => wordCount(text) > 0 && wordCount(text) <= FEEDBACK_WORDS;

/** Opens the reader's own email app with the message ready to send. */
export const feedbackUrl = (to: string, text: string, topic: FeedbackTopic | null) =>
  `mailto:${to}?subject=${encodeURIComponent(`Hanuman Chalisa app${topic ? `: ${topic}` : ''}`)}&body=${encodeURIComponent(text.trim())}`;
