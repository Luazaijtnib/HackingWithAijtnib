import { CaseFile } from '../types';

export const CASE_FILES: CaseFile[] = [
  {
    id: 'wannacry-2017',
    title: 'WannaCry Ransomware Outbreak',
    year: '2017',
    category: 'Ransomware & Worm',
    impact: '200,000+ computers · 150 countries · Hospitals halted',
    image: '/src/assets/images/case_wannacry_1798798429158.jpg',
    brief:
      'May 2017 mein ek subah UK ke NHS hospitals, banks, aur universities ke screens achanak laal ho gaye — saari files encrypt ho chuki thi aur ransom Bitcoin mein maanga ja raha tha. Is case ko investigate karo.',
    timeline: [
      { date: 'March 2017', event: 'Microsoft ne MS17-010 security patch release kiya SMBv1 bug ke liye.' },
      { date: 'April 2017', event: 'Shadow Brokers ne EternalBlue exploit public leak kar diya.' },
      { date: 'May 12, 2017', event: 'WannaCry worm bina kisi user click ke networks mein failne laga.' },
      { date: 'May 12 (Hours later)', event: 'Marcus Hutchins ne code mein ek unregistered kill-switch domain discover kiya.' },
    ],
    chapters: [
      {
        id: 'wc-1',
        stageLabel: 'Clue 01',
        title: 'Bina Email Click Kiye Kaise Faila?',
        narrative:
          'Hospital IT team hairan thi: ek bhi staff member ne suspicious email attachment nahi khola tha, phir bhi 20 minute ke andar poore building ke Windows 7 PCs lock ho gaye. Aapko firewall aur packet capture logs mile hain.',
        evidenceTitle: 'Network Capture Excerpt (Internal LAN)',
        evidenceLog: `SRC: 10.22.4.18  -> DST: 10.22.4.19  TCP/445  SMB Trans2 Secondary [MS17-010]
SRC: 10.22.4.18  -> DST: 10.22.4.20  TCP/445  SMB Trans2 Secondary [MS17-010]
SRC: 10.22.4.18  -> DST: 10.22.4.21  TCP/445  SMB Trans2 Secondary [MS17-010]
ALERT: Unpatched SMBv1 service detected across subnet 10.22.4.0/24`,
        question: {
          prompt: 'Evidence dekh kar batao WannaCry ek PC se doosre PC par kaise spread hua?',
          options: [
            'Port 445 (SMBv1) ki EternalBlue vulnerability exploit karke automatically',
            'Har computer par USB pen drive manually laga kar',
            'Chrome browser ke XSS popup ke through',
          ],
          correctIndex: 0,
          feedbackCorrect:
            'Bilkul sahi! WannaCry ne EternalBlue (MS17-010) SMBv1 flaw ka use kiya — isliye woh ransomware se zyada ek self-propagating worm tha.',
          feedbackWrong:
            'Packet log dobara dekho: TCP port 445 aur SMBv1 [MS17-010] har IP par consecutive hits kar raha hai — yeh EternalBlue worm behavior hai.',
        },
      },
      {
        id: 'wc-2',
        stageLabel: 'Clue 02',
        title: 'Ajeeb Sa Domain Lookup',
        narrative:
          'Reverse engineer ne malware sample ko sandbox mein run kiya toh encrypt karne se pehle hi malware ne ek gibberish URL ko HTTP GET request bheji.',
        evidenceTitle: 'Malware Sandbox DNS Query Log',
        evidenceLog: `GET http://iuqerfsodp9ifjaposdfjhgosurijfaewrwergwea.com/ HTTP/1.1
IF response == 200 OK:
    exit(0)  // Do not encrypt files!
ELSE:
    launch_ransomware_payload()`,
        question: {
          prompt: 'Is kill-switch domain ko register karke kya hua?',
          options: [
            'Saare encrypted files free mein decrypt ho gaye',
            'Malware ko 200 OK mila aur naye infections turant ruk gaye',
            'Hackers ke server ka password reset ho gaya',
          ],
          correctIndex: 1,
          feedbackCorrect:
            'Sahi jawab! Domain active hote hi malware ne samjha ki woh analysis sandbox mein hai aur naye systems ko encrypt karna rok diya.',
          feedbackWrong:
            'Code logic dekho: 200 OK milne par woh sirf `exit(0)` karta hai. Already encrypted files ko woh khud decrypt nahi karta — naye infections rukte hain.',
        },
      },
    ],
    blueTeamTakeaways: [
      'Critical OS patches (jaise MS17-010) release hote hi test karke deploy karo.',
      'Legacy SMBv1 disable karo aur internet/untrusted subnets par TCP 445 block rakho.',
      'Offline/immutable 3-2-1 backups ransomware ke khilaf sabse bada shield hai.',
    ],
  },
  {
    id: 'stuxnet-2010',
    title: 'Stuxnet: Air-Gapped Sabotage',
    year: '2010',
    category: 'Cyber-Physical & ICS',
    impact: '~1,000 industrial centrifuges damaged · 4 zero-days used',
    image: '/src/assets/images/case_stuxnet_1798798427824.jpg',
    brief:
      'Ek aisi high-security industrial facility jo internet se bilkul disconnected (air-gapped) thi, wahan ke spinning centrifuges achanak khud hi tootne lage — aur control room ke screens sab kuch "Normal" dikha rahe the.',
    timeline: [
      { date: '2009', event: 'Targeted contractors ke laptops USB drives ke through infect kiye gaye.' },
      { date: 'Early 2010', event: 'Worm ne air-gap cross karke Siemens Step7 SCADA systems dhoondhe.' },
      { date: 'June 2010', event: 'Security researchers ne Belarus mein mysterious zero-day worm pakda.' },
      { date: 'Late 2010', event: 'Analysis mein pata chala yeh Siemens S7-300 PLC frequency converters ko sabotage karta hai.' },
    ],
    chapters: [
      {
        id: 'sx-1',
        stageLabel: 'Clue 01',
        title: 'Air-Gap Kaise Toota?',
        narrative:
          'Facility ke servers par koi Wi-Fi nahi tha, na ethernet uplink internet tak jaata tha. Phir bhi Stuxnet system ke andar pahunch gaya aur sirf ek specific frequency drive brand ko target kar raha tha.',
        evidenceTitle: 'Windows Explorer File Execution Artifact',
        evidenceLog: `Device: Removable USB Drive (E:\\)
File:   ~WTR4141.tmp  [LNK Shortcut Exploit - CVE-2010-2568]
Action: Silently executed DLL when user merely opened folder in Explorer
Signed: Valid stolen Realtek digital certificate`,
        question: {
          prompt: 'Air-gapped network ke andar malware ne entry kaise li?',
          options: [
            'Infected USB drives aur Windows shortcut (.LNK) zero-day exploit se',
            'Public Wi-Fi password crack karke',
            'Fake SMS OTP bhej kar',
          ],
          correctIndex: 0,
          feedbackCorrect:
            'Spot on! Air-gapped networks ko human bridge (USB drive, maintenance laptop) cross karta hai — Stuxnet ne .LNK zero-day use karke automatic spread kiya.',
          feedbackWrong:
            'Artifact dekho: internet/Wi-Fi nahi tha. Infected removable USB drive aur CVE-2010-2568 shortcut flaw se malware andar gaya.',
        },
      },
      {
        id: 'sx-2',
        stageLabel: 'Clue 02',
        title: 'Jhoothi Telemetry Screen',
        narrative:
          'Engineers ko control room monitor par rotor speed perfectly steady 1,064 Hz dikh rahi thi, jabki floor par machines dangerously vibrate hokar toot rahi thi.',
        evidenceTitle: 'PLC Memory Hook Analysis',
        evidenceLog: `Phase 1 (Normal):   Record 21 days of real healthy sensor readings
Phase 2 (Sabotage): Push motor speed 1,064 Hz -> 1,410 Hz (stress zone)
Monitor Output:     Replay recorded healthy readings to operator screen!`,
        question: {
          prompt: 'Operator ko attack ka pata kyun nahi chala?',
          options: [
            'Malware ne purane normal sensor data ka replay chala diya (man-in-the-middle on PLC)',
            'Electricity meter band kar diya gaya tha',
            'Monitor ka contrast zero kar diya gaya tha',
          ],
          correctIndex: 0,
          feedbackCorrect:
            'Bilkul sahi! Stuxnet ne pehle healthy logs record kiye aur sabotage ke waqt wahi fake "sab theek hai" data screens par dikhaya.',
          feedbackWrong:
            'PLC memory hook dekho: malware ne 21 din ka normal telemetry replay kiya taaki operators ko physical damage ke waqt normal speed dikhe.',
        },
      },
    ],
    blueTeamTakeaways: [
      'Air-gap akela kaafi nahi — strict USB policy, physical port locks, aur staging scans zaroori hain.',
      'Critical ICS/SCADA hardware mein independent physical safety sensors lagao.',
      'Digital certificates compromise ho sakte hain; application allow-listing + behavior monitoring use karo.',
    ],
  },
  {
    id: 'solarwinds-2020',
    title: 'SolarWinds SUNBURST Supply Chain',
    year: '2020',
    category: 'Supply Chain Compromise',
    impact: '18,000 organizations received trojanized signed update',
    image: '/src/assets/images/case_solarwinds_1798798431289.jpg',
    brief:
      'Jab attackers kisi bank ya government ka darwaza tod nahi paate, toh woh unke trusted software update ka hi hissa ban jaate hain. SolarWinds attack ne poori duniya ke software security rules badal diye.',
    timeline: [
      { date: 'Sept 2019', event: 'Attackers ne SolarWinds ke build environment mein chupke se access liya.' },
      { date: 'March 2020', event: 'Trojanized Orion DLL ko official digital signature ke saath ship kiya gaya.' },
      { date: 'April–Nov 2020', event: 'SUNBURST backdoor 12–14 din dormant reh kar silent beacon bhejta raha.' },
      { date: 'Dec 2020', event: 'FireEye ne suspicious MFA registration pakda aur global alert jaari kiya.' },
    ],
    chapters: [
      {
        id: 'sw-1',
        stageLabel: 'Clue 01',
        title: 'Antivirus Ne Alert Kyun Nahi Diya?',
        narrative:
          'Security team ne dekha ki ek legitimately signed vendor DLL (`SolarWinds.Orion.Core.BusinessLayer.dll`) customers ke servers par run hui aur kisi bhi antivirus ne use block nahi kiya.',
        evidenceTitle: 'Build Pipeline Diff Finding',
        evidenceLog: `File:    SolarWinds.Orion.Core.BusinessLayer.dll
Signer:  Valid "SolarWinds Worldwide, LLC" Authenticode Signature
Behavior: Sleep(12 to 14 days) -> Check running security tools -> DNS C2 beacon
Domain:  *.appsync-api.us-west-2.avsvmcloud[.]com`,
        question: {
          prompt: 'Attackers ne itne high-security networks ko bina alert trigger kiye kaise infect kiya?',
          options: [
            'Software vendor ke build server mein hi backdoor inject karke officially signed update bhej kar',
            'Har customer ko personally phishing link bhej kar',
            'Wi-Fi router ki firmware flash karke',
          ],
          correctIndex: 0,
          feedbackCorrect:
            'Exact! Supply chain attack mein trusted software vendor ka build system compromise hota hai — isliye update legitimately signed hota hai.',
          feedbackWrong:
            'Evidence log check karo: DLL par valid SolarWinds digital signature tha kyunki compromise seedha build pipeline mein hua tha.',
        },
      },
      {
        id: 'sw-2',
        stageLabel: 'Clue 02',
        title: 'Chup Rehne Ki Strategy',
        narrative:
          'Dynamic malware sandboxes aam taur par sirf 5–10 minute ek file ko observe karte hain. SUNBURST ne is baat ka kya faayda uthaya?',
        evidenceTitle: 'Decompiled Sleep Routine',
        evidenceLog: `if ((DateTime.UtcNow - installTimestamp).TotalDays < 14) {
    return; // Act 100% legitimate during first 2 weeks
}
StartEncodedDnsBeacon(victimDomainName);`,
        question: {
          prompt: 'Malware ne run hone ke baad 14 din tak wait kyun kiya?',
          options: [
            'Automated sandbox checks aur SOC installation alerts se bachne ke liye',
            'Internet speed slow hone ki wajah se',
            'Windows license expire hone ka wait karne ke liye',
          ],
          correctIndex: 0,
          feedbackCorrect:
            'Bilkul sahi! Long dormancy period aur legitimate-looking DNS subdomains ki wajah se malware mahino tak radar ke neeche chhupa raha.',
          feedbackWrong:
            'Code condition dekho: pehle 14 din woh bilkul normal behave karta hai taaki update rollout ke dauran koi SOC analyst ya sandbox suspicious traffic na pakde.',
        },
      },
    ],
    blueTeamTakeaways: [
      'Zero Trust apnao: trusted vendor software ko bhi strict egress firewall rules ke andar chalao.',
      'Reproducible builds, code review controls, aur SBOM (Software Bill of Materials) maintain karo.',
      'Anomalous DNS queries aur unusual MFA/token registrations ko SIEM mein monitor karo.',
    ],
  },
  {
    id: 'yahoo-2013',
    title: 'Yahoo 3 Billion Account Breach',
    year: '2013–2016',
    category: 'Data Breach & Cryptography',
    impact: '3 billion user accounts · Weak MD5 hashes & forged cookies',
    image: '/src/assets/images/case_yahoo_1798798430884.jpg',
    brief:
      'History ka sabse bada consumer data breach — jahan sabse badi galti sirf intrusion nahi thi, balki kamzor cryptography (unsalted MD5) aur 3 saal tak chhupa raha detection gap bhi tha.',
    timeline: [
      { date: 'Aug 2013', event: 'Attackers ne 3 billion Yahoo accounts ka database copy kar liya.' },
      { date: '2014', event: 'Proprietary cookie code chori karke bina password login karne wale forged cookies banaye.' },
      { date: 'Sept–Dec 2016', event: 'Acquisition talks ke dauran breaches publicly disclose hue.' },
      { date: 'Oct 2017', event: 'Final forensic count 3 billion accounts confirm hua ($350M deal drop).' },
    ],
    chapters: [
      {
        id: 'yh-1',
        stageLabel: 'Clue 01',
        title: 'Password Hashes Itni Jaldi Kaise Crack Hue?',
        narrative:
          'Breach dump mein plaintext passwords nahi the — hashes stored the. Phir bhi attackers ne croreon accounts ke passwords hours mein recover kar liye.',
        evidenceTitle: 'Sample Legacy Database Schema',
        evidenceLog: `user_id | email               | password_hash
--------|---------------------|----------------------------------
982104  | user@example.com    | e10adc3949ba59abbe56e057f20f883e
982105  | ops@example.com     | 5f4dcc3b5aa765d61d8327deb882cf99
NOTE: 32-hex character unsalted MD5 digests detected.`,
        question: {
          prompt: 'Isko Cyber Sandbox ke Hash Identifier mein test karo — yeh hash format kaunsa hai aur kyun unsafe tha?',
          options: [
            'Unsalted MD5 — modern GPU billions of guesses/sec se turant crack kar sakte hain',
            'Argon2id — sabse secure algorithm',
            'AES-256 encrypted blob',
          ],
          correctIndex: 0,
          feedbackCorrect:
            'Sahi pehchana! 32-hex char unsalted MD5 password hashing ke liye completely outdated hai — ek hi password wale sab users ka hash exact same hota hai!',
          feedbackWrong:
            'Length count karo: 32 hex characters unsalted MD5 hai. Aaj bhi kabhi MD5 ya SHA-1 mein password store mat karo; bcrypt ya Argon2id use karo.',
        },
      },
      {
        id: 'yh-2',
        stageLabel: 'Clue 02',
        title: 'Bina Password Ke Account Access',
        narrative:
          'User ne password reset bhi kar diya tha, phir bhi attackers uske inbox mein login kar pa rahe the. Forensic team ne server-side session mechanism inspect kiya.',
        evidenceTitle: 'Cookie Forging Finding',
        evidenceLog: `Stolen Artifact: Proprietary cookie signing logic + secret key
Attack:          Generate valid auth cookie locally for ANY user email
Result:          Server accepted forged cookie WITHOUT checking password!`,
        question: {
          prompt: 'Forged cookie attack ko neutralize karne ke liye Blue Team ko sabse pehle kya karna chahiye?',
          options: [
            'Cookie signing secret key rotate karo aur saare active sessions invalidate karo',
            'Sirf website ka background color badlo',
            'Users se sirf username change karwao',
          ],
          correctIndex: 0,
          feedbackCorrect:
            'Perfect response! Agar signing key leak ho jaaye, toh sirf password badalne se kuch nahi hota — key rotation aur global session revocation mandatory hai.',
          feedbackWrong:
            'Problem cookie signing secret key mein hai. Key rotate karne aur purane cookies invalidate karne se hi forged tokens reject honge.',
        },
      },
    ],
    blueTeamTakeaways: [
      'Passwords hamesha unique salt + Argon2id ya bcrypt (high work factor) se hash karo.',
      'Signing keys ko HSM/secret manager mein store karo aur incident par turant rotate karo.',
      'Fast transparent breach disclosure aur anomaly alerting damage ko drastically kam karta hai.',
    ],
  },
];
