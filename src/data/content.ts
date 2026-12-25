import type { CoverKey, Language } from '../types';

export const HERO_IMAGE = '/src/assets/images/hero_creator_studio_1798107772172.jpg';
export const BRAND_ICON_IMAGE = '/src/assets/images/app_brand_icon_1798107773231.jpg';

export const COVER_OPTIONS: {
  key: CoverKey;
  label: string;
  image?: string;
  gradient?: string;
}[] = [
  {
    key: 'travel',
    label: 'Skyline Dusk',
    image: '/src/assets/images/reel_cover_travel_1798107772188.jpg',
  },
  {
    key: 'lifestyle',
    label: 'Creator Desk',
    image: '/src/assets/images/reel_cover_lifestyle_1798107773211.jpg',
  },
  {
    key: 'fashion',
    label: 'Blue Hour',
    image: '/src/assets/images/reel_cover_fashion_1798107772940.jpg',
  },
  {
    key: 'gradient-rose',
    label: 'Rose Pulse',
    gradient: 'from-pink-600 via-fuchsia-800 to-zinc-950',
  },
  {
    key: 'gradient-violet',
    label: 'Violet Mist',
    gradient: 'from-purple-600 via-violet-900 to-zinc-950',
  },
  {
    key: 'gradient-obsidian',
    label: 'Obsidian',
    gradient: 'from-zinc-700 via-zinc-900 to-black',
  },
];

export const NICHES = [
  'Lifestyle',
  'Fashion',
  'Travel',
  'Fitness',
  'Food',
  'Tech',
  'Photography',
  'Music',
  'Education',
  'Business',
  'Beauty',
  'Comedy',
] as const;

export interface DailyTaskDef {
  id: string;
  points: number;
  title: Record<Language, string>;
  detail: Record<Language, string>;
}

export const DAILY_TASKS: DailyTaskDef[] = [
  {
    id: 'reply_comments',
    points: 20,
    title: {
      en: 'Reply thoughtfully to 3 comments',
      hi: '3 कमेंट्स का असली और सार्थक जवाब दें',
    },
    detail: {
      en: 'Build real conversations within the first hour after posting.',
      hi: 'पोस्ट करने के पहले घंटे में अपने दर्शकों से सच्ची बातचीत करें।',
    },
  },
  {
    id: 'engage_niche',
    points: 15,
    title: {
      en: 'Discover 3 creators in your niche',
      hi: 'अपनी कैटेगरी के 3 नए क्रिएटर्स को खोजें',
    },
    detail: {
      en: 'Leave genuine feedback on posts you truly enjoy.',
      hi: 'जिन पोस्ट को आप सच में पसंद करते हैं, उन पर बढ़िया कमेंट करें।',
    },
  },
  {
    id: 'post_story',
    points: 20,
    title: {
      en: 'Share an interactive Story poll or Q&A',
      hi: 'स्टोरी में पोल या प्रश्न-उत्तर शेयर करें',
    },
    detail: {
      en: 'Quick polls keep existing followers engaged daily.',
      hi: 'पोल और सवाल आपके फॉलोअर्स को हर दिन जोड़कर रखते हैं।',
    },
  },
  {
    id: 'hook_draft',
    points: 25,
    title: {
      en: 'Draft a 2-second hook for your next Reel',
      hi: 'अपनी अगली रील के लिए 2-सेकंड का हुक लिखें',
    },
    detail: {
      en: 'Open your video with motion or a clear promise.',
      hi: 'वीडियो की शुरुआत स्पष्ट सवाल या दिलचस्प विज़ुअल से करें।',
    },
  },
  {
    id: 'log_followers',
    points: 10,
    title: {
      en: 'Log today’s follower count',
      hi: 'आज की फॉलोअर्स संख्या ट्रैक करें',
    },
    detail: {
      en: 'Track honest weekly momentum inside Growth Tracker.',
      hi: 'ग्रोथ ट्रैकर में अपनी असली साप्ताहिक प्रगति देखें।',
    },
  },
];

export interface GrowthTip {
  id: string;
  category: Record<Language, string>;
  title: Record<Language, string>;
  body: Record<Language, string>;
}

export const GROWTH_TIPS: GrowthTip[] = [
  {
    id: 'tip_hook',
    category: { en: 'Reels', hi: 'रील्स' },
    title: {
      en: 'Win the first 2 seconds',
      hi: 'पहले 2 सेकंड में ध्यान खींचें',
    },
    body: {
      en: 'Start mid-action or place a crisp text hook immediately so viewers stay past the initial swipe.',
      hi: 'सीधे एक्शन या साफ़ टेक्स्ट हुक के साथ शुरुआत करें ताकि दर्शक रील छोड़कर न जाएं।',
    },
  },
  {
    id: 'tip_saves',
    category: { en: 'Reach', hi: 'रीच' },
    title: {
      en: 'Optimize for saves and shares',
      hi: 'सेव और शेयर के लिए कंटेंट बनाएं',
    },
    body: {
      en: 'Checklists, quick tutorials, and relatable one-liners naturally earn more sends than generic quotes.',
      hi: 'चेकलिस्ट, छोटे ट्यूटोरियल और काम के टिप्स लोग ज्यादा सेव और शेयर करते हैं।',
    },
  },
  {
    id: 'tip_hashtags',
    category: { en: 'Discovery', hi: 'खोज' },
    title: {
      en: 'Use 5–8 specific hashtags',
      hi: '5–8 सटीक हैशटैग का उपयोग करें',
    },
    body: {
      en: 'Combine niche tags describing your exact topic instead of copying 30 overly broad hashtags.',
      hi: '30 सामान्य टैग्स के बजाय अपने विषय से जुड़े सटीक निश हैशटैग चुनें।',
    },
  },
  {
    id: 'tip_consistency',
    category: { en: 'Habits', hi: 'आदतें' },
    title: {
      en: 'Post on a rhythm you can keep',
      hi: 'ऐसी समय-सारणी रखें जिसे निभा सकें',
    },
    body: {
      en: 'Three thoughtful Reels every week beat sporadic daily uploads followed by a month of silence.',
      hi: 'हर हफ्ते 3 बेहतरीन रील्स डालना, अनियमित पोस्टिंग से कहीं बेहतर परिणाम देता है।',
    },
  },
];
