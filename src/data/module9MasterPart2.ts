import { CourseModule } from '../types';
import { MODULE_9_LESSONS_PART_1 } from './module9Master';

export const MODULE_9_MASTER: CourseModule = {
  id: 9,
  slug: 'specialized-master-module',
  title: 'Master Module: Mobile, Cloud, Wi-Fi, AD & DFIR',
  subtitle: 'Attack First, Defense Second — Complete Enterprise Security',
  level: 'Mastery',
  durationLabel: '75 min',
  xpReward: 750,
  summary:
    'Final Comprehensive Master Module: Android APK (JADX/SSL Pinning), AWS/Azure Cloud, Wi-Fi WPA3/Evil Twin, Windows Active Directory (Kerberoasting/BloodHound/LAPS), aur Digital Forensics & Incident Response (DFIR).',
  topics: [
    'Android APK & SSL Pinning',
    'AWS S3 & Azure Entra ID',
    'Wi-Fi WPA3 & Evil Twin',
    'Active Directory & Kerberoasting',
    'DFIR & Timeline Analysis',
  ],
  lessons: [
    ...MODULE_9_LESSONS_PART_1,
    {
      id: 'm9-l4',
      title: 'Windows Active Directory: Red Team & Blue Team',
      durationMin: 15,
      summary:
        'Level 2 -> Level 3: Domains/GPO, NTLM Pass-the-Hash, Kerberoasting, BloodHound attack paths, LAPS, aur Tiered Administration.',
      sections: [
        {
          heading: '1. Concept & Level 1 Foundation (Active Directory Architecture)',
          body: 'Duniya ki 90% badi companies, banks, aur hospitals Windows Active Directory (AD) se users, laptops, aur servers manage karti hain. Ek **Forest** mein **Domains** hote hain, jinhe **Domain Controller (DC)** control karta hai aur **Group Policy (GPO)** sabhi machines par rules push karta hai. Agar attacker ek normal employee laptop se Domain Admin tak pahunch jaaye, toh poora company network uske control mein aa jaata hai.',
          bullets: [
            'NTLM Auth: Challenge-response protocol; agar NTLM hash leak ho jaaye toh attacker bina plaintext password ke **Pass-the-Hash** se login kar sakta hai.',
            'Kerberos Auth: Ticket-based modern auth (TGT & TGS tickets) — lekin weak service account passwords par **Kerberoasting** possible hai!',
            'Common Mistake: Ek hi admin account se roz laptop login, email check, aur Domain Controller manage karna.',
          ],
        },
        {
          heading: '2. Attacker\'s Perspective & Controlled Demo (Kerberoasting & BloodHound)',
          body: 'Simulated corporate AD lab mein red teamer teen cheezein map karta hai: (1) **BloodHound** graph se shortest attack path (User -> Shared Group -> Server Admin -> Domain Admin), (2) **Kerberoasting** (service account ke SPN ka TGS ticket maang kar offline weak password check karna), aur (3) Shared local admin password reuse across workstations.',
          codeBlock: {
            label: 'Conceptual Lab Flow — AD Attack Path Audit',
            code: `# 1. Identify Service Accounts with SPNs (Authorized AD Audit)
Get-ADUser -Filter {ServicePrincipalName -ne "$null"} -Properties ServicePrincipalName

# 2. Simulated Risk Finding:
#    svc_sql_backup -> SPN: MSSQLSvc/db01.corp.local:1433
#    Weak Password Risk: "SqlBackup2022!" (Crackable offline via TGS hash!)
# 3. Fix: Migrate to gMSA (Group Managed Service Account) + 25+ char auto-rotated key!`,
            note: 'BloodHound hamesha defenders ke liye bhi goldmine hai — attacker se pehle apna attack path kaat do!',
          },
        },
        {
          heading: '3. Attack Analysis & Detection (Windows Event Logs & Defender)',
          body: 'AD attacks noisy hote hain agar Blue Team sahi Windows Security Event IDs monitor kare:',
          bullets: [
            'Event ID 4769 (Kerberos TGS Request): Achanak RC4 (`0x17`) encryption downgrade ke saath bulk TGS requests -> Kerberoasting indicator!',
            'Event ID 4624 (Logon Type 3 / 9) & 4672: Unusual NTLM logon spikes ya unexpected privileged token assignment -> Pass-the-Hash suspicion.',
            'Microsoft Defender for Identity / SIEM: DCSync, Golden Ticket, aur BloodHound LDAP enumeration bursts ko real-time alert banata hai.',
          ],
        },
        {
          heading: '4. Defense & Verification (Enterprise AD Hardening)',
          body: 'Active Directory ko rock-solid banane ke liye Microsoft ka Tiered Administration architecture follow karo:',
          bullets: [
            'Tiered Admin Model: Tier 0 (Domain Controllers/PKI), Tier 1 (App/DB Servers), Tier 2 (Employee Laptops) — higher tier account kabhi lower tier machine par login na ho!',
            'Windows LAPS: Har workstation ka Local Administrator password unique aur automatically rotated hota hai — lateral movement band!',
            'gMSA & Protected Users Group: Service accounts ke liye gMSA + AES Kerberos; Domain Admins ko `Protected Users` group mein daalo (NTLM aur caching disabled).',
          ],
          callout: {
            type: 'defense',
            title: 'Verification + Real-World Scenario',
            text: 'Verification: Re-run BloodHound audit — normal users se Domain Admin tak koi direct path nahi bacha, LAPS active hai, aur RC4 Kerberos alerts enabled hain. Real-World Scenario: Ek corporate ransomware gang ne single shared local admin password aur weak SQL SPN account se 6 hours ke andar 4,000 endpoints encrypt kar diye — LAPS + Tiering se attack pehle hi laptop par ruk jaata.',
          },
        },
      ],
    },
    {
      id: 'm9-l5',
      title: 'Digital Forensics & Incident Response (DFIR)',
      durationMin: 15,
      summary:
        'Level 2 -> Level 3: Chain of Custody, MD5/SHA-256 evidence integrity, memory/log analysis (Autopsy/Volatility/Wireshark) & 6-step IR lifecycle.',
      sections: [
        {
          heading: '1. Concept & Evidence Preservation (Chain of Custody)',
          body: 'Jab koi company hack hoti hai, toh pehla rule hota hai: **Panic mat karo, saboot (evidence) mat mitao!** Digital Forensics aur Incident Response (DFIR) ka goal hai samajhna: Attacker kab aaya, kaise ghusa, kya churaya, aur evidence court-admissible tareeke se kaise preserve karein.',
          bullets: [
            'Chain of Custody: Har log file, disk image, aur memory dump ka exact record — kisne collect kiya, kab, kahan store hua, aur SHA-256 hash kya tha.',
            'Why Hashing Matters (MD5 / SHA-1 / SHA-256): Collection ke time ka SHA-256 aur analysis ke baad ka SHA-256 match hona chahiye — isse prove hota hai ki evidence tamper nahi hua! (MD5/SHA-1 legacy hain; SHA-256 gold standard hai.)',
            'Core DFIR Tools: **Autopsy** (disk forensics), **Volatility** (RAM/memory forensics), **Wireshark** (PCAP network forensics), aur **Windows Event Viewer / SIEM**.',
          ],
        },
        {
          heading: '2. Attacker\'s Perspective & Suspicious Artifact Analysis',
          body: 'Compromised machine par attackers aksar memory-only scripts, LOLBins (Living off the Land Binaries jaise `powershell.exe -enc`), scheduled tasks, aur outbound C2 beacons chhodte hain. Volatility RAM image mein hidden processes aur injected DLLs dikhata hai jo disk par exist hi nahi karte!',
          codeBlock: {
            label: 'DFIR Evidence Integrity & Memory Artifact Commands',
            code: `# 1. Preserve hash of forensic evidence immediately
sha256sum infected-host-logs.evtx > evidence.sha256
sha256sum -c evidence.sha256   # Output: OK (Not tampered!)

# 2. Volatility 3: Inspect running processes in RAM dump
vol -f host_ram.raw windows.pslist
vol -f host_ram.raw windows.netscan   # Spot outbound C2 IPs!

# 3. Sample IOCs to record:
#    SHA-256 hash of dropper, attacker C2 IP, rogue scheduled task, compromised user.`,
            note: 'Hamesha original disk ki read-only copy (image) par analysis karo — live machine par destructive changes mat karo!',
          },
        },
        {
          heading: '3. Complete 6-Step Incident Response (IR) Lifecycle',
          body: 'Duniya ke saare professional SOC aur CERT-In teams **NIST 6-Phase Incident Response Lifecycle** follow karti hain:',
          bullets: [
            '1. Preparation: Logs, SIEM alerts, backups, IR playbook aur emergency contacts pehle se ready rakho.',
            '2. Identification: Anomaly/IOC verify karo — kya yeh false positive hai ya real breach?',
            '3. Containment: Affected laptop/account isolate karo (network disconnect, token revoke) taaki damage faile na.',
            '4. Eradication: Root cause hatao — malware, persistence cron/task, aur vulnerability patch karo.',
            '5. Recovery: Clean immutable backups se restore karo aur extra monitoring ke saath live lao.',
            '6. Lessons Learned: Post-incident report likho — kya miss hua, aur detection rules kaise upgrade karein.',
          ],
          callout: {
            type: 'warning',
            title: 'Legal Compliance Note (India CERT-In)',
            text: 'India mein cyber incidents (data breach, ransomware, unauthorized access) detect hone ke **6 hours ke andar CERT-In ko report** karna mandatory hai — aur logs kam se kam 180 din secure store rehne chahiye.',
          },
        },
      ],
    },
    {
      id: 'm9-l6',
      title: 'Master Synthesis: 3 Learning Levels & Final Readiness',
      durationMin: 8,
      summary:
        'Attack First, Defense Second mastery summary: Level 1 Beginner se Level 3 Advanced Enterprise Architect tak ka complete blueprint.',
      sections: [
        {
          heading: 'Complete Attack-First, Defense-Second Sequence',
          body: 'Har real-world vulnerability ko memorize karne ke bajaye is 8-step scientific mindset se solve karo:',
          bullets: [
            '1. Concept -> Vulnerability kyun exist karti hai?',
            '2. Attacker\'s Perspective -> Ethical hacker isse kaise dhoondhta hai?',
            '3. Controlled Attack Demo -> Safe lab mein exploit verify karo.',
            '4. Attack Analysis -> Kya weakness exploit hui aur kya evidence bana?',
            '5. Detection -> SIEM, CloudTrail, Event IDs, WIDS ya UEBA par alert kaise aaya?',
            '6. Defense -> Exact patch, policy, ya architecture control apply karo.',
            '7. Verification -> Retest / Rescan karke confirm karo ki fix kaam karta hai.',
            '8. Real-World Scenario -> Organization par actual financial/legal impact samjho.',
          ],
        },
        {
          heading: '3 Learning Levels Progression',
          body: 'Apni skill maturity ko in 3 clear levels mein measure karo:',
          bullets: [
            'Level 1 (Beginner): Terminology, CIA triad, APK/Cloud/Wi-Fi/AD/DFIR fundamentals samajhna.',
            'Level 2 (Intermediate): Authorized lab mein controlled testing, log reading, policy fixing, aur pentest reports likhna.',
            'Level 3 (Advanced): Full enterprise architecture hardening (Tiered AD, IAM Least Privilege, SSL Pinning, WIDS, DFIR investigation & IR leadership).',
          ],
          callout: {
            type: 'defense',
            title: 'Next Step: Master Lab Suite & Final Assessment',
            text: 'Ab "Interactive Lab" step par jaao jahan Android Config Inspector, AWS S3 Policy Inspector, Wi-Fi/AD Quick Audit, aur DFIR Compromised-Machine Investigation lab tumhara intezaar kar rahe hain — phir Final Master Assessment solve karo!',
          },
        },
      ],
    },
  ],
  lab: {
    id: 'master-leak-inspector',
    title: 'Cloud, APK, Wi-Fi, AD & DFIR Master Lab Suite',
    objective:
      'Interactive editors aur scanners use karke Android APK secrets, AWS S3 public policies, Wi-Fi/AD weaknesses, aur DFIR compromised-machine logs ko scan, fix aur verify karo.',
    difficulty: 'Final Boss',
  },
  quiz: [
    {
      id: 'm9-q1',
      question:
        '[Android Security] JADX se apne app ka release APK decompile karne par ek hardcoded `sk_live_...` payment secret aur `cleartextTrafficPermitted="true"` mila. Sabse sahi remediation + verification sequence kya hai?',
      options: [
        'Key ko Base64 encode karke strings.xml mein daal dena',
        'Secret ko immediately rotate karke backend proxy par move karna, R8 obfuscation + HTTPS-only config lagana, aur APK dobara decompile karke verify karna',
        'Sirf Play Store description mein warning likh dena',
        'App ka icon change karke rebuild kar dena',
      ],
      correctIndex: 1,
      explanation:
        'Client APK mein Base64 ya hidden variable easily decode ho jaata hai. Exposed key rotate karke server-side rakhna + HTTPS-only + R8 + re-decompile verification sahi defense hai.',
    },
    {
      id: 'm9-q2',
      question:
        '[Cloud AWS] Company ke customer KYC S3 bucket policy mein `"Principal": "*"` aur `"Action": "s3:*"` set tha, aur CloudTrail mein unknown IP se 40,000 `GetObject` calls dikhi. Sabse pehle kya action loge?',
      options: [
        'Sirf bucket ka naam change karke public chhod dena',
        'Account-level Block Public Access ON karo, policy mein explicit Least Privilege + HTTPS-only Deny lagao, unauth access `403` verify karo aur GuardDuty/IR review shuru karo',
        'CloudTrail logging band kar dena taaki logs na bharein',
        'Bucket ko world-readable rakh kar sirf delete block karna',
      ],
      correctIndex: 1,
      explanation:
        'Public S3 exposure immediately contain karne ke liye Block Public Access ON + strict IAM policy + `403 AccessDenied` verification + CloudTrail/GuardDuty forensic check zaroori hai.',
    },
    {
      id: 'm9-q3',
      question:
        '[Cloud Azure] Ek company ka admin "MAC/IP unknown hone par bhi" legacy auth se bina MFA ke Azure Entra ID mein login kar paa raha hai. Best defense kya hai?',
      options: [
        'Sirf password mein ek `!` jodne ko bolna',
        'Conditional Access se legacy auth block karo, phishing-resistant MFA enforce karo, aur Privileged Identity Management (PIM) enable karo',
        'Saare employees ko Global Admin role de dena',
        'Sign-in logs 1 din mein auto-delete kar dena',
      ],
      correctIndex: 1,
      explanation:
        'Entra ID mein Conditional Access + MFA + PIM just-in-time access unauthorized token/password misuse ko rokta hai.',
    },
    {
      id: 'm9-q4',
      question:
        '[Wi-Fi Security] Office ke conference room mein same naam (`Corp-HQ-WiFi`) ka ek unknown BSSID (MAC) capture hua jo fake browser login page dikha raha hai. Yeh kaunsa attack hai aur defense kya hai?',
      options: [
        'Normal DNS cache — ignore kar do',
        'Evil Twin / Rogue AP attack — WIDS alert trigger karke locate/isolate karo aur WPA2/WPA3 Enterprise (802.1X) + isolated Guest VLAN enforce karo',
        'Sirf MAC Filtering ON kar dena kaafi hai',
        'WPS PIN enable karke security badhana',
      ],
      correctIndex: 1,
      explanation:
        'Same SSID ke saath fake captive portal classic Evil Twin indicator hai. MAC filtering easily spoof hoti hai — 802.1X Enterprise auth + WIDS real defense hai.',
    },
    {
      id: 'm9-q5',
      question:
        '[Wi-Fi Handshake] WPA3-Personal (SAE) WPA2-Personal (PSK) se offline wordlist cracking (`aircrack-ng`) ke against zyada secure kyun hai?',
      options: [
        'WPA3 sirf 2.4 GHz band par chalta hai',
        'WPA3-SAE har handshake mein forward secrecy aur offline dictionary guessing protection deta hai',
        'WPA3 mein Wi-Fi password ki zaroorat nahi hoti',
        'WPA3 router ko internet se disconnect kar deta hai',
      ],
      correctIndex: 1,
      explanation:
        'WPA2 ke 4-way handshake se captured hash offline brute-force ho sakta hai, par WPA3-SAE Dragonfly exchange offline cracking ko block karta hai.',
    },
    {
      id: 'm9-q6',
      question:
        '[Active Directory] Windows Security Logs mein achanak ek normal user account se 50+ `Event ID 4769` (Kerberos TGS requests) RC4 encryption (`0x17`) ke saath dikhe. Yeh kis attack ka strong indicator hai?',
      options: [
        'Normal Windows Update',
        'Kerberoasting (Service Account SPN ticket extraction for offline cracking)',
        'Blue Screen of Death (BSOD)',
        'Printer driver install',
      ],
      correctIndex: 1,
      explanation:
        'Bulk TGS requests with RC4 downgrade (`0x17`) classic Kerberoasting signature hai. Fix: gMSA (auto-rotated 25+ char keys) + AES-only Kerberos + alert tuning.',
    },
    {
      id: 'm9-q7',
      question:
        '[Active Directory] Ek attacker ne normal laptop ka local admin hash nikala aur same password hone ki wajah se 200 doosre laptops par lateral movement (Pass-the-Hash) kar liya. Kaunsa Microsoft control isse turant todta hai?',
      options: [
        'Desktop wallpaper lock karna',
        'Windows LAPS (har workstation ka unique, auto-rotated Local Admin password) + Tiered Admin Model',
        'Firewall band karna',
        'Sab laptops ko ek hi group mein daalna',
      ],
      correctIndex: 1,
      explanation:
        'LAPS har machine ka unique local admin password banata hai, isliye ek laptop ka hash doosre par kaam hi nahi karta!',
    },
    {
      id: 'm9-q8',
      question:
        '[Digital Forensics] Compromised server se evidence disk image aur logs collect karne ke turant baad SHA-256 hash kyun calculate karke Chain of Custody mein likha jaata hai?',
      options: [
        'File ka size 50% kam karne ke liye',
        'Prove karne ke liye ki evidence collection se court/report tak ek bhi bit tamper nahi hua',
        'Server ki RAM speed badhane ke liye',
        'Password automatically decrypt karne ke liye',
      ],
      correctIndex: 1,
      explanation:
        'Agar SHA-256 hash baad mein exact match kare, toh Chain of Custody cryptographically intact hai.',
    },
    {
      id: 'm9-q9',
      question:
        '[DFIR Tools] Attacker ne malware sirf RAM (memory) mein run kiya tha aur disk par koi `.exe` file nahi chhodi. Hidden processes aur outbound C2 IPs inspect karne ke liye kaunsa tool best rahega?',
      options: [
        'Notepad',
        'Volatility (Memory Forensics framework on RAM dump)',
        'Microsoft Paint',
        'ZIP archiver',
      ],
      correctIndex: 1,
      explanation:
        'Volatility RAM dumps ke andar hidden processes (`pslist`), injected code, aur network sockets (`netscan`) nikalta hai.',
    },
    {
      id: 'm9-q10',
      question:
        '[Incident Response] Confirmed ransomware infection fail raha hai — 30 laptops already impacted hain. Containment step ke baad sahi agla sequence kya hai?',
      options: [
        'Directly backups delete karke naya OS dalna',
        'Eradication (root cause/persistence hatao & patch karo) -> Recovery (clean offline backups se restore) -> Lessons Learned (report & CERT-In update)',
        'Bina analysis ke sab machines restart karna',
        'Sirf antivirus icon hide karna',
      ],
      correctIndex: 1,
      explanation:
        'NIST IR lifecycle strictly order follow karta hai: Preparation -> Identification -> Containment -> Eradication -> Recovery -> Lessons Learned.',
    },
  ],
};
