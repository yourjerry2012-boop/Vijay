import type { MusicMood } from '../utils/bgMusic';

export type SceneVisual =
  | 'hero'
  | 'safety'
  | 'profiles'
  | 'reels'
  | 'captions'
  | 'tracker'
  | 'tip'
  | 'hook'
  | 'myth'
  | 'checklist'
  | 'cta'
  | 'ig-suspended'
  | 'ig-email'
  | 'ig-appeal'
  | 'ig-scam'
  | 'ig-restored'
  | 'ad-hook'
  | 'ad-brand'
  | 'ad-safe'
  | 'ad-features'
  | 'ad-growth'
  | 'ad-cta';

export interface VideoScene {
  id: string;
  step: string;
  kicker: string;
  titleHi: string;
  titleEn: string;
  titleHinglish?: string;
  bulletsHi: string[];
  bulletsEn: string[];
  bulletsHinglish?: string[];
  scriptHi: string;
  scriptEn: string;
  scriptHinglish?: string;
  fallbackDuration: number;
  visual: SceneVisual;
  cardLabel?: string;
  cardHighlight?: string;
}

export interface VideoTemplate {
  id: string;
  badgeHi: string;
  badgeEn: string;
  nameHi: string;
  nameEn: string;
  descHi: string;
  descEn: string;
  defaultMood: MusicMood;
  defaultVoice: 'Charon' | 'Fenrir' | 'Puck' | 'Zephyr' | 'Kore';
  accent: [string, string];
  scenes: VideoScene[];
  isCustom?: boolean;
}

export const VIDEO_TEMPLATES: VideoTemplate[] = [
  {
    id: 'instaboost-ad',
    badgeHi: 'ऑफ़िशियल ऐड',
    badgeEn: 'Official Ad',
    nameHi: 'InstaBoost Pro प्रोमो ऐड',
    nameEn: 'InstaBoost Pro Promo Ad',
    descHi: 'ऐप का दमदार सिनेमैटिक ऐड वीडियो — डीप मेल वॉइस, रियल फोटो और इंस्टॉल लिंक के साथ।',
    descEn: 'High-impact cinematic promo ad for InstaBoost Pro with deep male voice and install CTA.',
    defaultMood: 'upbeat',
    defaultVoice: 'Charon',
    accent: ['#ec4899', '#8b5cf6'],
    scenes: [
      {
        id: 'ad-1',
        step: '01',
        kicker: 'Stop Scrolling',
        titleHi: 'ID ग्रो नहीं हो रही?',
        titleEn: 'Stuck At Low Reach?',
        titleHinglish: 'ID Grow Nahi Ho Rahi?',
        bulletsHi: ['रोज़ रील्स डाल के थक गए?', 'फेक ट्रिक्स छोड़िए', 'असली ग्रोथ सिस्टम अपनाएं'],
        bulletsEn: ['Posting daily with zero lift?', 'Skip fake bot tricks', 'Switch to real organic growth'],
        bulletsHinglish: ['Daily reels daal ke thak gaye?', 'Fake tricks chhodo bhai', 'Real organic system apnao'],
        scriptHi:
          'रुको भाई… रोज़ रील्स डाल के भी फॉलोअर्स अटक गए हैं? अब फेक ट्रिक्स बिल्कुल छोड़ दो।',
        scriptEn:
          'Hold on… posting Reels every day and still stuck at the same count? Skip the fake tricks.',
        scriptHinglish:
          'Ruko bhai… daily reels daal ke bhi followers atak gaye hain? Ab fake tricks bilkul chhodo.',
        fallbackDuration: 6.2,
        visual: 'ad-hook',
        cardLabel: 'REAL GROWTH',
        cardHighlight: '0% Bots · 100% Organic',
      },
      {
        id: 'ad-2',
        step: '02',
        kicker: 'Meet The App',
        titleHi: 'पेश है InstaBoost Pro',
        titleEn: 'Meet InstaBoost Pro',
        titleHinglish: 'InstaBoost Pro',
        bulletsHi: ['बिल्कुल फ्री क्रिएटर ऐप', 'हिंदी + इंग्लिश सपोर्ट', 'फ़ोन पर तुरंत इंस्टॉल करें'],
        bulletsEn: ['Free creator companion', 'Hindi + English support', 'Install straight on your phone'],
        bulletsHinglish: ['Free creator app', 'Hindi + English support', 'Phone par turant install'],
        scriptHi:
          'मिलिए InstaBoost Pro से — इंडियन क्रिएटर्स का फ्री, सेफ और स्मार्ट ऑर्गेनिक ग्रोथ ऐप।',
        scriptEn:
          'Meet InstaBoost Pro — a free, safe, and smart organic growth companion built for creators.',
        scriptHinglish:
          'Milie InstaBoost Pro se — Indian creators ka free, safe aur smart organic growth app.',
        fallbackDuration: 6.4,
        visual: 'ad-brand',
        cardLabel: 'OFFICIAL APP',
        cardHighlight: 'Free Creator Studio',
      },
      {
        id: 'ad-3',
        step: '03',
        kicker: 'Zero Risk',
        titleHi: 'पासवर्ड कभी नहीं मांगता',
        titleEn: 'Zero Password Needed',
        titleHinglish: 'Password Kabhi Nahi',
        bulletsHi: ['सिर्फ़ Google से सुरक्षित लॉगिन', 'कोई बॉट या ऑटो-फ़ॉलो नहीं', 'आपका अकाउंट पूरी तरह सेफ'],
        bulletsEn: ['Safe Google sign-in only', 'No bots or auto-follow', 'Your account stays safe'],
        bulletsHinglish: ['Sirf Google safe login', 'No bots, no auto-follow', 'Account 100% safe'],
        scriptHi:
          'ना इंस्टाग्राम पासवर्ड देना, ना कोई रिस्की बॉट। बस Google से सेफ लॉगिन और असली कम्युनिटी।',
        scriptEn:
          'No Instagram password required and zero risky bots. Just safe Google sign-in and a real community.',
        scriptHinglish:
          'Na Instagram password dena, na koi risky bot. Bas Google se safe login aur real community.',
        fallbackDuration: 6.8,
        visual: 'ad-safe',
        cardLabel: '100% SAFE',
        cardHighlight: 'No Password Ever',
      },
      {
        id: 'ad-4',
        step: '04',
        kicker: 'All-In-One Studio',
        titleHi: 'कैप्शन, रील्स और वीडियो',
        titleEn: 'Captions, Reels & More',
        titleHinglish: 'Sab Kuch Ek App Mein',
        bulletsHi: ['AI कैप्शन और हैशटैग', 'रील्स प्रमोट और डिस्कवर', 'इन-बिल्ट वीडियो स्टूडियो'],
        bulletsEn: ['AI captions & hashtags', 'Promote & discover Reels', 'Built-in Reel Video Studio'],
        bulletsHinglish: ['AI captions & hashtags', 'Reels promote & discover', 'Built-in video studio'],
        scriptHi:
          'एआई कैप्शन, ट्रेंडिंग हैशटैग, रील शेयरिंग और वीडियो स्टूडियो… सब कुछ एक ही ऐप में तैयार।',
        scriptEn:
          'AI captions, trending hashtags, Reel sharing, and a built-in video studio — all in one place.',
        scriptHinglish:
          'AI captions, trending hashtags, reel sharing aur video studio… sab kuch ek hi app mein.',
        fallbackDuration: 6.8,
        visual: 'ad-features',
        cardLabel: 'CREATOR TOOLS',
        cardHighlight: 'All-In-One',
      },
      {
        id: 'ad-5',
        step: '05',
        kicker: 'Daily Progress',
        titleHi: 'अपनी ग्रोथ खुद ट्रैक करें',
        titleEn: 'Track Your Real Growth',
        titleHinglish: 'Real Growth Track Karo',
        bulletsHi: ['डेली आसान ग्रोथ टास्क', 'लाइव फॉलोअर ग्राफ', 'लगातार स्ट्रीक बनाएं'],
        bulletsEn: ['Simple daily growth tasks', 'Live follower chart', 'Build consistent streaks'],
        bulletsHinglish: ['Daily organic tasks', 'Live follower graph', 'Streak alive rakho'],
        scriptHi:
          'हर दिन आसान ऑर्गेनिक टास्क पूरे करो और चार्ट में अपना असली फॉलोअर ग्राफ बढ़ते हुए देखो।',
        scriptEn:
          'Finish simple daily organic tasks and watch your real follower graph climb week by week.',
        scriptHinglish:
          'Har din simple organic tasks poore karo aur chart mein apna real follower graph badhte dekho.',
        fallbackDuration: 6.8,
        visual: 'ad-growth',
        cardLabel: 'LIVE TRACKER',
        cardHighlight: '+890 Organic',
      },
      {
        id: 'ad-6',
        step: '06',
        kicker: 'Install Free Now',
        titleHi: 'अभी इंस्टॉल और शेयर करें',
        titleEn: 'Install Free Today',
        titleHinglish: 'Abhi Free Install Karo',
        bulletsHi: ['लिंक खोलकर Add to Home करें', 'दोस्तों को अभी शेयर करें', 'आज से असली ग्रोथ शुरू'],
        bulletsEn: ['Open link & Add to Home', 'Share with creator friends', 'Start growing safely today'],
        bulletsHinglish: ['Link kholo & Install karo', 'Doston ko share karo', 'Real growth aaj se shuru'],
        scriptHi:
          'अभी vijay-yomx dot onrender dot com खोलो, InstaBoost Pro इंस्टॉल करो… और आज से असली ग्रोथ शुरू करो!',
        scriptEn:
          'Open vijay-yomx dot onrender dot com right now, install InstaBoost Pro free, and start growing organically today!',
        scriptHinglish:
          'Abhi vijay-yomx dot onrender dot com kholo, app install karo… aur aaj se real growth shuru karo!',
        fallbackDuration: 7.4,
        visual: 'ad-cta',
        cardLabel: 'FREE INSTALL',
        cardHighlight: 'vijay-yomx.onrender.com',
      },
    ],
  },
  {
    id: 'app-guide',
    badgeHi: 'ऐप गाइड',
    badgeEn: 'App Guide',
    nameHi: 'InstaBoost Pro ट्यूटोरियल',
    nameEn: 'InstaBoost Pro Walkthrough',
    descHi: 'ऐप इस्तेमाल करने के सभी स्टेप्स, सुरक्षा और फीचर्स का पूरा परिचय।',
    descEn: 'Complete step-by-step walkthrough of InstaBoost Pro features and safety.',
    defaultMood: 'upbeat',
    defaultVoice: 'Kore',
    accent: ['#ec4899', '#9333ea'],
    scenes: [
      {
        id: 'intro',
        step: '01',
        kicker: 'InstaBoost Pro',
        titleHi: 'ऑर्गेनिक इंस्टाग्राम ग्रोथ',
        titleEn: 'Organic Instagram Growth',
        bulletsHi: ['बिल्कुल फ्री कोर टूल्स', 'असली क्रिएटर कम्युनिटी', 'हिंदी + इंग्लिश सपोर्ट'],
        bulletsEn: ['Free core growth tools', 'Real creator community', 'Hindi + English support'],
        scriptHi:
          'नमस्ते! पेश है InstaBoost Pro — एक फ्री और सुरक्षित ऐप जो आपको असली कंटेंट और कम्युनिटी की मदद से इंस्टाग्राम फॉलोअर्स ऑर्गेनिक तरीके से बढ़ाने में मदद करता है।',
        scriptEn:
          'Welcome to InstaBoost Pro — a free, safe creator companion built to help you grow genuine Instagram followers organically through real content and community.',
        fallbackDuration: 7.5,
        visual: 'hero',
      },
      {
        id: 'safety',
        step: '02',
        kicker: 'Step 1 · Safe Sign-In',
        titleHi: 'Google से सुरक्षित लॉगिन',
        titleEn: 'Secure Google Sign-In',
        bulletsHi: ['पासवर्ड कभी नहीं मांगा जाता', 'कोई बॉट या फेक फॉलोअर नहीं', 'आपका ईमेल पूरी तरह प्राइवेट'],
        bulletsEn: ['Password never requested', 'Zero bots or fake followers', 'Your email stays private'],
        scriptHi:
          'शुरू करने के लिए बस Google अकाउंट से सुरक्षित साइन इन करें। InstaBoost Pro कभी भी आपका इंस्टाग्राम पासवर्ड नहीं मांगता और न ही किसी बॉट का इस्तेमाल करता है।',
        scriptEn:
          'Start by signing in securely with Google. InstaBoost Pro never asks for your Instagram password and uses zero bots or fake followers.',
        fallbackDuration: 7.5,
        visual: 'safety',
      },
      {
        id: 'profiles',
        step: '03',
        kicker: 'Step 2 · Profiles',
        titleHi: 'प्रोफ़ाइल प्रमोट करें',
        titleEn: 'Promote Your Profile',
        bulletsHi: ['अपना पब्लिक यूज़रनेम जोड़ें', 'पसंद के निश में क्रिएटर्स खोजें', 'लाइक और फ़ॉलो पूरी तरह स्वैच्छिक'],
        bulletsEn: ['List your public username', 'Discover niche creators', 'Voluntary likes & follows'],
        scriptHi:
          'Profiles टैब में जाकर अपना पब्लिक इंस्टाग्राम यूज़रनेम और बायो जोड़ें। यहाँ आप अपनी कैटेगरी के असली क्रिएटर्स को खोजकर अपनी मर्ज़ी से लाइक और फ़ॉलो कर सकते हैं।',
        scriptEn:
          'Open the Profiles tab to list your public Instagram username and bio. Browse fellow creators in your niche and like or follow only the pages you genuinely enjoy.',
        fallbackDuration: 8,
        visual: 'profiles',
      },
      {
        id: 'reels',
        step: '04',
        kicker: 'Step 3 · Reels',
        titleHi: 'रील्स शेयर और डिस्कवर करें',
        titleEn: 'Share & Discover Reels',
        bulletsHi: ['पब्लिक Reel लिंक सबमिट करें', 'कार्ड थीम चुनें', 'कम्युनिटी के साथ शेयर करें'],
        bulletsEn: ['Submit public Reel links', 'Pick a crisp cover theme', 'Share with the community'],
        scriptHi:
          'Reels टैब में अपनी नई पब्लिक इंस्टाग्राम रील का लिंक शेयर करें। खूबसूरत कार्ड थीम चुनें ताकि दूसरे क्रिएटर्स आपकी रील आसानी से देख और शेयर कर सकें।',
        scriptEn:
          'In the Reels tab, submit your public Instagram Reel link with a crisp cover theme so community creators can discover, watch, and share your latest video.',
        fallbackDuration: 7.5,
        visual: 'reels',
      },
      {
        id: 'captions',
        step: '05',
        kicker: 'Step 4 · AI Studio',
        titleHi: 'कैप्शन और हैशटैग स्टूडियो',
        titleEn: 'Caption & Hashtag Studio',
        bulletsHi: ['हिंदी, इंग्लिश और हिंग्लिश टोन', 'ट्रेंडिंग ऑर्गेनिक हैशटैग', 'एक टैप में कॉपी करें'],
        bulletsEn: ['English, Hindi & Hinglish tones', 'Organic hashtag sets', 'One-tap copy'],
        scriptHi:
          'Captions टैब में बस अपनी पोस्ट का विषय लिखें। AI आपको तुरंत आकर्षक कैप्शन, सही हैशटैग और बायो आइडिया देगा, जिन्हें आप एक टैप में कॉपी कर सकते हैं।',
        scriptEn:
          'In the Captions studio, simply describe your post. Get fresh captions, organic hashtag sets, and bio ideas in English, Hindi, or Hinglish ready to copy in one tap.',
        fallbackDuration: 8,
        visual: 'captions',
      },
      {
        id: 'tracker',
        step: '06',
        kicker: 'Step 5 · Growth Tracker',
        titleHi: 'प्रगति ट्रैक करें और आगे बढ़ें',
        titleEn: 'Track Progress & Grow',
        bulletsHi: ['रोज़ के ग्रोथ टास्क पूरे करें', 'साप्ताहिक फॉलोअर चार्ट देखें', 'InstaBoost Pro आज ही इंस्टॉल करें'],
        bulletsEn: ['Complete daily growth tasks', 'View weekly progress chart', 'Install InstaBoost Pro today'],
        scriptHi:
          'रोज़ाना के आसान टास्क पूरे करके पॉइंट्स और स्ट्रीक बनाएं, और Growth Tracker में अपना असली फॉलोअर ग्राफ देखें। तो आज ही InstaBoost Pro इंस्टॉल करें और ऑर्गेनिक ग्रोथ शुरू करें!',
        scriptEn:
          'Complete daily organic challenges to keep your streak alive, log your real follower progress in the Growth Tracker chart, and install InstaBoost Pro today!',
        fallbackDuration: 8.5,
        visual: 'tracker',
      },
    ],
  },
  {
    id: 'growth-tips',
    badgeHi: 'वायरल रील',
    badgeEn: 'Viral Reel',
    nameHi: '5 ऑर्गेनिक ग्रोथ टिप्स',
    nameEn: '5 Organic Growth Tips',
    descHi: 'इंस्टाग्राम पर तेज़ और असली ग्रोथ के 5 सबसे असरदार नियम।',
    descEn: '5 practical habits that drive real reach, saves, and loyal followers.',
    defaultMood: 'upbeat',
    defaultVoice: 'Puck',
    accent: ['#f43f5e', '#a855f7'],
    scenes: [
      {
        id: 'gt-1',
        step: '01',
        kicker: 'Growth Reel · Intro',
        titleHi: 'फॉलोअर्स क्यों नहीं बढ़ रहे?',
        titleEn: 'Why Growth Feels Stuck',
        bulletsHi: ['सिर्फ रील डालना काफ़ी नहीं', 'सही सिस्टम चाहिए', 'ये 5 टिप्स ज़रूर आज़माएं'],
        bulletsEn: ['Posting alone is not enough', 'You need a simple system', 'Try these 5 proven tips'],
        scriptHi:
          'क्या आप रोज़ रील्स डाल रहे हैं फिर भी फॉलोअर्स नहीं बढ़ रहे? तो रुकिए, ये पांच आसान टिप्स आपकी इंस्टाग्राम रीच और ऑर्गेनिक ग्रोथ दोनों बढ़ा सकते हैं!',
        scriptEn:
          'Posting Reels every day and still stuck at the same follower count? Here are five simple habits that can genuinely lift your reach and organic growth.',
        fallbackDuration: 7,
        visual: 'hook',
        cardLabel: '0–3 SEC HOOK',
        cardHighlight: '5 Growth Tips',
      },
      {
        id: 'gt-2',
        step: '02',
        kicker: 'Tip 01 · Hook Power',
        titleHi: 'पहली 3 सेकंड दमदार रखें',
        titleEn: 'Win The First 3 Seconds',
        bulletsHi: ['सवाल या चौंकाने वाला तथ्य', 'स्क्रीन पर साफ़ टेक्स्ट लिखें', 'लंबा इंट्रो बिल्कुल न करें'],
        bulletsEn: ['Lead with a bold question', 'Add crisp on-screen text', 'Skip slow introductions'],
        scriptHi:
          'टिप नंबर एक: पहली तीन सेकंड में ही दर्शक को रोकें। कोई मजबूत सवाल या साफ टेक्स्ट ऑन-स्क्रीन दिखाएं ताकि लोग आपकी रील स्क्रॉल न करें।',
        scriptEn:
          'Tip one: hook viewers in the first three seconds. Open with a bold question or sharp headline so people stop scrolling immediately.',
        fallbackDuration: 7,
        visual: 'tip',
        cardLabel: 'RETENTION RULE',
        cardHighlight: 'Hook > Intro',
      },
      {
        id: 'gt-3',
        step: '03',
        kicker: 'Tip 02 · Save Worthy',
        titleHi: 'सेव और शेयर वाला कंटेंट',
        titleEn: 'Create Save-Worthy Posts',
        bulletsHi: ['लाइक से ज़्यादा अहम सेव', 'लिस्ट, टिप्स और गाइड बनाएं', 'छोटी और साफ़ जानकारी दें'],
        bulletsEn: ['Saves beat vanity likes', 'Lists, tips & quick guides', 'Clear takeaway value'],
        scriptHi:
          'टिप नंबर दो: ऐसा कंटेंट बनाएं जिसे लोग सेव और दोस्तों को शेयर करें। क्योंकि इंस्टाग्राम एल्गोरिदम लाइक से ज़्यादा सेव और शेयर को बढ़ावा देता है।',
        scriptEn:
          'Tip two: make content worth saving and sharing. Checklists, quick guides, and practical tips signal real value to the Instagram algorithm.',
        fallbackDuration: 7.2,
        visual: 'checklist',
        cardLabel: 'ALGORITHM SIGNAL',
        cardHighlight: 'Saves + Shares',
      },
      {
        id: 'gt-4',
        step: '04',
        kicker: 'Tip 03 · Smart Hashtags',
        titleHi: 'कम लेकिन सही हैशटैग',
        titleEn: 'Focused Niche Hashtags',
        bulletsHi: ['स्पैम हैशटैग से बचें', '5 से 10 निश टैग चुनें', 'कैप्शन में कीवर्ड लिखें'],
        bulletsEn: ['Skip spammy mega-tags', 'Pick 5–10 niche tags', 'Use keywords in captions'],
        scriptHi:
          'टिप नंबर तीन: तीस रैंडम हैशटैग की जगह अपनी कैटेगरी के पांच से दस सटीक हैशटैग लगाएं और कैप्शन में ज़रूरी कीवर्ड ज़रूर लिखें।',
        scriptEn:
          'Tip three: skip thirty random hashtags. Use five to ten focused niche tags and naturally include clear keywords inside your caption.',
        fallbackDuration: 7,
        visual: 'captions',
      },
      {
        id: 'gt-5',
        step: '05',
        kicker: 'Tip 04 · Consistency',
        titleHi: 'रोज़ थोड़ा असली जुड़ाव',
        titleEn: 'Show Up Consistently',
        bulletsHi: ['हफ़्ते में 4 से 5 क्वालिटी रील', 'कमेंट्स का दिल से जवाब दें', 'सही निश में नियमित रहें'],
        bulletsEn: ['4–5 quality Reels weekly', 'Reply genuinely to comments', 'Stay consistent in one niche'],
        scriptHi:
          'टिप नंबर चार: हफ़्ते में कम से कम चार क्वालिटी रील्स डालें और हर कमेंट का असली जवाब दें। लगातार सक्रिय रहने से ही भरोसा और फॉलोअर्स बढ़ते हैं।',
        scriptEn:
          'Tip four: post four to five quality Reels a week and reply thoughtfully to comments. Consistency builds trust, and trust turns viewers into followers.',
        fallbackDuration: 7.2,
        visual: 'tracker',
      },
      {
        id: 'gt-6',
        step: '06',
        kicker: 'Tip 05 · Save & Follow',
        titleHi: 'आज से शुरू करें ग्रोथ!',
        titleEn: 'Save & Start Today!',
        bulletsHi: ['इस रील को सेव करें', 'दोस्त के साथ शेयर करें', 'रोज़ाना टिप्स के लिए फ़ॉलो करें'],
        bulletsEn: ['Save this Reel for later', 'Share with a creator friend', 'Follow for daily tips'],
        scriptHi:
          'और टिप नंबर पांच: इस रील को अभी सेव कर लें ताकि अगली पोस्ट बनाते वक्त काम आए। ऐसे ही असली इंस्टाग्राम टिप्स के लिए InstaBoost Pro को फ़ॉलो करें!',
        scriptEn:
          'And tip five: save this Reel right now so you remember it before your next post. Share it with a creator friend and follow for daily organic growth tips!',
        fallbackDuration: 7.5,
        visual: 'cta',
        cardLabel: 'CALL TO ACTION',
        cardHighlight: 'Save · Share · Follow',
      },
    ],
  },
  {
    id: 'reel-hooks',
    badgeHi: 'हुक फॉर्मूला',
    badgeEn: 'Hook Formula',
    nameHi: 'वायरल रील हुक आइडियाज़',
    nameEn: 'Viral Reel Hook Ideas',
    descHi: 'दर्शकों को पहली 3 सेकंड में रोकने वाले 4 ज़बरदस्त हिंदी/इंग्लिश हुक।',
    descEn: '4 attention-grabbing opening lines that boost Reel watch time.',
    defaultMood: 'lofi',
    defaultVoice: 'Zephyr',
    accent: ['#ec4899', '#6366f1'],
    scenes: [
      {
        id: 'rh-1',
        step: '01',
        kicker: 'Watch Time Secret',
        titleHi: 'लोग 2 सेकंड में स्क्रॉल क्यों करते हैं?',
        titleEn: 'Stop The Scroll In 2 Secs',
        bulletsHi: ['शुरुआत धीमी होती है', 'सीधी बात नहीं दिखती', 'ये 4 हुक कॉपी करें'],
        bulletsEn: ['Slow openings lose viewers', 'No clear promise upfront', 'Steal these 4 hooks'],
        scriptHi:
          'अगर आपकी रील को लोग दो सेकंड में स्क्रॉल कर देते हैं, तो समस्या कंटेंट में नहीं बल्कि शुरुआत के हुक में है। आज देखिए चार ऐसे हुक जो तुरंत ध्यान खींचते हैं।',
        scriptEn:
          'If viewers scroll past your Reel in two seconds, the issue is usually your opening hook. Save these four lines that instantly hold attention.',
        fallbackDuration: 7.2,
        visual: 'hook',
        cardLabel: 'OPENING FORMULA',
        cardHighlight: '4 Viral Hooks',
      },
      {
        id: 'rh-2',
        step: '02',
        kicker: 'Hook 01 · Mistake',
        titleHi: 'गलती बताने वाला हुक',
        titleEn: 'The Mistake Callout',
        bulletsHi: ['“ये 1 गलती तुरंत बंद करें…”', 'जिज्ञासा तुरंत जगती है', 'हर कैटेगरी में असरदार'],
        bulletsEn: ['“Stop doing this mistake…”', 'Triggers instant curiosity', 'Works for every niche'],
        scriptHi:
          'हुक नंबर एक: गलती बताने वाला हुक। बोलिए — “ज्यादातर लोग ये एक बड़ी गलती करते हैं, इसे आज ही बंद करें।” दर्शक जवाब जानने के लिए ज़रूर रुकेंगे।',
        scriptEn:
          'Hook one: call out a common mistake. Start with “Stop making this one mistake right now.” Viewers immediately pause to make sure they are not doing it.',
        fallbackDuration: 7.5,
        visual: 'tip',
        cardLabel: 'CURIOSITY HOOK',
        cardHighlight: 'Stop This Mistake',
      },
      {
        id: 'rh-3',
        step: '03',
        kicker: 'Hook 02 · Secret List',
        titleHi: 'नंबर और वादे वाला हुक',
        titleEn: 'The Numbered Promise',
        bulletsHi: ['“3 फ्री टूल्स जो समय बचाएं”', 'आँखें नंबर पर रुकती हैं', 'सेव होने के ज़्यादा चांस'],
        bulletsEn: ['“3 free tools that save hours”', 'Numbers lock attention', 'High save potential'],
        scriptHi:
          'हुक नंबर दो: नंबर वाला हुक। जैसे — “तीन फ्री ट्रिक्स जो आपका आधा समय बचा देंगी।” दिमाग को साफ नंबर और पक्का फायदा तुरंत पसंद आता है।',
        scriptEn:
          'Hook two: use a clear number. Say “Three free tricks that save you hours every week.” Specific promises earn higher saves and replays.',
        fallbackDuration: 7.2,
        visual: 'checklist',
        cardLabel: 'NUMBER HOOK',
        cardHighlight: '3 Free Tricks',
      },
      {
        id: 'rh-4',
        step: '04',
        kicker: 'Hook 03 · Relatable POV',
        titleHi: '“क्या आपके साथ भी होता है?”',
        titleEn: 'The Relatable POV',
        bulletsHi: ['दिल से जुड़ने वाली बात', 'कमेंट्स तेज़ी से बढ़ते हैं', 'दोस्त को टैग करते हैं लोग'],
        bulletsEn: ['Instant emotional connection', 'Sparks real comments', 'Drives friend tags'],
        scriptHi:
          'हुक नंबर तीन: रिलेटेबल सवाल। जब आप ऐसी बात कहते हैं जो हर कोई महसूस करता है, तो लोग कमेंट करते हैं और अपने दोस्तों को शेयर करते हैं।',
        scriptEn:
          'Hook three: start with a relatable POV question. When viewers feel understood, they comment, laugh, and send the Reel straight to a friend.',
        fallbackDuration: 7,
        visual: 'profiles',
      },
      {
        id: 'rh-5',
        step: '05',
        kicker: 'Hook 04 · Visual Pattern',
        titleHi: 'बोलने से पहले एक्शन दिखाएं',
        titleEn: 'Move First, Talk Second',
        bulletsHi: ['पहले फ्रेम में बदलाव लाएं', 'साफ़ बड़े अक्षर लगाएं', 'तेज़ और सहज कट्स रखें'],
        bulletsEn: ['Motion in the first frame', 'Big, readable captions', 'Snappy visual pacing'],
        scriptHi:
          'हुक नंबर चार: विज़ुअल हुक। पहला फ्रेम शांत न रखें—थोड़ा ज़ूम, मूवमेंट और बड़ा साफ टेक्स्ट दिखाएं ताकि साउंड बंद होने पर भी बात समझ आए।',
        scriptEn:
          'Hook four: add visual motion on frame one. Pair movement with bold readable captions so your hook works even when sound is muted.',
        fallbackDuration: 7.2,
        visual: 'reels',
      },
      {
        id: 'rh-6',
        step: '06',
        kicker: 'Ready To Post',
        titleHi: 'अगली रील में ज़रूर आज़माएं',
        titleEn: 'Try One On Your Next Reel',
        bulletsHi: ['रियल हुक से वॉच टाइम बढ़ता है', 'ये वीडियो सेव कर लें', 'अपने क्रिएटर ग्रुप में भेजें'],
        bulletsEn: ['Strong hooks boost watch time', 'Save this cheat sheet', 'Share with your squad'],
        scriptHi:
          'अपनी अगली रील में इनमें से कोई एक हुक ज़रूर आज़माएं और फर्क खुद देखें। इस वीडियो को सेव करें और रोज़ाना नए आइडियाज़ के लिए फ़ॉलो करना न भूलें!',
        scriptEn:
          'Test one of these hooks on your very next Reel and watch your retention climb. Save this guide and follow for more creator scripts!',
        fallbackDuration: 7.2,
        visual: 'cta',
        cardLabel: 'YOUR NEXT POST',
        cardHighlight: 'Pick 1 Hook Today',
      },
    ],
  },
  {
    id: 'bio-makeover',
    badgeHi: 'प्रोफ़ाइल गाइड',
    badgeEn: 'Profile Guide',
    nameHi: 'प्रोफ़ाइल और बायो मेकओवर',
    nameEn: 'Bio & Profile Makeover',
    descHi: 'विज़िटर्स को असली फॉलोअर में बदलने के लिए आकर्षक बायो कैसे बनाएं।',
    descEn: 'Turn profile visitors into genuine followers with a clean bio layout.',
    defaultMood: 'ambient',
    defaultVoice: 'Charon',
    accent: ['#c084fc', '#ec4899'],
    scenes: [
      {
        id: 'bm-1',
        step: '01',
        kicker: 'Profile Audit',
        titleHi: 'विज़िटर्स फ़ॉलो क्यों नहीं करते?',
        titleEn: 'Turn Visitors Into Followers',
        bulletsHi: ['सिर्फ 5 सेकंड का फ़ैसला', 'बायो साफ़ होना ज़रूरी', 'प्रोफ़ाइल को प्रोफेशनल बनाएं'],
        bulletsEn: ['People decide in 5 seconds', 'Clarity beats cleverness', 'Simple profile upgrade'],
        scriptHi:
          'जब कोई आपकी रील देखकर प्रोफ़ाइल खोलता है, तो वह सिर्फ पांच सेकंड में तय करता है कि फ़ॉलो करे या नहीं। आइए अपनी प्रोफ़ाइल को परफेक्ट बनाते हैं।',
        scriptEn:
          'When someone opens your profile from a Reel, you have five seconds to earn their follow. Let us upgrade your Instagram bio step by step.',
        fallbackDuration: 7.2,
        visual: 'hero',
      },
      {
        id: 'bm-2',
        step: '02',
        kicker: 'Step 01 · Search Name',
        titleHi: 'नाम के आगे कीवर्ड लिखें',
        titleEn: 'Add Keywords To Your Name',
        bulletsHi: ['सिर्फ अपना नाम न लिखें', 'कैटेगरी साथ जोड़ें', 'सर्च में जल्दी दिखेंगे'],
        bulletsEn: ['Go beyond just your name', 'Include your main niche', 'Show up in IG search'],
        scriptHi:
          'कदम एक: अपने डिस्प्ले नेम के आगे अपनी कैटेगरी का कीवर्ड जोड़ें, जैसे “राहुल | फिटनेस टिप्स”। इससे इंस्टाग्राम सर्च में आपकी प्रोफ़ाइल जल्दी मिलेगी।',
        scriptEn:
          'Step one: add a searchable keyword next to your display name, like “Riya | Travel Tips.” It helps new people find your account in search.',
        fallbackDuration: 7.2,
        visual: 'tip',
        cardLabel: 'SEARCHABLE NAME',
        cardHighlight: 'Name | Niche',
      },
      {
        id: 'bm-3',
        step: '03',
        kicker: 'Step 02 · 3-Line Bio',
        titleHi: 'साफ़ 3-लाइन बायो लिखें',
        titleEn: 'Use The 3-Line Bio',
        bulletsHi: ['आप किसकी मदद करते हैं', 'यहाँ क्या कंटेंट मिलेगा', 'एक आसान कॉल-टू-एक्शन'],
        bulletsEn: ['Who you create for', 'What value you share', 'One clear CTA line'],
        scriptHi:
          'कदम दो: बायो को तीन आसान लाइनों में रखें—आप क्या शेयर करते हैं, दर्शक को क्या फायदा मिलेगा, और आखिर में फ़ॉलो या लिंक का साफ कॉल-टू-एक्शन।',
        scriptEn:
          'Step two: keep your bio to three crisp lines—who you help, what content they get, and one simple call to action.',
        fallbackDuration: 7.5,
        visual: 'checklist',
        cardLabel: 'BIO STRUCTURE',
        cardHighlight: 'Value · Proof · CTA',
      },
      {
        id: 'bm-4',
        step: '04',
        kicker: 'Step 03 · Pinned Posts',
        titleHi: '3 बेस्ट पोस्ट पिन करें',
        titleEn: 'Pin Your Best 3 Posts',
        bulletsHi: ['एक परिचय वाली रील', 'एक सबसे ज़्यादा पसंद पोस्ट', 'एक भरोसेमंद गाइड'],
        bulletsEn: ['1 intro / story Reel', '1 top-performing post', '1 high-value guide'],
        scriptHi:
          'कदम तीन: प्रोफ़ाइल के ऊपर अपनी तीन सबसे अच्छी पोस्ट पिन करें—ताकि नए विज़िटर्स को पहली नज़र में ही आपकी क्वालिटी समझ आ जाए।',
        scriptEn:
          'Step three: pin your best three posts at the top of your grid so first-time visitors immediately see your strongest work.',
        fallbackDuration: 7,
        visual: 'reels',
      },
      {
        id: 'bm-5',
        step: '05',
        kicker: 'Step 04 · AI Bio Ideas',
        titleHi: 'तुरंत नए बायो आइडिया पाएं',
        titleEn: 'Generate Fresh Bio Ideas',
        bulletsHi: ['InstaBoost Pro Studio खोलें', 'अपनी कैटेगरी और टोन चुनें', 'सेकंडों में 4 बायो तैयार'],
        bulletsEn: ['Open InstaBoost AI Studio', 'Pick your niche & tone', 'Get 4 clean bios fast'],
        scriptHi:
          'कदम चार: अगर सही शब्द नहीं मिल रहे, तो InstaBoost Pro के AI Studio में बस अपना विषय लिखें और सेकंडों में चार शानदार बायो आइडिया कॉपी करें।',
        scriptEn:
          'Step four: stuck finding the right words? Open the InstaBoost Pro AI Studio, enter your niche, and copy four polished bio ideas in seconds.',
        fallbackDuration: 7.5,
        visual: 'captions',
      },
      {
        id: 'bm-6',
        step: '06',
        kicker: 'Makeover Complete',
        titleHi: 'आज ही बायो अपडेट करें',
        titleEn: 'Refresh Your Bio Today',
        bulletsHi: ['प्रोफ़ाइल तुरंत साफ़ दिखेगी', 'ज़्यादा विज़िटर फ़ॉलो करेंगे', 'रील को सेव और शेयर करें'],
        bulletsEn: ['Cleaner first impression', 'Higher profile-to-follow rate', 'Save & share this Reel'],
        scriptHi:
          'सिर्फ पांच मिनट लगाकर आज ही अपना बायो अपडेट करें और नए विज़िटर्स को असली फॉलोअर में बदलें। पसंद आया हो तो सेव और शेयर ज़रूर करें!',
        scriptEn:
          'Spend five minutes updating your bio today and turn more visits into real followers. Save this checklist and share it with a friend!',
        fallbackDuration: 7.2,
        visual: 'cta',
        cardLabel: '5-MIN UPGRADE',
        cardHighlight: 'Update Your Bio',
      },
    ],
  },
  {
    id: 'myths-facts',
    badgeHi: 'मिथक vs सच',
    badgeEn: 'Myth vs Fact',
    nameHi: 'इंस्टाग्राम मिथक बनाम सच',
    nameEn: 'Instagram Myths vs Facts',
    descHi: 'गलतफहमियाँ दूर करने वाली तेज़, एंगेजिंग और शेयर करने लायक रील।',
    descEn: 'Fast-paced myth-busting Reel that sparks comments and shares.',
    defaultMood: 'upbeat',
    defaultVoice: 'Kore',
    accent: ['#f97316', '#ec4899'],
    scenes: [
      {
        id: 'mf-1',
        step: '01',
        kicker: 'Creator Truths',
        titleHi: 'इंस्टाग्राम के 4 बड़े मिथक',
        titleEn: '4 Big Instagram Myths',
        bulletsHi: ['अफ़वाहों से बचें', 'सही तरीके से ग्रो करें', 'नंबर 3 सबसे ज़रूरी है'],
        bulletsEn: ['Stop believing rumors', 'Grow the honest way', 'Wait for myth #3'],
        scriptHi:
          'इंस्टाग्राम ग्रोथ के नाम पर बहुत सारी गलतफहमियाँ फैली हैं। आइए जानते हैं चार बड़े मिथक और उनके पीछे का असली सच।',
        scriptEn:
          'There is a lot of bad advice floating around about Instagram growth. Let us bust four common myths with the real facts.',
        fallbackDuration: 6.8,
        visual: 'hook',
        cardLabel: 'MYTH BUSTERS',
        cardHighlight: 'Myth vs Fact',
      },
      {
        id: 'mf-2',
        step: '02',
        kicker: 'Myth 01',
        titleHi: 'क्या फेक फॉलोअर्स मदद करते हैं?',
        titleEn: 'Do Fake Followers Help?',
        bulletsHi: ['मिथक: ज़्यादा नंबर से रीच बढ़ती है', 'सच: रीच और भरोसा दोनों गिरते हैं', 'हमेशा ऑर्गेनिक ऑडियंस जोड़ें'],
        bulletsEn: ['Myth: bigger numbers boost reach', 'Fact: dead accounts hurt reach', 'Always grow real humans'],
        scriptHi:
          'मिथक एक: फेक फॉलोअर्स से अकाउंट बड़ा दिखता है और रीच बढ़ती है। सच: ये आपकी एंगेजमेंट गिरा देते हैं और असली दर्शकों तक पोस्ट पहुँचना बंद हो जाता है।',
        scriptEn:
          'Myth one: fake followers make your page look bigger and boost reach. Fact: inactive accounts tank your engagement and hurt real discovery.',
        fallbackDuration: 7.5,
        visual: 'myth',
        cardLabel: 'MYTH #1 · FAKE NUMBERS',
        cardHighlight: 'Real > Fake',
      },
      {
        id: 'mf-3',
        step: '03',
        kicker: 'Myth 02',
        titleHi: 'क्या 30 हैशटैग ज़रूरी हैं?',
        titleEn: 'Need 30 Hashtags?',
        bulletsHi: ['मिथक: पूरे 30 टैग लगाने होंगे', 'सच: 5–10 सटीक टैग काफ़ी हैं', 'क्वालिटी कंटेंट सबसे ऊपर'],
        bulletsEn: ['Myth: always max out 30 tags', 'Fact: 5–10 focused tags work', 'Content quality wins'],
        scriptHi:
          'मिथक दो: हर पोस्ट में तीस हैशटैग भरने ज़रूरी हैं। सच: कुछ सटीक, कैटेगरी से जुड़े हैशटैग और साफ कैप्शन कहीं बेहतर नतीजे देते हैं।',
        scriptEn:
          'Myth two: you must cram thirty hashtags on every post. Fact: five to ten accurate niche tags paired with clear captions perform far better.',
        fallbackDuration: 7.2,
        visual: 'myth',
        cardLabel: 'MYTH #2 · HASHTAGS',
        cardHighlight: '5–10 Niche Tags',
      },
      {
        id: 'mf-4',
        step: '04',
        kicker: 'Myth 03',
        titleHi: 'क्या कम व्यूज़ = शैडोबैन?',
        titleEn: 'Low Views = Shadowban?',
        bulletsHi: ['मिथक: अकाउंट बैन हो गया है', 'सच: अक्सर हुक या टॉपिक कमजोर होता है', 'इनसाइट्स देखकर सुधारें'],
        bulletsEn: ['Myth: Instagram hid your page', 'Fact: usually hook or topic fit', 'Review insights & iterate'],
        scriptHi:
          'मिथक तीन: कम व्यूज़ का मतलब हमेशा शैडोबैन होता है। सच: ज़्यादातर बार हुक या विषय दर्शकों को पसंद नहीं आता। बस इनसाइट्स देखकर अगला वीडियो बेहतर बनाएं।',
        scriptEn:
          'Myth three: a drop in views always means a shadowban. Fact: it is usually the hook or topic match. Review your insights and test a fresh angle.',
        fallbackDuration: 7.5,
        visual: 'myth',
        cardLabel: 'MYTH #3 · SHADOWBAN',
        cardHighlight: 'Fix The Hook',
      },
      {
        id: 'mf-5',
        step: '05',
        kicker: 'Myth 04',
        titleHi: 'क्या 10 हज़ार के बाद ही कमाई?',
        titleEn: 'Only Big Pages Grow?',
        bulletsHi: ['मिथक: छोटे पेज आगे नहीं बढ़ते', 'सच: निश भरोसा सबसे ताकतवर है', 'कम फॉलोअर्स में भी बड़ी रीच'],
        bulletsEn: ['Myth: small pages cannot win', 'Fact: focused niches convert', 'Trust beats huge size'],
        scriptHi:
          'मिथक चार: सिर्फ बड़े अकाउंट्स ही वायरल होते हैं। सच: सही टॉपिक और असली जुड़ाव के साथ छोटे क्रिएटर्स की रील्स भी लाखों लोगों तक पहुँचती हैं।',
        scriptEn:
          'Myth four: only giant accounts get reach. Fact: crisp, helpful Reels from small creators regularly outperform big pages.',
        fallbackDuration: 7.2,
        visual: 'tracker',
      },
      {
        id: 'mf-6',
        step: '06',
        kicker: 'Comment Below',
        titleHi: 'आपने कौन सा मिथक सुना था?',
        titleEn: 'Which Myth Surprised You?',
        bulletsHi: ['कमेंट में नंबर लिखें', 'दोस्त को ये सच शेयर करें', 'सुरक्षित ग्रोथ के लिए फ़ॉलो करें'],
        bulletsEn: ['Comment the myth number', 'Share with a creator friend', 'Follow for honest tips'],
        scriptHi:
          'आपने इनमें से कौन सा मिथक सबसे ज़्यादा सुना था? कमेंट में नंबर लिखिए और इस वीडियो को अपने क्रिएटर दोस्तों के साथ शेयर कीजिए!',
        scriptEn:
          'Which of these myths did you hear the most? Drop the number in the comments and share this with a creator friend!',
        fallbackDuration: 7,
        visual: 'cta',
        cardLabel: 'JOIN THE CHAT',
        cardHighlight: 'Comment 1, 2, 3 or 4',
      },
    ],
  },
  {
    id: 'viral-hashtags',
    badgeHi: 'हैशटैग ट्रिक',
    badgeEn: 'Hashtags',
    nameHi: 'वायरल रील हैशटैग फ़ॉर्मूला',
    nameEn: 'Viral Reel Hashtag Formula',
    descHi: 'सही हैशटैग और कीवर्ड से रील्स को सही दर्शकों तक पहुँचाने की आसान रणनीति।',
    descEn: 'Use focused hashtag ladders and keywords so Reels reach the right audience.',
    defaultMood: 'upbeat',
    defaultVoice: 'Zephyr',
    accent: ['#06b6d4', '#a855f7'],
    scenes: [
      {
        id: 'vh-1',
        step: '01',
        kicker: 'Hashtag Strategy',
        titleHi: 'वायरल रील के लिए सही हैशटैग',
        titleEn: 'Right Hashtags For Viral Reach',
        bulletsHi: ['30 रैंडम टैग लगाना बंद करें', 'सही दर्शक तक रील पहुँचाएं', '3-3-3 फ़ॉर्मूला आज़माएं'],
        bulletsEn: ['Stop stuffing 30 random tags', 'Reach your real audience', 'Try the 3-3-3 ladder'],
        scriptHi:
          'क्या आप हर रील में तीस रैंडम हैशटैग भर देते हैं? रुकिए! सही हैशटैग लगाने का आसान तीन-तीन-तीन फ़ॉर्मूला जान लीजिए जिससे आपकी रील सही दर्शकों तक पहुँचे।',
        scriptEn:
          'Still pasting thirty random hashtags on every Reel? Try this simple three-by-three hashtag formula so Instagram shows your video to the right people.',
        fallbackDuration: 7.5,
        visual: 'hook',
        cardLabel: 'HASHTAG LADDER',
        cardHighlight: '3 · 3 · 3 Formula',
      },
      {
        id: 'vh-2',
        step: '02',
        kicker: 'Layer 01 · Broad',
        titleHi: '3 बड़े कैटेगरी हैशटैग',
        titleEn: '3 Broad Topic Tags',
        bulletsHi: ['विषय साफ़ बताएं', 'जैसे #TravelIndia #FitnessTips', 'सिर्फ टॉपिक से जुड़े रखें'],
        bulletsEn: ['Name your main topic', 'E.g. #TravelIndia #FitnessTips', 'Always match your video'],
        scriptHi:
          'पहले तीन हैशटैग बड़े और कैटेगरी से जुड़े रखें—जैसे ट्रैवल इंडिया या फिटनेस टिप्स। ये इंस्टाग्राम को बताते हैं कि आपकी रील किस विषय पर है।',
        scriptEn:
          'Pick three broad topic tags that clearly name your category, like Travel India or Fitness Tips, so Instagram understands your Reel immediately.',
        fallbackDuration: 7.2,
        visual: 'tip',
        cardLabel: 'LAYER 1 OF 3',
        cardHighlight: '3 Broad Tags',
      },
      {
        id: 'vh-3',
        step: '03',
        kicker: 'Layer 02 · Mid-Tier',
        titleHi: '3 मीडियम निश हैशटैग',
        titleEn: '3 Mid-Size Niche Tags',
        bulletsHi: ['ज़्यादा कॉम्पिटिशन नहीं होता', 'टॉप रील में रैंक करना आसान', 'असली रुचि वाले लोग जुड़ते हैं'],
        bulletsEn: ['Lower competition pool', 'Easier to stay visible', 'Attracts interested viewers'],
        scriptHi:
          'अगले तीन हैशटैग मीडियम साइज़ निश वाले चुनें। इनमें भीड़ कम होती है, इसलिए आपकी रील देर तक लोगों को दिखती है और असली फॉलोअर आते हैं।',
        scriptEn:
          'Next, add three mid-size niche hashtags. Less competition means your Reel stays visible longer and reaches people who genuinely care.',
        fallbackDuration: 7.4,
        visual: 'checklist',
        cardLabel: 'LAYER 2 OF 3',
        cardHighlight: '3 Mid-Tier Tags',
      },
      {
        id: 'vh-4',
        step: '04',
        kicker: 'Layer 03 · Specific',
        titleHi: '3 एकदम सटीक टैग + कीवर्ड',
        titleEn: '3 Exact Tags + Keywords',
        bulletsHi: ['कैप्शन में मुख्य शब्द लिखें', 'ब्रांड या शहर का नाम जोड़ें', 'स्पैम टैग बिल्कुल न लगाएं'],
        bulletsEn: ['Place keywords in captions', 'Include city or micro-niche', 'Avoid banned spam tags'],
        scriptHi:
          'आखिर के तीन टैग बिल्कुल खास और अपने वीडियो या शहर से जुड़े रखें। साथ ही कैप्शन में भी मुख्य कीवर्ड लिखें ताकि सर्च में रील ऊपर आए।',
        scriptEn:
          'Finish with three laser-specific tags tied to your topic or location, and write those keywords naturally in your caption for search discovery.',
        fallbackDuration: 7.5,
        visual: 'captions',
      },
      {
        id: 'vh-5',
        step: '05',
        kicker: 'What To Avoid',
        titleHi: 'इन हैशटैग गलतियों से बचें',
        titleEn: 'Avoid These Tag Mistakes',
        bulletsHi: ['मिथक: हर बार एक ही टैग कॉपी करें', 'सच: विषय के अनुसार टैग बदलें', 'बैन या #follow4follow से बचें'],
        bulletsEn: ['Myth: reuse one block forever', 'Fact: rotate per Reel topic', 'Skip #follow4follow spam'],
        scriptHi:
          'हर पोस्ट पर एक ही हैशटैग सेट कॉपी न करें और फ़ॉलो फॉर फ़ॉलो जैसे स्पैम टैग से बचें। इससे रीच गिरने के बजाय बढ़ती रहेगी।',
        scriptEn:
          'Never copy-paste the exact same hashtag block on every post, and avoid spammy tags like follow for follow that hurt your reach.',
        fallbackDuration: 7.2,
        visual: 'myth',
        cardLabel: 'HASHTAG CHECK',
        cardHighlight: 'Fresh > Copy-Paste',
      },
      {
        id: 'vh-6',
        step: '06',
        kicker: 'Generate Fast',
        titleHi: 'एक टैप में नए हैशटैग पाएं',
        titleEn: 'Get Fresh Tags In One Tap',
        bulletsHi: ['InstaBoost AI Studio खोलें', 'अपनी रील का टॉपिक लिखें', 'रील को सेव और शेयर करें'],
        bulletsEn: ['Open InstaBoost AI Studio', 'Describe your Reel topic', 'Save & share this guide'],
        scriptHi:
          'खुद सोचने का समय बचाएं—InstaBoost Pro के AI Studio में बस रील का विषय लिखें और सेकंडों में सटीक हैशटैग कॉपी करें। इस वीडियो को सेव करना न भूलें!',
        scriptEn:
          'Save time brainstorming—open the InstaBoost Pro AI Studio, enter your Reel topic, and copy tailored organic hashtags in seconds. Save this Reel!',
        fallbackDuration: 7.6,
        visual: 'cta',
        cardLabel: 'TRY AI STUDIO',
        cardHighlight: 'Copy Fresh Tags',
      },
    ],
  },
  {
    id: 'ig-promotion',
    badgeHi: 'प्रमोशन गाइड',
    badgeEn: 'Promotion',
    nameHi: 'अकाउंट और रील प्रमोट कैसे करें',
    nameEn: 'How To Promote Your Page',
    descHi: 'बिना पासवर्ड और बिना बॉट के प्रोफ़ाइल और रील्स को असली लोगों तक पहुँचाएं।',
    descEn: 'Promote your Instagram profile and Reels organically without bots or risk.',
    defaultMood: 'upbeat',
    defaultVoice: 'Puck',
    accent: ['#ec4899', '#f59e0b'],
    scenes: [
      {
        id: 'pr-1',
        step: '01',
        kicker: 'Safe Promotion',
        titleHi: 'इंस्टाग्राम पेज प्रमोट कैसे करें?',
        titleEn: 'Promote Your Page Safely',
        bulletsHi: ['बढ़िया रील बनाना पहला कदम', 'फ्री और सुरक्षित प्रमोशन तरीके', 'कोई बॉट या पासवर्ड नहीं'],
        bulletsEn: ['Great content comes first', 'Free & safe promo methods', 'Zero bots or passwords'],
        scriptHi:
          'अच्छी रील बनाने के बाद असली चुनौती होती है उसे ज़्यादा लोगों तक पहुँचाना। आइए जानते हैं प्रोफ़ाइल और रील प्रमोट करने के चार बिल्कुल सुरक्षित और फ्री तरीके।',
        scriptEn:
          'Making a great Reel is half the job—getting real people to see it is the next step. Here are four safe, free ways to promote your page.',
        fallbackDuration: 7.4,
        visual: 'hero',
      },
      {
        id: 'pr-2',
        step: '02',
        kicker: 'Method 01 · Story Push',
        titleHi: 'स्टोरी और हाइलाइट से रीच बढ़ाएं',
        titleEn: 'Use Stories & Highlights',
        bulletsHi: ['नई रील स्टोरी पर शेयर करें', 'छोटा सवाल या पोल लगाएं', 'ज़रूरी रील हाइलाइट में रखें'],
        bulletsEn: ['Share new Reels to Stories', 'Add a quick poll sticker', 'Save best Reels to Highlights'],
        scriptHi:
          'पहला तरीका: हर नई रील को स्टोरी पर एक पोल या सवाल के साथ शेयर करें, ताकि आपके पुराने फॉलोअर्स भी तुरंत देखकर एंगेजमेंट बढ़ाएं।',
        scriptEn:
          'Method one: share every fresh Reel to your Story with a simple poll or question so existing followers watch and boost early momentum.',
        fallbackDuration: 7.2,
        visual: 'reels',
      },
      {
        id: 'pr-3',
        step: '03',
        kicker: 'Method 02 · Collab Posts',
        titleHi: 'क्रिएटर्स के साथ कोलैब करें',
        titleEn: 'Team Up With Collabs',
        bulletsHi: ['अपने निश के क्रिएटर चुनें', 'Collab फ़ीचर से पोस्ट डालें', 'दोनों ऑडियंस तक रीच पहुँचेगी'],
        bulletsEn: ['Find creators in your niche', 'Use Instagram Collab tag', 'Reach two audiences at once'],
        scriptHi:
          'दूसरा तरीका: अपनी ही कैटेगरी के छोटे क्रिएटर्स के साथ कोलैब रील बनाएं। एक ही पोस्ट दोनों पेजों की ऑडियंस को दिखती है और असली फॉलोअर मिलते हैं।',
        scriptEn:
          'Method two: collaborate with fellow creators in your niche. One Collab Reel introduces your page to both audiences naturally.',
        fallbackDuration: 7.4,
        visual: 'profiles',
      },
      {
        id: 'pr-4',
        step: '04',
        kicker: 'Method 03 · Community',
        titleHi: 'InstaBoost Pro पर फ्री लिस्टिंग',
        titleEn: 'List Free On InstaBoost Pro',
        bulletsHi: ['सिर्फ पब्लिक यूज़रनेम और लिंक', 'लाइक और फ़ॉलो पूरी तरह स्वैच्छिक', 'सुरक्षित क्रिएटर डिस्कवरी'],
        bulletsEn: ['Only public handle & Reel link', 'Voluntary likes & follows', 'Safe creator discovery hub'],
        scriptHi:
          'तीसरा तरीका: InstaBoost Pro में अपना पब्लिक यूज़रनेम और रील लिंक फ्री में जोड़ें। यहाँ दूसरे क्रिएटर्स आपकी पसंद की रील देखकर अपनी मर्ज़ी से सपोर्ट करते हैं।',
        scriptEn:
          'Method three: list your public username and Reel link for free inside InstaBoost Pro so real creators can discover and voluntarily support your work.',
        fallbackDuration: 7.6,
        visual: 'safety',
      },
      {
        id: 'pr-5',
        step: '05',
        kicker: 'Method 04 · First Hour',
        titleHi: 'पहले घंटे में सक्रिय रहें',
        titleEn: 'Stay Active In Hour One',
        bulletsHi: ['हर कमेंट का जल्दी जवाब दें', 'अच्छी बातचीत शुरू करें', 'शुरुआती एंगेजमेंट रीच बढ़ाती है'],
        bulletsEn: ['Reply quickly to comments', 'Ask follow-up questions', 'Early chats lift discovery'],
        scriptHi:
          'चौथा तरीका: रील पोस्ट करने के पहले एक घंटे में आने वाले हर कमेंट का जल्दी और दिल से जवाब दें। इससे इंस्टाग्राम आपकी रील को आगे प्रमोट करता है।',
        scriptEn:
          'Method four: reply thoughtfully to every comment during the first hour after posting. Active conversations signal Instagram to push your Reel further.',
        fallbackDuration: 7.4,
        visual: 'tracker',
      },
      {
        id: 'pr-6',
        step: '06',
        kicker: 'Stay Honest',
        titleHi: 'शॉर्टकट नहीं, असली प्रमोशन चुनें',
        titleEn: 'Choose Real Promotion',
        bulletsHi: ['फ़ेक फॉलोअर से अकाउंट बचाएं', 'असली कम्युनिटी धीरे पर पक्की बढ़ती है', 'इस गाइड को अभी सेव करें'],
        bulletsEn: ['Never buy fake followers', 'Real reach lasts much longer', 'Save & share this guide'],
        scriptHi:
          'याद रखें—फेक फॉलोअर बेचने वाली साइट्स से दूर रहें। सुरक्षित और असली प्रमोशन ही लंबे समय तक साथ देता है। वीडियो पसंद आया तो सेव और शेयर करें!',
        scriptEn:
          'Always skip shady sites selling fake followers. Honest, organic promotion protects your account and builds a loyal community. Save and share!',
        fallbackDuration: 7.5,
        visual: 'cta',
        cardLabel: 'SAFE PROMOTION',
        cardHighlight: 'Organic Reach Wins',
      },
    ],
  },
  {
    id: 'account-suspended',
    badgeHi: 'असली गाइड',
    badgeEn: 'Real Flow',
    nameHi: 'सस्पेंड ID रिकवरी (लाइव फ्लो)',
    nameEn: 'ID Unban Appeal (Live Flow)',
    descHi: 'असली मोबाइल स्क्रीन वॉकथ्रू के साथ सस्पेंड अकाउंट अपील करने का सही और सुरक्षित तरीका।',
    descEn: 'Realistic step-by-step phone walkthrough of the official Instagram appeal & recovery flow.',
    defaultMood: 'lofi',
    defaultVoice: 'Charon',
    accent: ['#f43f5e', '#fb923c'],
    scenes: [
      {
        id: 'as-1',
        step: '01',
        kicker: 'Real Recovery Flow',
        titleHi: 'अचानक ID सस्पेंड हो गई?',
        titleEn: 'Account Suddenly Suspended?',
        titleHinglish: 'Achanak ID Suspend Ho Gayi?',
        bulletsHi: ['रुकिए… बिल्कुल मत घबराएं', '180 दिन का अपील टाइम मिलता है', 'सीधे स्क्रीन पर स्टेप्स देखें'],
        bulletsEn: ['Stay calm, do not panic', '180 days to submit appeal', 'Follow the exact screen flow'],
        bulletsHinglish: ['Rukiye… bilkul mat ghabrao', '180 days appeal window milti hai', 'Screen par real steps dekho'],
        scriptHi:
          'रुकिए… अगर आपकी इंस्टाग्राम आईडी अचानक सस्पेंड हो गई है, तो बिल्कुल मत घबराएं। स्क्रीन पर देखिए — बिल्कुल असली ऑफ़िशियल अपील प्रोसेस, स्टेप बाय स्टेप।',
        scriptEn:
          'Pause for a second… if your Instagram account suddenly got suspended, do not panic. Watch this realistic step-by-step walkthrough of the official appeal process.',
        scriptHinglish:
          'Ruko… agar aapki Instagram ID achanak suspend ho gayi hai, toh bilkul mat ghabrao. Screen par dekho — ekdum real official appeal process, step by step.',
        fallbackDuration: 7.8,
        visual: 'ig-suspended',
        cardLabel: 'OFFICIAL NOTICE',
        cardHighlight: '180 Days Left',
      },
      {
        id: 'as-2',
        step: '02',
        kicker: 'Step 01 · Official Mail',
        titleHi: 'पहले असली Meta ईमेल जांचें',
        titleEn: 'Check The Real Meta Email',
        titleHinglish: 'Pehle Real Meta Email Check Karo',
        bulletsHi: ['सेंडर @mail.instagram.com देखें', 'सस्पेंड होने का असली कारण पढ़ें', 'फ़र्जी लिंक पर कभी टैप न करें'],
        bulletsEn: ['Verify @mail.instagram.com', 'Read the exact notice reason', 'Ignore fake phishing links'],
        bulletsHinglish: ['Sender @mail.instagram.com dekho', 'Exact suspend reason padho', 'Fake links par tap mat karo'],
        scriptHi:
          'सबसे पहले अपना ईमेल खोलें और सेंडर एड्रेस ध्यान से देखें — असली मेल हमेशा mail dot instagram dot com से ही आता है। किसी अनजान लिंक को बिल्कुल न छुएं।',
        scriptEn:
          'First, open your email inbox and check the sender address carefully. Genuine notices come from mail dot instagram dot com — never tap suspicious links.',
        scriptHinglish:
          'Sabse pehle apna inbox kholo aur sender check karo. Real mail hamesha mail dot instagram dot com se aata hai… kisi fake link par bilkul click mat karna.',
        fallbackDuration: 8.2,
        visual: 'ig-email',
        cardLabel: 'VERIFIED INBOX',
        cardHighlight: 'Official Sender',
      },
      {
        id: 'as-3',
        step: '03',
        kicker: 'Step 02 · Live Appeal',
        titleHi: 'ऐप से ही अपील सबमिट करें',
        titleEn: 'Submit Appeal In The App',
        titleHinglish: 'App Se Seedha Appeal Bhejo',
        bulletsHi: ['Appeal बटन पर टैप करें', 'OTP और पहचान वेरिफ़ाई करें', 'रिव्यू स्टेटस शांत मन से देखें'],
        bulletsEn: ['Tap Appeal inside Instagram', 'Verify email & phone code', 'Track official review status'],
        bulletsHinglish: ['Appeal button par tap karo', 'OTP & identity verify karo', 'Status: Official review'],
        scriptHi:
          'अब स्क्रीन पर दिख रहे अपील बटन पर टैप करें। अपना फ़ोन नंबर या ईमेल वेरिफ़ाई करें, साफ़ और सच्ची जानकारी भेजें… और आपकी रिक्वेस्ट सीधे ऑफ़िशियल रिव्यू में चली जाती है।',
        scriptEn:
          'Now tap Appeal right inside the app. Verify your phone or email, confirm your identity honestly… and your request goes straight into official review.',
        scriptHinglish:
          'Ab screen par dikh rahe Appeal button par tap karo. Apna OTP aur email verify karo, honest details submit karo… aur aapki ID seedha official review mein chali jaati hai.',
        fallbackDuration: 8.4,
        visual: 'ig-appeal',
        cardLabel: 'SUBMITTED',
        cardHighlight: 'Under Review',
      },
      {
        id: 'as-4',
        step: '04',
        kicker: 'Step 03 · Scam Alert',
        titleHi: 'पैसे मांगने वाले ठगों से बचें',
        titleEn: 'Block Paid Unban Scammers',
        titleHinglish: 'Paid Unban Scammers Se Bacho',
        bulletsHi: ['“₹500 में अनबैन” बिल्कुल फ़र्ज़ी', 'पासवर्ड या OTP किसी को न दें', 'सिर्फ़ Meta रिव्यू ही असली रास्ता'],
        bulletsEn: ['Paid DM offers are scams', 'Never share password or OTP', 'Only Meta reviews appeals'],
        bulletsHinglish: ['"₹500 mein unban" total fake', 'Password ya OTP kisi ko mat do', 'Sirf Meta review real hai'],
        scriptHi:
          'एक सबसे बड़ी बात… कमेंट या DM में जो लोग पैसे लेकर आईडी खोलने की बात करते हैं, वे सब स्कैमर हैं। अपना पासवर्ड या OTP किसी को भी कभी मत देना।',
        scriptEn:
          'One crucial reminder… anyone in comments or DMs promising paid instant unbans is a scammer. Never share your password or OTP with anyone.',
        scriptHinglish:
          'Ek zaroori warning… DM mein jo log paise leke ID unban karne ka vaada karte hain, woh sab scammer hain. Apna password ya OTP kisi ko bhi kabhi mat dena.',
        fallbackDuration: 8.0,
        visual: 'ig-scam',
        cardLabel: 'SCAM ALERT',
        cardHighlight: 'Block Fake Agents',
      },
      {
        id: 'as-5',
        step: '05',
        kicker: 'Step 04 · Back Safe',
        titleHi: 'ID वापस मिलते ही 2FA ऑन करें',
        titleEn: 'Lock Security With 2FA',
        titleHinglish: 'ID Wapas Aate Hi 2FA On Karo',
        bulletsHi: ['Two-Factor Auth तुरंत ऑन करें', 'पुराने बॉट ऐप्स हटा दें', 'बैकअप ईमेल और नंबर जोड़ें'],
        bulletsEn: ['Switch on 2-Factor Auth', 'Remove risky bot apps', 'Save backup email & phone'],
        bulletsHinglish: ['Two-Factor Auth ON karo', 'Risky bot apps remove karo', 'Backup email & phone jodo'],
        scriptHi:
          'और जैसे ही आपका अकाउंट रिव्यू होकर वापस आ जाए… सबसे पहले टू-फैक्टर ऑथेंटिकेशन ऑन करें, रिस्की थर्ड-पार्टी ऐप्स हटाएं, और अपनी प्रोफ़ाइल को पूरी तरह सुरक्षित लॉक करें।',
        scriptEn:
          'And the moment your account is restored… switch on two-factor authentication, remove third-party automation apps, and lock down your profile security.',
        scriptHinglish:
          'Aur jaise hi aapki ID review hoke wapas aaye… turant Two-Factor Auth on karo, risky third-party apps hatao, aur apne account ko hamesha ke liye safe lock kar lo.',
        fallbackDuration: 8.2,
        visual: 'ig-restored',
        cardLabel: 'SECURED',
        cardHighlight: '2FA Enabled',
      },
      {
        id: 'as-6',
        step: '06',
        kicker: 'Stay Safe Always',
        titleHi: 'यह गाइड हर क्रिएटर तक पहुँचाएं',
        titleEn: 'Share To Protect Creators',
        titleHinglish: 'Ye Guide Har Creator Ko Bhejo',
        bulletsHi: ['हमेशा ऑर्गेनिक तरीका चुनें', 'ज़रूरत के लिए सेव कर लें', 'दोस्तों को अभी शेयर करें'],
        bulletsEn: ['Always grow organically', 'Save for emergencies', 'Share with creator friends'],
        bulletsHinglish: ['Hamesha organic grow karo', 'Zaroorat ke liye save rakho', 'Doston ko abhi share karo'],
        scriptHi:
          'आपकी मेहनत से बनी आईडी अनमोल है। इस असली गाइड को सेव कर लें और उस हर दोस्त को भेजें जिसका अकाउंट खतरे में पड़ सकता है। हमेशा सुरक्षित रहें!',
        scriptEn:
          'Your hard-earned account matters. Save this official recovery walkthrough right now and share it with a creator friend who might need it someday.',
        scriptHinglish:
          'Aapki mehnat se bani ID bohot keemti hai. Is real recovery guide ko abhi save karo aur apne har creator dost ko share karo. Stay safe, keep growing!',
        fallbackDuration: 7.8,
        visual: 'cta',
        cardLabel: 'SAVE & SHARE',
        cardHighlight: 'Protect Your ID',
      },
    ],
  },
];
