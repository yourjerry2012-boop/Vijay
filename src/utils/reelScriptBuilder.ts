import type { VideoTemplate } from '../data/videoTemplates';

interface NichePreset {
  keywords: string[];
  accent: [string, string];
  mood: 'lofi' | 'upbeat' | 'ambient';
  voice: 'Kore' | 'Puck' | 'Zephyr' | 'Charon';
  pointsHi: [string, string, string, string];
  pointsEn: [string, string, string, string];
  detailsHi: [string[], string[], string[], string[]];
  detailsEn: [string[], string[], string[], string[]];
  narrationHi: [string, string, string, string];
  narrationEn: [string, string, string, string];
}

const PRESETS: NichePreset[] = [
  {
    keywords: ['instaboost', 'insta boost', 'app', 'use', 'kaise', 'guide', 'tutorial'],
    accent: ['#ec4899', '#9333ea'],
    mood: 'upbeat',
    voice: 'Kore',
    pointsHi: [
      'Google से सुरक्षित साइन इन',
      'Profiles में अपना हैंडल जोड़ें',
      'Reels और Captions का उपयोग',
      'Daily Tasks और Tracker देखें',
    ],
    pointsEn: [
      'Sign In Safely With Google',
      'List Your Public Handle',
      'Share Reels & AI Captions',
      'Track Daily Growth Progress',
    ],
    detailsHi: [
      ['इंस्टाग्राम पासवर्ड कभी नहीं लगता', 'ईमेल पूरी तरह सुरक्षित रहता है', 'कोई बॉट या स्पैम नहीं'],
      ['पब्लिक यूज़रनेम और बायो लिखें', 'कैटेगरी के क्रिएटर्स खोजें', 'लाइक और फ़ॉलो अपनी मर्ज़ी से'],
      ['नई पब्लिक रील लिंक शेयर करें', 'हिंदी-इंग्लिश कैप्शन पाएं', 'एक टैप में हैशटैग कॉपी करें'],
      ['रोज़ के आसान टास्क पूरे करें', 'पॉइंट्स और स्ट्रीक बनाएं', 'असली फॉलोअर ग्राफ ट्रैक करें'],
    ],
    detailsEn: [
      ['Never asks IG password', 'Your email stays private', 'Zero bots or fake followers'],
      ['Add public username & bio', 'Browse real niche creators', 'Voluntary likes & follows'],
      ['Submit public Reel links', 'Get Hindi & English captions', 'One-tap hashtag copy'],
      ['Finish simple daily tasks', 'Build your daily streak', 'Log real follower growth'],
    ],
    narrationHi: [
      'सबसे पहले Google अकाउंट से सुरक्षित लॉगिन करें। यह ऐप कभी भी आपका इंस्टाग्राम पासवर्ड नहीं मांगता।',
      'अब Profiles टैब में अपना पब्लिक यूज़रनेम जोड़ें और असली क्रिएटर्स को अपनी मर्ज़ी से सपोर्ट करें।',
      'Reels टैब में अपनी नई रील का लिंक शेयर करें और Captions टैब से आकर्षक कैप्शन और हैशटैग कॉपी करें।',
      'रोज़ के आसान टास्क पूरे करें और Growth Tracker में अपनी असली फॉलोअर प्रगति देखते रहें।',
    ],
    narrationEn: [
      'First, sign in securely with Google. This app never asks for your Instagram password.',
      'Next, add your public handle in Profiles and voluntarily discover creators in your niche.',
      'Share your latest Reel link in the Reels tab and grab fresh captions and hashtags in Captions.',
      'Complete daily organic challenges and track your real follower progress inside Growth Tracker.',
    ],
  },
  {
    keywords: ['fitness', 'gym', 'workout', 'health', 'diet', 'weight', 'yoga'],
    accent: ['#f97316', '#ec4899'],
    mood: 'upbeat',
    voice: 'Puck',
    pointsHi: ['साफ़ और छोटा लक्ष्य रखें', 'सही फॉर्म सबसे ज़रूरी', 'डाइट और नींद संतुलित करें', 'लगातार अभ्यास जारी रखें'],
    pointsEn: ['Set One Clear Weekly Goal', 'Focus On Clean Form First', 'Balance Food And Sleep', 'Stay Consistent Every Day'],
    detailsHi: [
      ['एक बार में छोटा बदलाव चुनें', 'रोज़ 20 मिनट से शुरुआत करें', 'प्रगति डायरी में लिखें'],
      ['भारी वज़न से पहले तकनीक सीखें', 'चोट से बचाव ज़रूरी है', 'हल्का वॉर्मअप न छोड़ें'],
      ['पर्याप्त पानी और प्रोटीन लें', '7–8 घंटे पूरी नींद लें', 'जंक फूड धीरे-धीरे कम करें'],
      ['मूड न हो तब भी थोड़ा चलें', 'खुद की तुलना सिर्फ खुद से करें', 'नतीजे समय के साथ आते हैं'],
    ],
    detailsEn: [
      ['Start with 20 minutes daily', 'Pick one realistic target', 'Log each finished session'],
      ['Form matters more than weight', 'Always warm up first', 'Prevent avoidable injuries'],
      ['Hydrate & eat enough protein', 'Aim for 7–8 hours sleep', 'Cut junk food gradually'],
      ['Show up even on low days', 'Compare only to yesterday', 'Real results take patience'],
    ],
    narrationHi: [
      'शुरुआत छोटे लक्ष्य से करें—रोज़ सिर्फ बीस मिनट का नियमित वर्कआउट बड़ा फर्क लाता है।',
      'भारी वज़न उठाने से पहले सही फॉर्म और वॉर्मअप पर ध्यान दें ताकि चोट से बच सकें।',
      'अच्छी डाइट, पर्याप्त पानी और सात से आठ घंटे की नींद आपके नतीजों को दोगुना करती है।',
      'मोटिवेशन आए या न आए, अनुशासन बनाए रखें—असली बदलाव लगातार मेहनत से आता है।',
    ],
    narrationEn: [
      'Start small—twenty focused minutes a day beats an extreme plan you quit next week.',
      'Master your form and warm up properly before chasing heavier weights.',
      'Good hydration, balanced meals, and proper sleep power your recovery.',
      'Keep showing up even on slow days—consistency always wins long term.',
    ],
  },
  {
    keywords: ['travel', 'trip', 'vlog', 'tour', 'destination', 'explore', 'mountain'],
    accent: ['#06b6d4', '#8b5cf6'],
    mood: 'lofi',
    voice: 'Zephyr',
    pointsHi: ['पहला शॉट सिनेमैटिक रखें', '3 अलग एंगल शूट करें', 'प्राकृतिक आवाज़ जोड़ें', 'जगह का सही नाम और टिप दें'],
    pointsEn: ['Open With A Scenic Hook', 'Shoot 3 Quick Angles', 'Keep Natural Ambient Sound', 'Share One Useful Tip'],
    detailsHi: [
      ['गोल्डन आवर की रोशनी चुनें', '2–3 सेकंड में जगह दिखाएं', 'कैमरा स्थिर रखें'],
      ['वाइड, मीडियम और क्लोज़-अप शॉट', 'चलते हुए स्मूद मूवमेंट लें', 'हर क्लिप छोटी रखें'],
      ['हवा या पानी की आवाज़ हल्की रखें', 'म्यूज़िक के बीट पर कट लगाएं', 'कहानी जैसा माहौल बनाएं'],
      ['बजट या समय का सुझाव जोड़ें', 'कैप्शन में लोकेशन लिखें', 'लोग इसे तुरंत सेव करेंगे'],
    ],
    detailsEn: [
      ['Use golden hour light', 'Reveal the view fast', 'Keep the camera steady'],
      ['Wide, medium & close shots', 'Slow smooth panning', 'Keep clips 1–2 seconds'],
      ['Layer soft ambient audio', 'Cut clips on the beat', 'Build an immersive mood'],
      ['Mention budget or best time', 'Tag exact location cleanly', 'Boosts saves instantly'],
    ],
    narrationHi: [
      'पहला शॉट ऐसा चुनें जो दो सेकंड में दर्शक का मन मोह ले—गोल्डन आवर सबसे बढ़िया रहता है।',
      'हर जगह से वाइड, मीडियम और क्लोज़-अप तीन एंगल लें ताकि वीडियो प्रोफेशनल लगे।',
      'बैकग्राउंड म्यूज़िक के साथ हल्की नेचुरल आवाज़ रखें और बीट पर कट लगाएं।',
      'आखिर में लोकेशन और बजट का एक काम का सुझाव जोड़ें ताकि लोग आपकी रील सेव करें।',
    ],
    narrationEn: [
      'Open with a breathtaking two-second shot—golden hour lighting instantly grabs attention.',
      'Capture wide, medium, and close-up angles at every spot for effortless editing.',
      'Blend gentle natural sound with your music and cut smoothly on the beat.',
      'End with one practical tip like budget or timing so viewers hit Save.',
    ],
  },
  {
    keywords: ['food', 'recipe', 'cooking', 'kitchen', 'chef', 'dish', 'nashta', 'chai'],
    accent: ['#f59e0b', '#ef4444'],
    mood: 'upbeat',
    voice: 'Kore',
    pointsHi: ['तैयार डिश पहले दिखाएं', 'सामग्री जल्दी और साफ़ बताएं', 'असली कुकिंग साउंड रखें', 'आसान टिप के साथ खत्म करें'],
    pointsEn: ['Show The Final Dish First', 'List Ingredients Clearly', 'Keep Crispy Kitchen Sounds', 'End With A Quick Pro Tip'],
    detailsHi: [
      ['पहले 2 सेकंड में स्वादिष्ट झलक', 'अच्छी रोशनी में प्लेट दिखाएं', 'तुरंत भूख जगाने वाला हुक'],
      ['मात्रा स्क्रीन पर लिख दें', 'तेज़ और साफ़ स्टेप्स रखें', 'कोई ज़रूरी मसाला न छूटे'],
      ['तड़के या क्रंच की आवाज़ जोड़ें', 'शॉट्स बहुत लंबे न हों', 'व्यूअर्स को मज़ा आता है'],
      ['कैप्शन में पूरी रेसिपी दें', 'वैकल्पिक सामग्री बताएं', 'रील ज़्यादा सेव होती है'],
    ],
    detailsEn: [
      ['2-second mouthwatering tease', 'Shoot near bright light', 'Instant craving hook'],
      ['Put quantities on screen', 'Keep steps short & snappy', 'Easy to follow along'],
      ['Highlight sizzle or crunch', 'Avoid slow filler clips', 'Boosts replay time'],
      ['Write full recipe in caption', 'Add a quick swap tip', 'Earns more saves & shares'],
    ],
    narrationHi: [
      'वीडियो की शुरुआत में तैयार डिश की शानदार झलक दिखाएं ताकि लोग तुरंत रुक जाएं।',
      'सारी सामग्री और सही मात्रा स्क्रीन पर साफ लिखें ताकि कोई भी आसानी से बना सके।',
      'तड़के, कटिंग और क्रंच की हल्की आवाज़ रखें—इससे रेसिपी और असली लगती है।',
      'कैप्शन में पूरी रेसिपी और एक आसान टिप लिखना न भूलें ताकि लोग इसे सेव करें।',
    ],
    narrationEn: [
      'Show the finished dish in the first two seconds to hook every food lover instantly.',
      'Keep ingredients and quantities clear on screen so anyone can cook along.',
      'Include real sizzle and crunch sounds for extra sensory appeal.',
      'Drop the full recipe in your caption to encourage saves and shares.',
    ],
  },
];

export function buildLocalReelTemplate(topic: string): VideoTemplate {
  const cleanTopic = topic.trim().slice(0, 60) || 'Instagram Growth Tips';
  const lower = cleanTopic.toLowerCase();
  const preset = PRESETS.find((p) => p.keywords.some((kw) => lower.includes(kw)));
  const stamp = Date.now().toString(36);

  const accent: [string, string] = preset ? preset.accent : ['#ec4899', '#9333ea'];
  const mood = preset ? preset.mood : 'upbeat';
  const voice = preset ? preset.voice : 'Kore';

  const pointsHi = preset
    ? preset.pointsHi
    : ['मजबूत हुक से शुरुआत', 'काम की छोटी जानकारी दें', 'साफ़ और तेज़ एडिटिंग रखें', 'असली जुड़ाव बढ़ाएं'];
  const pointsEn = preset
    ? preset.pointsEn
    : ['Open With A Bold Hook', 'Deliver Practical Value', 'Keep Edits Clean & Fast', 'Build Real Engagement'];

  const detailsHi = preset
    ? preset.detailsHi
    : [
        [`${cleanTopic} पर सीधा सवाल पूछें`, 'पहली 3 सेकंड तेज़ रखें', 'बड़ा साफ़ टेक्स्ट लगाएं'],
        ['लंबा भाषण बिल्कुल न दें', '3 आसान कदमों में समझाएं', 'हर बात काम की रखें'],
        ['बीट के साथ सीन बदलें', 'साफ़ सबटाइटल ज़रूर लगाएं', 'अच्छी रोशनी इस्तेमाल करें'],
        ['कमेंट में सवाल पूछें', 'सही हैशटैग जोड़ें', 'दर्शकों को जवाब ज़रूर दें'],
      ];
  const detailsEn = preset
    ? preset.detailsEn
    : [
        [`Lead with a crisp ${cleanTopic} hook`, 'Grab attention in 3 secs', 'Use bold on-screen text'],
        ['Skip slow introductions', 'Break down into clear steps', 'Keep every tip useful'],
        ['Cut smoothly to the beat', 'Add readable captions', 'Shoot in clean lighting'],
        ['Ask a question to comment', 'Use focused niche tags', 'Reply warmly to viewers'],
      ];

  const narrationHi = preset
    ? preset.narrationHi
    : [
        `${cleanTopic} के बारे में सबसे पहले तीन सेकंड में दमदार हुक या सवाल दिखाएं ताकि लोग स्क्रॉल न करें।`,
        'अब सीधे काम की बात तीन से चार आसान स्टेप्स में समझाएं ताकि दर्शक आखिर तक देखें।',
        'वीडियो में साफ़ सबटाइटल, अच्छी रोशनी और सहज एडिटिंग रखें।',
        'आखिर में कमेंट करने या वीडियो सेव करने का साफ कारण दें ताकि असली जुड़ाव बढ़े।',
      ];
  const narrationEn = preset
    ? preset.narrationEn
    : [
        `For ${cleanTopic}, open with a bold three-second hook or question so viewers stop scrolling.`,
        'Deliver your main point in crisp, simple steps that hold attention until the end.',
        'Keep lighting clean, pacing brisk, and captions easy to read even on mute.',
        'Close with a natural reason to comment or save so your organic reach grows.',
      ];

  return {
    id: `local-${stamp}`,
    badgeHi: 'स्मार्ट टेम्पलेट',
    badgeEn: 'Smart Template',
    nameHi: cleanTopic,
    nameEn: cleanTopic,
    descHi: `${cleanTopic} पर तुरंत तैयार 6-सीन इंस्टाग्राम रील वीडियो।`,
    descEn: `Instant 6-scene Instagram Reel video tailored for ${cleanTopic}.`,
    defaultMood: mood,
    defaultVoice: voice,
    accent,
    isCustom: true,
    scenes: [
      {
        id: `local-${stamp}-1`,
        step: '01',
        kicker: 'Opening Hook',
        titleHi: cleanTopic,
        titleEn: cleanTopic,
        bulletsHi: ['सिर्फ 60 सेकंड की आसान गाइड', 'शुरू से अंत तक देखें', 'आखिर में ज़रूर सेव करें'],
        bulletsEn: ['Quick 60-second guide', 'Watch till the end', 'Save for later'],
        scriptHi: `नमस्ते! आज हम बात करेंगे ${cleanTopic} के बारे में। ये चार आसान कदम आपका समय और मेहनत दोनों बचाएंगे!`,
        scriptEn: `Hey creators! Today let us break down ${cleanTopic} into four simple steps you can use right away.`,
        scriptHinglish: `Hey creators! Aaj baat karte hain ${cleanTopic} ke baare mein. Ye 4 simple steps aapki help karenge — end tak zaroor dekhna!`,
        fallbackDuration: 7.2,
        visual: 'hook',
        cardLabel: 'REEL GUIDE',
        cardHighlight: cleanTopic.slice(0, 22),
      },
      {
        id: `local-${stamp}-2`,
        step: '02',
        kicker: 'Step 01',
        titleHi: pointsHi[0],
        titleEn: pointsEn[0],
        titleHinglish: pointsEn[0],
        bulletsHi: detailsHi[0],
        bulletsEn: detailsEn[0],
        scriptHi: narrationHi[0],
        scriptEn: narrationEn[0],
        scriptHinglish: `Step 1 — ${pointsEn[0]}. ${narrationEn[0]}`,
        fallbackDuration: 7.2,
        visual: 'tip',
        cardLabel: 'STEP 01',
        cardHighlight: pointsEn[0].slice(0, 22),
      },
      {
        id: `local-${stamp}-3`,
        step: '03',
        kicker: 'Step 02',
        titleHi: pointsHi[1],
        titleEn: pointsEn[1],
        titleHinglish: pointsEn[1],
        bulletsHi: detailsHi[1],
        bulletsEn: detailsEn[1],
        scriptHi: narrationHi[1],
        scriptEn: narrationEn[1],
        scriptHinglish: `Step 2 — ${pointsEn[1]}. ${narrationEn[1]}`,
        fallbackDuration: 7.4,
        visual: 'checklist',
        cardLabel: 'STEP 02',
        cardHighlight: pointsEn[1].slice(0, 22),
      },
      {
        id: `local-${stamp}-4`,
        step: '04',
        kicker: 'Step 03',
        titleHi: pointsHi[2],
        titleEn: pointsEn[2],
        titleHinglish: pointsEn[2],
        bulletsHi: detailsHi[2],
        bulletsEn: detailsEn[2],
        scriptHi: narrationHi[2],
        scriptEn: narrationEn[2],
        scriptHinglish: `Step 3 — ${pointsEn[2]}. ${narrationEn[2]}`,
        fallbackDuration: 7.4,
        visual: 'reels',
      },
      {
        id: `local-${stamp}-5`,
        step: '05',
        kicker: 'Step 04',
        titleHi: pointsHi[3],
        titleEn: pointsEn[3],
        titleHinglish: pointsEn[3],
        bulletsHi: detailsHi[3],
        bulletsEn: detailsEn[3],
        scriptHi: narrationHi[3],
        scriptEn: narrationEn[3],
        scriptHinglish: `Step 4 — ${pointsEn[3]}. ${narrationEn[3]}`,
        fallbackDuration: 7.2,
        visual: 'tracker',
      },
      {
        id: `local-${stamp}-6`,
        step: '06',
        kicker: 'Save & Share',
        titleHi: 'पसंद आया? सेव और फ़ॉलो करें!',
        titleEn: 'Save, Share & Follow!',
        titleHinglish: 'Pasand Aaya? Save & Share Karo!',
        bulletsHi: ['इस वीडियो को अभी सेव करें', 'दोस्त के साथ शेयर करें', 'रोज़ाना नए आइडिया के लिए फ़ॉलो'],
        bulletsEn: ['Save this Reel for later', 'Share with a friend', 'Follow for daily tips'],
        bulletsHinglish: ['Is Reel ko abhi save karo', 'Creator dost ko share karo', 'Daily tips ke liye follow'],
        scriptHi: `अगर ${cleanTopic} पर ये वीडियो काम का लगा हो, तो इसे सेव करें और अपने दोस्तों के साथ शेयर करना न भूलें!`,
        scriptEn: `If you found this ${cleanTopic} guide helpful, save this Reel and share it with a creator friend!`,
        scriptHinglish: `Agar ${cleanTopic} par ye guide helpful lagi ho, toh abhi save karo aur apne creator doston ko share karna mat bhoolna!`,
        fallbackDuration: 7,
        visual: 'cta',
        cardLabel: 'THANK YOU',
        cardHighlight: 'Save · Share · Follow',
      },
    ],
  };
}
