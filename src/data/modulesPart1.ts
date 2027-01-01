import { CourseModule } from '../types';

export const MODULES_PART_1: CourseModule[] = [
  {
    id: 1,
    slug: 'foundations',
    title: 'Cybersecurity & Ethical Hacking Foundations',
    subtitle: 'CIA Triad, Hacker Types, Kill Chain aur Legal Rules',
    level: 'Beginner',
    durationLabel: '35 min',
    xpReward: 150,
    summary:
      'Ethical hacking ka base yahi se banta hai: security ke teen pillars (CIA Triad), authorization ka importance, aur real penetration testing ka step-by-step lifecycle.',
    topics: ['CIA Triad', 'White / Black / Grey Hat', 'Cyber Kill Chain', 'Legal Scope & RoE'],
    lessons: [
      {
        id: 'm1-l1',
        title: 'CIA Triad aur Information Security',
        durationMin: 10,
        summary: 'Har security control, attack, aur defense inhi teen principles ke aas-paas ghoomta hai.',
        sections: [
          {
            heading: 'Security Ke Teen Pillars',
            body: 'Chahe kisi startup ka database ho ya national bank ka server, security sirf ek cheez se nahi mapi jaati. Hum hamesha Confidentiality, Integrity, aur Availability dekhte hain.',
            bullets: [
              'Confidentiality: Sirf authorized log hi data dekh sakein (Encryption, MFA, Access Control). Example: WhatsApp chat leak hona confidentiality breach hai.',
              'Integrity: Data bina permission ke modify ya tamper na ho (Hashing, Digital Signatures, Checksums). Example: Bank transfer amount Rs. 1,000 se Rs. 1,00,000 badal dena.',
              'Availability: System aur service hamesha kaam kare jab user ko zaroorat ho (Backups, DDoS Protection, Redundancy). Example: Ransomware ya DDoS attack se website down ho jaana.',
            ],
            callout: {
              type: 'tip',
              title: 'Interview Tip',
              text: 'Agar interviewer pooche "SHA-256 hash kis pillar ko protect karta hai?", toh jawab hai Integrity — Confidentiality nahi (hash decrypt nahi hota, tamper detect karta hai).',
            },
          },
        ],
      },
      {
        id: 'm1-l2',
        title: 'Hacker Types aur Written Permission Rule',
        durationMin: 10,
        summary: 'Skills same hoti hain — difference sirf permission aur intent ka hota hai.',
        sections: [
          {
            heading: 'White Hat vs Black Hat vs Grey Hat',
            body: 'Har penetration tester legal boundary ke andar kaam karta hai. Bina written approval (Rules of Engagement) kisi ki website scan karna bhi illegal ho sakta hai.',
            bullets: [
              'White Hat (Ethical Hacker): Written permission ke saath systems test karta hai aur report dekar fix karwata hai.',
              'Black Hat: Bina permission financial gain, sabotage, ya theft ke liye exploit karta hai.',
              'Grey Hat: Bina permission vulnerability dhoondhta hai aur phir disclose karta hai — legally risky category.',
            ],
            callout: {
              type: 'warning',
              title: 'Golden Rule',
              text: 'Practice hamesha apne local VMs, HackingWithAijtnib ke simulated labs, TryHackMe, Hack The Box, ya authorized Bug Bounty programs ke scope ke andar hi karo.',
            },
          },
        ],
      },
      {
        id: 'm1-l3',
        title: '5 Phases of Penetration Testing',
        durationMin: 15,
        summary: 'Real-world hackers guess nahi karte — structured methodology follow karte hain.',
        sections: [
          {
            heading: 'Recon se Reporting Tak',
            body: 'Ek disciplined pentest 5 predictable stages follow karta hai taaki koi blind spot miss na ho.',
            bullets: [
              '1. Reconnaissance: Passive (OSINT, WHOIS, Google Dorking) aur Active info gathering.',
              '2. Scanning & Enumeration: Nmap ports, service versions, directories aur users identify karna.',
              '3. Gaining Access (Exploitation): Discovered weakness (SQLi, weak creds, unpatched CVE) ko verify karna.',
              '4. Post-Exploitation & PrivEsc: Access ki real impact assess karna (root/admin tak escalation possible hai kya?).',
              '5. Reporting & Remediation: Executive summary, Proof of Concept (PoC), aur exact fix steps likhna.',
            ],
          },
        ],
      },
    ],
    lab: {
      id: 'cia-ethics',
      title: 'CIA Triad & Ethics Triage Lab',
      objective: 'Real-world security incidents ko sahi CIA pillar aur legal classification ke saath match karo.',
      difficulty: 'Guided',
    },
    quiz: [
      {
        id: 'm1-q1',
        question: 'Ek DDoS attack hospital appointment portal ko 6 ghante band kar deta hai. Kaunsa CIA pillar sabse zyada impact hua?',
        options: ['Confidentiality', 'Integrity', 'Availability', 'Non-repudiation'],
        correctIndex: 2,
        explanation: 'Portal down hone se legitimate users ko access nahi mila — yeh seedha Availability attack hai.',
      },
      {
        id: 'm1-q2',
        question: 'Ek student bina permission ek local e-commerce site par SQL injection test karta hai aur phir owner ko email bhejta hai. Woh kis category mein aata hai?',
        options: ['White Hat', 'Grey Hat', 'Blue Team', 'SOC Analyst'],
        correctIndex: 1,
        explanation: 'Intent helpful tha par written authorization nahi thi — isliye yeh Grey Hat activity maani jaati hai.',
      },
      {
        id: 'm1-q3',
        question: 'Software download ke saath SHA-256 checksum verify karne se kaunsa pillar ensure hota hai?',
        options: ['Availability', 'Integrity', 'Confidentiality', 'Physical Security'],
        correctIndex: 1,
        explanation: 'Checksum confirm karta hai ki file download ke dauran modify ya corrupt nahi hui (Integrity).',
      },
      {
        id: 'm1-q4',
        question: 'Ethical hacking engagement shuru karne se pehle sabse mandatory document kya hota hai?',
        options: ['Instagram shoutout', 'Written Authorization & Scope (RoE)', 'Public GitHub repo', 'VPN subscription'],
        correctIndex: 1,
        explanation: 'Written permission aur clearly defined scope (in-scope IPs/domains) bina legal trouble se bachata hai.',
      },
    ],
  },
  {
    id: 2,
    slug: 'linux-networking',
    title: 'Linux, Networking & TCP/IP Essentials',
    subtitle: 'Ports, Protocols, 3-Way Handshake aur Linux Permissions',
    level: 'Beginner',
    durationLabel: '45 min',
    xpReward: 180,
    summary:
      'Agar networking aur Linux clear hain, toh hacking ke aadhe tools khud samajh aa jaate hain. Is module mein common ports, TCP handshake, aur octal file permissions (chmod) master karo.',
    topics: ['Common Ports', 'TCP 3-Way Handshake', 'DNS & HTTP Basics', 'Linux chmod / rwx'],
    lessons: [
      {
        id: 'm2-l1',
        title: 'Ports & Protocols Jo Har Hacker Ko Yaad Hone Chahiye',
        durationMin: 15,
        summary: 'IP address ghar ka pata hai, aur Port number ghar ke andar ka kamra.',
        sections: [
          {
            heading: 'Critical TCP/UDP Ports',
            body: 'Nmap scan dekhte hi aapko turant idea lagna chahiye ki kaunsa port kaunsi service chalata hai aur usme encryption hai ya nahi.',
            bullets: [
              '21/TCP — FTP (Unencrypted file transfer — credentials plaintext!)',
              '22/TCP — SSH (Encrypted remote shell & SFTP)',
              '53/UDP & TCP — DNS (Domain name to IP resolution)',
              '80/TCP — HTTP (Plaintext web traffic — sniffing risk)',
              '443/TCP — HTTPS / TLS (Encrypted web traffic)',
              '445/TCP — SMB (Windows file sharing — EternalBlue target)',
              '3306/TCP — MySQL Database',
            ],
            codeBlock: {
              label: 'TCP 3-Way Handshake Flow',
              code: `Client  ---- [SYN]     ---->  Server   (Seq=0)
Client  <--- [SYN-ACK] ----   Server   (Seq=0, Ack=1)
Client  ---- [ACK]     ---->  Server   (Seq=1, Ack=1)
# Connection Established! Ab HTTP/SSH data exchange start hoga.`,
            },
          },
        ],
      },
      {
        id: 'm2-l2',
        title: 'Linux File Permissions (rwx & Octal Math)',
        durationMin: 15,
        summary: 'Privilege escalation aur SUID attacks samajhne ke liye rwx numbers pakke karo.',
        sections: [
          {
            heading: '4-2-1 Permission System',
            body: 'Linux har file par teen groups ke permissions rakhta hai: Owner (u), Group (g), aur Others (o).',
            bullets: [
              'r (Read) = 4  |  w (Write) = 2  |  x (Execute) = 1',
              'chmod 755 script.sh -> Owner: rwx (7), Group: r-x (5), Others: r-x (5)',
              'chmod 600 id_rsa -> Sirf owner read/write kar sakta hai (SSH private key requirement!)',
              'chmod 777 file -> Sab kuch allowed for everyone (Huge security risk!)',
            ],
            codeBlock: {
              label: 'Essential Linux Recon Commands',
              code: `ls -la /etc/shadow        # Detailed permissions & owner
grep -rn "password" /var/ # Recursive text search
find / -name "*.conf" 2>/dev/null  # Find config files quietly`,
            },
          },
        ],
      },
    ],
    lab: {
      id: 'permissions-ports',
      title: 'Linux chmod & Port Mapper Lab',
      objective: 'Interactive rwx toggles se exact octal chmod codes banao aur secure vs insecure ports classify karo.',
      difficulty: 'Guided',
    },
    quiz: [
      {
        id: 'm2-q1',
        question: '`chmod 640 secrets.env` ka matlab kya hai?',
        options: [
          'Owner rw-, Group r--, Others ---',
          'Sab log read/write/execute kar sakte hain',
          'Owner rwx, Group r-x, Others r-x',
          'Sirf root execute kar sakta hai',
        ],
        correctIndex: 0,
        explanation: '6 = 4+2 (rw-), 4 = 4 (r--), 0 = koi permission nahi (---). Sensitive config files ke liye good practice.',
      },
      {
        id: 'm2-q2',
        question: 'Kaunsa protocol TCP 3-way handshake use karta hai aur port 21 par unencrypted credentials bhejta hai?',
        options: ['SSH', 'FTP', 'HTTPS', 'DNS'],
        correctIndex: 1,
        explanation: 'FTP (port 21) USER aur PASS commands ko plaintext mein bhejta hai — SFTP (port 22) iska secure alternative hai.',
      },
      {
        id: 'm2-q3',
        question: 'TCP connection establish hone ka exact packet order kya hai?',
        options: ['ACK → SYN → FIN', 'SYN → SYN-ACK → ACK', 'FIN → SYN → ACK', 'POST → GET → ACK'],
        correctIndex: 1,
        explanation: 'Client SYN bhejta hai, Server SYN-ACK reply karta hai, aur Client ACK bhej kar handshake complete karta hai.',
      },
      {
        id: 'm2-q4',
        question: 'Linux mein SSH private key (`id_rsa`) par sabse safe permission kya hoti hai?',
        options: ['777', '644', '600', '755'],
        correctIndex: 2,
        explanation: '600 (sirf owner read/write) zaroori hai — SSH client world-readable private keys ko reject kar deta hai.',
      },
    ],
  },
  {
    id: 3,
    slug: 'recon-osint',
    title: 'Reconnaissance, OSINT & Nmap Scanning',
    subtitle: 'Google Dorking, DNS Recon aur Service Enumeration',
    level: 'Intermediate',
    durationLabel: '45 min',
    xpReward: 200,
    summary:
      'Attack surface map karna seekho: bina target ko touch kiye public info nikalna (OSINT) aur Nmap flags se live ports & versions accurately enumerate karna.',
    topics: ['Passive vs Active Recon', 'Google Dorking', 'DNS Enumeration', 'Nmap Flags (-sS, -sV, -p-)'],
    lessons: [
      {
        id: 'm3-l1',
        title: 'Passive Recon & Google Dorking',
        durationMin: 15,
        summary: 'Search engines se exposed PDFs, login panels aur misconfigured directories dhoondhna.',
        sections: [
          {
            heading: 'Powerful Google Dork Operators',
            body: 'Passive recon mein target server ke logs mein aapka IP record nahi hota kyunki aap third-party sources (Google, WHOIS, Shodan, GitHub) query karte ho.',
            codeBlock: {
              label: 'Common Google Dork Examples',
              code: `site:example.com filetype:pdf "confidential"
site:example.com inurl:admin OR inurl:login
site:example.com intitle:"index of /backup"
"example.com" "DB_PASSWORD" filetype:env`,
              note: 'Note: Google Dorking sirf authorized targets par scope audit ke liye karo.',
            },
          },
        ],
      },
      {
        id: 'm3-l2',
        title: 'Nmap Scanning Mastery',
        durationMin: 20,
        summary: 'Har Nmap flag kab use karna hai taaki scan accurate bhi ho aur unnecessary noise bhi na bane.',
        sections: [
          {
            heading: 'Essential Nmap Commands',
            body: 'Default Nmap sirf top 1,000 common ports scan karta hai. Real CTFs aur audits mein hidden services high ports par hoti hain.',
            codeBlock: {
              label: 'Nmap Field Cheat-Sheet',
              code: `nmap -sS 10.10.42.15                # Stealth SYN scan
nmap -sV -sC 10.10.42.15            # Service versions + default scripts
nmap -p- -T4 10.10.42.15            # All 65535 TCP ports
nmap -O 10.10.42.15                 # OS fingerprinting
nmap -sU --top-ports 50 10.10.42.15 # Top 50 UDP ports (DNS/SNMP)`,
            },
          },
        ],
      },
    ],
    lab: {
      id: 'nmap-recon',
      title: 'Simulated Nmap Target Scanner',
      objective: 'Target `10.10.42.15` par sahi Nmap flags toggle/run karke chhupa hua admin port (8443) aur exact service version find karo.',
      difficulty: 'Hands-On',
    },
    quiz: [
      {
        id: 'm3-q1',
        question: 'Kaunsa Nmap flag target ke open ports par chal rahe software ka exact version batata hai?',
        options: ['-sV', '-Pn', '-p-', '-n'],
        correctIndex: 0,
        explanation: '`-sV` service/version detection probe bhejta hai (e.g. OpenSSH 8.9p1, Apache 2.4.52).',
      },
      {
        id: 'm3-q2',
        question: 'Inme se kaunsa Passive Reconnaissance ka example hai?',
        options: [
          'Nmap aggressive scan (-A)',
          'Gobuster directory brute-force',
          'WHOIS aur public Google Dorking',
          'Hydra SSH login test',
        ],
        correctIndex: 2,
        explanation: 'Passive recon mein target server se direct connection nahi banta; public third-party databases use hote hain.',
      },
      {
        id: 'm3-q3',
        question: 'Saare 65,535 TCP ports scan karne ke liye kaunsa Nmap flag use hota hai?',
        options: ['-p-all', '-p-', '-T5', '-sC'],
        correctIndex: 1,
        explanation: '`-p-` shorthand hai `-p 1-65535` ka.',
      },
      {
        id: 'm3-q4',
        question: 'Kaunsa Google Dork sirf `kavach.local` par exposed PDF files dhoondhega?',
        options: [
          'site:kavach.local filetype:pdf',
          'url:pdf target:kavach.local',
          'pdf://kavach.local',
          'grep pdf kavach.local',
        ],
        correctIndex: 0,
        explanation: '`site:` domain filter karta hai aur `filetype:` file extension restrict karta hai.',
      },
    ],
  },
  {
    id: 4,
    slug: 'web-architecture-vulns',
    title: 'Web Architecture, HTTP & JWT Analysis',
    subtitle: 'OWASP Top 10, Cookies, Burp Suite Workflow aur JWT Tampering',
    level: 'Intermediate',
    durationLabel: '45 min',
    xpReward: 220,
    summary:
      'Modern web apps APIs, cookies, aur JSON Web Tokens (JWT) par chalti hain. HTTP requests ko intercept karke inspect karna aur weak auth flaws spot karna seekho.',
    topics: ['HTTP Methods & Status', 'Cookies & Security Flags', 'JWT Structure', 'OWASP Top 10'],
    lessons: [
      {
        id: 'm4-l1',
        title: 'HTTP Headers & Cookie Flags',
        durationMin: 15,
        summary: 'Ek missing cookie flag poora user session hijacking ke liye khol deta hai.',
        sections: [
          {
            heading: 'Cookie Hardening Flags',
            body: 'Jab server `Set-Cookie` header bhejta hai, toh in teen security flags ka hona zaroori hai:',
            bullets: [
              'HttpOnly: JavaScript (`document.cookie`) cookie read nahi kar sakta — XSS se session theft rokta hai.',
              'Secure: Cookie sirf HTTPS connection par hi browser bhejega — HTTP sniffing se bachata hai.',
              'SameSite=Lax/Strict: Cross-site request forgery (CSRF) attacks block karta hai.',
            ],
          },
        ],
      },
      {
        id: 'm4-l2',
        title: 'JSON Web Tokens (JWT) Anatomy',
        durationMin: 15,
        summary: 'JWT encrypted nahi hota — woh sirf Base64Url encoded hota hai!',
        sections: [
          {
            heading: 'Header . Payload . Signature',
            body: 'Kisi bhi JWT ko dots (`.`) ke basis par 3 parts mein toda jaata hai. Koi bhi user payload decode karke read kar sakta hai — isliye JWT mein kabhi passwords ya secrets mat rakho.',
            codeBlock: {
              label: 'JWT Structure Example',
              code: `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9   # Header (alg, typ)
.eyJ1c2VyIjoicm9oaXQiLCJyb2xlIjoidXNlciJ9  # Payload (Base64Url JSON!)
.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c # Signature (verifies integrity)`,
            },
            callout: {
              type: 'defense',
              title: 'Defense Rule',
              text: 'Server ko hamesha signature verify karna chahiye aur `alg: "none"` ko explicitly reject karna chahiye.',
            },
          },
        ],
      },
    ],
    lab: {
      id: 'http-jwt',
      title: 'HTTP & JWT Token Inspector',
      objective: 'Real JWT decode karo, role claim inspect karo, aur pata lagao ki weak server validation par `alg: none` tampering kaise kaam karti hai.',
      difficulty: 'Hands-On',
    },
    quiz: [
      {
        id: 'm4-q1',
        question: 'Kaunsa cookie flag JavaScript ko `document.cookie` ke through session token padhne se rokta hai?',
        options: ['Secure', 'HttpOnly', 'Path=/', 'Expires'],
        correctIndex: 1,
        explanation: 'HttpOnly flag XSS attack hone par bhi session cookie ko JavaScript se hidden rakhta hai.',
      },
      {
        id: 'm4-q2',
        question: 'Kya standard signed JWT (JWS) ka payload encrypted hota hai?',
        options: [
          'Haan, AES-256 se encrypted hota hai',
          'Nahi, sirf Base64Url encoded hota hai — koi bhi read kar sakta hai',
          'Sirf Safari browser decode kar sakta hai',
          'Sirf SHA-512 hash hota hai',
        ],
        correctIndex: 1,
        explanation: 'Standard JWS signed hota hai (tamper-evident), encrypted nahi — Base64Url decode karke payload easily readable hota hai.',
      },
      {
        id: 'm4-q3',
        question: 'OWASP Top 10 mein sabse critical category Broken Access Control ka example kya hai?',
        options: [
          'Slow image loading',
          'URL mein `/api/orders/101` ko `/api/orders/102` karke kisi aur ka invoice dekh lena (IDOR)',
          'Dark mode toggle missing hona',
          '404 page par typo hona',
        ],
        correctIndex: 1,
        explanation: 'Authorization check miss hone ki wajah se doosre users ka data access karna IDOR / Broken Access Control hai.',
      },
      {
        id: 'm4-q4',
        question: 'HTTP status code `403 Forbidden` aur `401 Unauthorized` mein kya difference hai?',
        options: [
          '401 = login required, 403 = logged in ho par access permission nahi hai',
          'Dono same hain',
          '403 server crash hai',
          '401 DNS error hai',
        ],
        correctIndex: 0,
        explanation: '401 authentication issue hai; 403 authorization issue hai.',
      },
    ],
  },
];
