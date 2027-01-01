import { CourseModule } from '../types';

export const MODULE_8_AI: CourseModule = {
  id: 8,
  slug: 'ai-in-cybersecurity',
  title: 'AI in Cybersecurity',
  subtitle: 'Offensive AI Threats, Deepfakes & Defensive AI SOC',
  level: 'Advanced',
  durationLabel: '30 min',
  xpReward: 400,
  summary:
    'Seekho ki modern hackers AI se bina grammar mistakes ke spear phishing, CEO deepfake voice scams, aur polymorphic malware kaise banate hain — aur banks AI SOC & UEBA se milliseconds mein kaise bachte hain.',
  topics: [
    'AI Spear Phishing',
    'Deepfake Voice Scams',
    'Polymorphic AI Malware',
    'AI SOC & UEBA',
  ],
  lessons: [
    {
      id: 'm8-l1',
      title: 'AI & Modern Cyber Battlefield',
      durationMin: 6,
      summary: 'Samjho AI ne offense aur defense dono ki speed 100x kaise badha di hai.',
      sections: [
        {
          heading: 'Pehle vs Aaj ka Attack',
          body: 'Pehle phishing emails mein broken English, spelling mistakes, aur generic greetings ("Dear Sir/Madam") hoti thi jinko log aasani se pehchan lete the. Aaj attackers Large Language Models (LLMs) aur OSINT tools ka use karke hyper-personalized messages seconds mein bana lete hain.',
          bullets: [
            'Speed: Pehle 100 custom spear-phishing emails mein 2 din lagte the — ab 30 second!',
            'Scale: Attackers public LinkedIn, GitHub, aur press releases scrape karke real context daalte hain.',
            'Dual-Use Reality: Wahi AI defenders ke liye logs analyze karne aur zero-day patterns pakadne mein kaam aata hai.',
          ],
        },
        {
          heading: 'Golden Rule for AI Era Security',
          body: 'AI content kitna bhi realistic dikhe ya sunai de — kabhi bhi sirf awaaz, email tone, ya urgency ke base par password reset ya bank transfer mat karo.',
          callout: {
            type: 'defense',
            title: 'Zero-Trust Mindset',
            text: 'Trust nahi, verify karo: har sensitive request ko doosre independent channel (Out-of-Band verification) se confirm karo.',
          },
        },
      ],
    },
    {
      id: 'm8-l2',
      title: 'Offensive AI Threats (Phishing, Deepfake & Polymorphic Malware)',
      durationMin: 12,
      summary: 'Real-world AI attacks: CEO voice cloning scams, perfect spear phishing, aur self-mutating malware.',
      sections: [
        {
          heading: '1. AI-Powered Spear Phishing',
          body: 'Hackers AI ki madad se bina kisi grammar mistake ke bilkul asli dikhne wale CEO, HR, ya Bank emails aur SMS likhte hain. Wo victim ke company name, project title, aur writing style ko copy karte hain taaki link click karwaya ja sake.',
          bullets: [
            'Lookalike Domains: `hdfcbank-alerts-verify.in` jaisa domain jo bilkul official lagta hai.',
            'Artificial Urgency: "Account 15 minute mein suspend ho jayega — turant verify karo."',
            'Context Hijacking: LinkedIn par dekha gaya event ya vendor invoice ka exact naam email mein daal dena.',
          ],
        },
        {
          heading: '2. Deepfake Voice & Video Scams (Real CEO Clone Example)',
          body: 'Real Example: Ek company ke finance manager ko phone call aata hai jisme CEO ki exact AI-cloned awaaz sunai deti hai — "Ek confidential acquisition deal chal rahi hai, 10 minute ke andar ₹2.5 Crore is escrow account mein transfer kar do." Victim ko 100% laga ki asli CEO bol raha hai kyunki YouTube/podcast se sirf 30 second ka audio sample lekar voice clone banaya gaya tha!',
          callout: {
            type: 'warning',
            title: 'Deepfake Se Kaise Bachein?',
            text: 'Hamesha Out-of-Band Verification use karo (call kaat kar company directory ke verified number par khud callback karo) aur high-value transfers ke liye Secret Family/Team Code Word + Dual Approval rakho.',
          },
        },
        {
          heading: '3. Polymorphic AI Malware & Automated Recon',
          body: 'Traditional antivirus file ke SHA-256 hash/signature ko match karke malware pakadta hai. Attackers AI script se har victim ke liye malware ka code syntax, variable names, aur encryption wrapper badal dete hain — isse behavior wahi rehta hai par file hash har baar naya ban jaata hai!',
          codeBlock: {
            label: 'Concept: Hash Signature Mutation (Polymorphic Effect)',
            code: `# Same malicious logic, different wrapper -> Different SHA-256 hash!
Build A: a9f31d... (Flagged by legacy AV)
Build B: 74c8e2... (Renamed vars + junk comments -> Evades static hash!)
# Solution: Behavior-based EDR + Sandboxing + AI heuristics!`,
            note: 'Sirf static antivirus ab kaafi nahi hai — modern companies runtime behavior dekhne wale EDR use karti hain.',
          },
        },
      ],
    },
    {
      id: 'm8-l3',
      title: 'Defensive AI (AI-Powered SOC, UEBA & Deepfake Detectors)',
      durationMin: 10,
      summary: 'Companies aur banks AI ka use karke suspicious behavior aur deepfakes ko milliseconds mein kaise pakadti hain.',
      sections: [
        {
          heading: '1. AI-Powered SOC & UEBA (User & Entity Behavior Analytics)',
          body: 'UEBA system har employee aur device ki "normal habit" (baseline) seekh leta hai — login time, city, IP address, aur kitna data download hota hai.',
          callout: {
            type: 'defense',
            title: 'Real Bank Example: Impossible Travel & Anomaly Freeze',
            text: 'Agar ek employee roz subah 10 baje Delhi office se login karta hai, aur achanak raat 2 baje kisi foreign country IP se poora customer database download karne lage — toh AI SOC/UEBA risk score 98/100 kar ke milliseconds mein account session freeze kar deta hai aur SOC analyst ko high-priority alert bhejta hai!',
          },
        },
        {
          heading: '2. AI Email Filters & Deepfake Detectors',
          body: 'Modern banks aur enterprise email gateways sirf sender address nahi dekhte — wo AI models se linguistic anomaly, DMARC/SPF/DKIM mismatch, aur hidden redirect URLs scan karte hain.',
          bullets: [
            'AI Email Defense: Sender domain age, reply-to spoofing, aur unnatural urgency phrases detect karta hai.',
            'Voice Deepfake Detectors: Micro-breathing gaps, spectral artifacts, aur acoustic consistency measure karke cloned voice flag karte hain.',
            'Video Deepfake Checks: Lip-sync timing, eye-blink cadence, aur lighting/pixel boundary inconsistencies pakadte hain.',
          ],
        },
      ],
    },
  ],
  lab: {
    id: 'ai-phishing',
    title: 'Spot the AI Phishing & Deepfake Scam',
    objective:
      '5 realistic emails, bank SMS messages, aur login alerts ko inspect karo aur sahi pehchano kaunsa Legit hai aur kaunsa AI-Generated Scam.',
    difficulty: 'Hands-On',
  },
  quiz: [
    {
      id: 'm8-q1',
      question:
        'Agar kisi finance manager ko CEO ki exact awaaz mein urgent crore-rupee transfer ka phone aaye, toh sabse safe step kya hai?',
      options: [
        'Awaaz pehchan li hai toh turant transfer kar dena',
        'Call disconnect karke official directory number se out-of-band callback + secret code word verify karna',
        'Same caller ID par WhatsApp message bhej kar puchhna',
        'Email signature check karke bina approval paise bhej dena',
      ],
      correctIndex: 1,
      explanation:
        'AI voice cloning aur caller ID spoofing dono possible hain. Out-of-band verification (alag verified channel par callback) + secret code word aur dual approval gold standard defense hai.',
    },
    {
      id: 'm8-q2',
      question:
        'UEBA (User & Entity Behavior Analytics) system ka main kaam kya hota hai?',
      options: [
        'User ke passwords plaintext mein store karna',
        'Normal login/activity baseline seekh kar unusual anomaly (jaise 2 AM foreign DB dump) par alert/freeze karna',
        'Sirf website ka CSS theme change karna',
        'Wi-Fi router ki speed double karna',
      ],
      correctIndex: 1,
      explanation:
        'UEBA normal behavioral patterns (Delhi 10 AM login) vs abnormal events (raat 2 baje foreign country se bulk download) detect karke real-time risk score banata hai.',
    },
    {
      id: 'm8-q3',
      question:
        'Polymorphic AI malware purane signature-based antivirus ko kaise bypass karta hai?',
      options: [
        'Computer ka monitor band karke',
        'Har baar code structure/wrapper badal kar naya file hash (SHA-256) generate karke',
        'Internet cable nikal kar',
        'Sirf Notepad files bana kar',
      ],
      correctIndex: 1,
      explanation:
        'Signature-based AV exact hash match karta hai. Polymorphic malware har build mein hash badal deta hai, isliye modern behavior-based EDR zaroori hai.',
    },
    {
      id: 'm8-q4',
      question:
        'AI-generated spear phishing email ko pehchanne ka sabse reliable tareeka kaunsa hai?',
      options: [
        'Sirf spelling aur grammar mistakes dhoondhna',
        'Sender domain, Reply-To header, hover URL, SPF/DMARC aur artificial urgency verify karna',
        'Agar email polite hai toh trust kar lena',
        'Company logo dekh kar link par click kar dena',
      ],
      correctIndex: 1,
      explanation:
        'AI emails mein grammar perfect hoti hai aur logos copy kiye jaa sakte hain. Asli check sender domain, URL destination, aur out-of-band confirmation hai.',
    },
  ],
};
