import { ContentStyle, SocialMediaChannel, ContentLength, Language } from './types';

export const LANGUAGE_OPTIONS = [
  { value: Language.ENGLISH, label: 'English' },
  { value: Language.BURMESE, label: 'Burmese' },
  { value: Language.THAI, label: 'Thai' },
  { value: Language.CHINESE, label: 'Chinese' },
];

export const CONTENT_STYLE_OPTIONS = [
  { value: ContentStyle.PROFESSIONAL, label: 'Professional' },
  { value: ContentStyle.WITTY, label: 'Witty & Humorous' },
  { value: ContentStyle.CASUAL, label: 'Casual & Friendly' },
  { value: ContentStyle.INSPIRATIONAL, label: 'Inspirational' },
  { value: ContentStyle.BOLD, label: 'Bold & Confident' },
  { value: ContentStyle.LUXURY, label: 'Luxury & Elegant' },
];

export const SOCIAL_MEDIA_CHANNEL_OPTIONS = [
  { value: SocialMediaChannel.INSTAGRAM, label: 'Instagram' },
  { value: SocialMediaChannel.FACEBOOK, label: 'Facebook' },
  { value: SocialMediaChannel.TWITTER, label: 'Twitter (X)' },
  { value: SocialMediaChannel.LINKEDIN, label: 'LinkedIn' },
  { value: SocialMediaChannel.PINTEREST, label: 'Pinterest' },
];

export const CONTENT_LENGTH_OPTIONS = [
  { value: ContentLength.SHORT, label: 'Short (approx. 50 words)' },
  { value: ContentLength.MEDIUM, label: 'Medium (approx. 100 words)' },
  { value: ContentLength.LONG, label: 'Long (approx. 200 words)' },
];