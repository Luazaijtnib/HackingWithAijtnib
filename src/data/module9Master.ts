import { Lesson } from '../types';

export const MODULE_9_LESSONS_PART_1: Lesson[] = [
  {
    id: 'm9-l1',
    title: 'Android App Security: APK, JADX & SSL Pinning',
    durationMin: 14,
    summary:
      'Level 1 -> Level 3: APK architecture, JADX/APKTool decompilation, hardcoded secrets, SSL Pinning, aur Android Keystore defense.',
    sections: [
      {
        heading: '1. Concept & Level 1 Foundation (APK Kya Hota Hai?)',
        body: 'Android apps `.apk` file mein package hoti hain — asal mein yeh ek ZIP archive hota hai jisme `AndroidManifest.xml`, `classes.dex` (compiled Java/Kotlin code), `res/` resources, aur `assets/` rakhe hote hain. Agar developer ne secrets ya debug settings APK ke andar chhod di, toh koi bhi app download karke andar ka logic padh sakta hai.',
        bullets: [
          'Level 1 (Beginner): `Activity`, `Service`, `BroadcastReceiver`, aur `ContentProvider` — yeh 4 main Android components hote hain.',
          'Exported Component Risk: Agar `android:exported="true"` bina permission ke set ho, toh doosra malicious app us component ko directly trigger kar sakta hai.',
          'Common Mistake: "APK compiled hai, isliye koi code nahi padh sakta" — bilkul galat myth!',
        ],
      },
      {
        heading: '2. Attacker\'s Perspective & Controlled Lab Demo (JADX / APKTool)',
        body: 'Authorized testing lab mein ethical hacker deliberately vulnerable sample APK ko reverse-engineer karne ke liye `APKTool` (resources + Smali code nikalne ke liye) aur `JADX` (Java/Kotlin readable code dekhne ke liye) use karta hai.',
        codeBlock: {
          label: 'Controlled Lab Commands — Vulnerable Sample APK Analysis',
          code: `# 1. Decode AndroidManifest.xml & res/ using APKTool
apktool d vulnerable-shop-lab.apk -o ./decoded_lab

# 2. Decompile DEX bytecode into readable Java source using JADX
jadx -d ./jadx_out vulnerable-shop-lab.apk

# 3. Search for hardcoded secrets inside authorized sample output
grep -rnE "AIza|sk_live|password|http://|debuggable" ./jadx_out ./decoded_lab`,
          note: 'Sirf apne khud ke app ya authorized training APKs par hi reverse engineering karein.',
        },
      },
      {
        heading: '3. Attack Analysis: Exposed Secrets, Storage & SSL Pinning',
        body: 'Scan karte hi teen major flaws aksar milte hain: (1) Hardcoded API keys aur JWT tokens `BuildConfig`/`strings.xml` mein, (2) Insecure `SharedPreferences` (`MODE_WORLD_READABLE` ya unencrypted SQLite), aur (3) Weak SSL/TLS validation — jahan app custom `TrustManager` se sabhi certificates blind accept kar leti hai, jisse lab proxy (Burp Suite) se HTTPS traffic intercept ho jaata hai.',
        bullets: [
          'What Evidence Is Generated: Backend API gateway logs mein unusual automated requests, stolen API key se quota spike, aur unexpected User-Agent / device fingerprint.',
          'Detection: API rate anomalies, expired/leaked secret scanners (Gitleaks/TruffleHog in CI/CD), aur runtime Integrity checks (Play Integrity API).',
        ],
      },
      {
        heading: '4. Defense & Verification (Android Hardening)',
        body: 'Mobile apps ko zero-trust client maano — client-side device kabhi 100% private nahi hota. Real defense backend + Android OS security layers se banti hai.',
        bullets: [
          'Backend Secret Management: Payment/admin API keys kabhi APK mein mat daalo — server proxy ke through authenticate karo.',
          'ProGuard / R8 Obfuscation: Release builds mein `minifyEnabled true` aur `shrinkResources true` lagao taaki class/method names obfuscate hon.',
          'Android Keystore & EncryptedSharedPreferences: Sensitive tokens hardware-backed Keystore keys se encrypt karke store karo.',
          'Proper SSL/TLS & Certificate Pinning: `network_security_config.xml` mein `cleartextTrafficPermitted="false"` aur backup pin-set hashes lagao (rotation plan ke saath).',
        ],
        callout: {
          type: 'defense',
          title: 'Verification + Real-World Scenario',
          text: 'Verification: Fix ke baad APK ko dobara JADX/APKTool se decode karo — koi plaintext secret, `http://` URL ya `debuggable=true` nahi milna chahiye. Real-World Scenario: Ek fintech startup ne APK mein payment gateway secret key chhod di thi — attackers ne usse thousands of fake refund API calls kar ke direct financial loss karwa diya.',
        },
      },
    ],
  },
  {
    id: 'm9-l2',
    title: 'Cloud Security: AWS S3, IAM & Azure Entra ID',
    durationMin: 14,
    summary:
      'Level 1 -> Level 3: Public S3 buckets, IAM Least Privilege escalation, Azure Blob/Entra ID security, CloudTrail & GuardDuty.',
    sections: [
      {
        heading: '1. Concept & Level 1 Foundation (Cloud Shared Responsibility)',
        body: 'AWS aur Azure physical data center aur hypervisor protect karte hain — lekin tumhara S3 bucket policy, IAM roles, firewall security groups, aur MFA setup 100% TUMHARI zimmedari hai. Zyadatar cloud breaches "zero-day hack" se nahi, balki simple misconfiguration (public bucket ya excessive IAM permission) se hote hain.',
        bullets: [
          'AWS S3 Risk: Public `Principal: "*"` + `s3:GetObject` ya `s3:ListBucket` se customer KYC files, DB backups aur invoice PDFs duniya bhar ke liye open ho jaate hain.',
          'Azure Risk: Azure Storage Blob container `Anonymous Public Read` par set hona ya Entra ID mein legacy auth bina MFA ke open rehna.',
          'Common Mistake: "Bucket ka naam secret hai, koi guess nahi karega" — security by obscurity hamesha fail hoti hai!',
        ],
      },
      {
        heading: '2. Attacker\'s Perspective & Controlled Demo (IAM & Bucket Audit)',
        body: 'Authorized lab mein cloud researcher passive DNS/OSINT aur simulated policy analyzer se check karta hai ki bucket publicly readable hai ya IAM user ke paas excessive `*` permissions hain (jaise `iam:AttachUserPolicy` ya `sts:AssumeRole` misconfig jo admin escalation de sakta hai).',
        codeBlock: {
          label: 'Simulated Vulnerable S3 Policy vs Attacker Test',
          code: `{
  "Version": "2012-10-17",
  "Statement": [{
    "Effect": "Allow",
    "Principal": "*",          // CRITICAL: Poora internet allowed!
    "Action": ["s3:*"],        // CRITICAL: Read, Write, Delete sab open!
    "Resource": "arn:aws:s3:::acme-bank-kyc-backups/*"
  }]
}
# Lab Verification Command (Simulated):
# aws s3 ls s3://acme-bank-kyc-backups --no-sign-request  -> ACCESSIBLE!`,
          note: 'Neeche interactive Lab tab mein tum is policy ko live edit, scan, fix aur rescan kar sakte ho.',
        },
      },
      {
        heading: '3. Attack Analysis & Detection (CloudTrail & GuardDuty)',
        body: 'Jab attacker public bucket enumerate karta hai ya leaked AWS Access Key (`AKIA...`) se commands chalata hai, toh cloud control plane har API call log karta hai.',
        bullets: [
          'AWS CloudTrail: Har `GetObject`, `ListBuckets`, `CreateAccessKey`, aur `PutBucketPolicy` event ka exact IP, timestamp, aur IAM identity record karta hai.',
          'AWS GuardDuty / Azure Defender for Cloud: AI threat detection se anomalous bucket downloads, leaked key usage, aur unusual country logins par turant alert deta hai.',
          'Azure Entra ID Sign-in Logs: Impossible travel, legacy IMAP/POP sprays, aur privileged role elevation track karta hai.',
        ],
      },
      {
        heading: '4. Defense & Verification (Least Privilege & Hardening)',
        body: 'Cloud security ka golden principle: Deny by default, grant only the exact action on the exact resource, over HTTPS only.',
        bullets: [
          'Block Public Access: Account-level S3 Block Public Access ON rakho + bucket policy mein `aws:SecureTransport: false` par explicit `Deny`.',
          'IAM Least Privilege & Short-Lived Tokens: Static `AKIA...` access keys ke bajaye IAM Roles + STS temporary credentials + MFA enforce karo.',
          'Azure Hardening: Blob anonymous access disable karo, Entra ID Conditional Access + Phishing-Resistant MFA lagao, aur PIM (Privileged Identity Management) use karo.',
        ],
        callout: {
          type: 'defense',
          title: 'Verification + Real-World Scenario',
          text: 'Verification: Fix ke baad unauthenticated access check `403 AccessDenied` return karna chahiye aur IAM Access Analyzer mein zero public findings aani chahiye. Real-World Scenario: Ek telecom/retail enterprise ke public S3 backup bucket se millions of customer records expose ho gaye kyunki sirf ek staging bucket par Block Public Access disabled tha.',
        },
      },
    ],
  },
  {
    id: 'm9-l3',
    title: 'Wi-Fi & Wireless Security: WPA3, Handshake & Evil Twin',
    durationMin: 12,
    summary:
      'Level 1 -> Level 3: WPA2 4-way handshake, aircrack-ng concept, Evil Twin captive portal, MAC spoofing trap, aur WIDS defense.',
    sections: [
      {
        heading: '1. Concept & Level 1 Foundation (WPA2 vs WPA3)',
        body: 'Wi-Fi radio waves air mein travel karti hain — matlab attacker ko tumhare office ke andar cable lagane ki zaroorat nahi, parking lot se hi frames capture ho sakte hain. WPA2-Personal ek shared password (PSK) se 4-way handshake banata hai, jabki WPA3 modern SAE (Simultaneous Authentication of Equals) use karta hai jo offline dictionary guessing ko practically impossible bana deta hai.',
        bullets: [
          'WEP / WPS Warning: WEP aur WPS PIN minutes mein toot jaate hain — inhe hamesha DISABLE rakho.',
          'MAC Filtering Myth: Attacker `macchanger` se authorized laptop ka MAC address 2 second mein spoof kar sakta hai — MAC filtering sirf speed-bump hai, real security nahi!',
          'WPA2/WPA3 Enterprise: Corporate offices mein shared password ke bajaye 802.1X + RADIUS (har employee ka unique login/certificate) use hota hai.',
        ],
      },
      {
        heading: '2. Attacker\'s Perspective & Controlled Demo (4-Way Handshake & Evil Twin)',
        body: 'Apne khud ke test router par wireless auditor do common risks test karta hai: (1) WPA2 4-way handshake capture karke weak password strength test (`aircrack-ng`), aur (2) Evil Twin simulation — jisme rogue AP same Wi-Fi naam (`Corp-WiFi`) broadcast karke fake captive portal par password maangta hai.',
        codeBlock: {
          label: 'Authorized Lab Workflow — Auditing Your Own Test AP',
          code: `# 1. Put lab Wi-Fi adapter into monitor mode (OWN LAB ONLY)
sudo airmon-ng start wlan0

# 2. Inspect WPA2 handshake capture against a sample test wordlist
aircrack-ng -w ./lab_wordlist.txt -b AA:BB:CC:11:22:33 lab_capture.cap

# KEY LESSON: Weak password ("Welcome@123") cracks fast;
# 16+ char random passphrase OR WPA3-SAE resists offline cracking!`,
          note: 'Bina written permission kisi neighbor ya public Wi-Fi ko capture/deauth karna illegal hai.',
        },
      },
      {
        heading: '3. Attack Analysis & Detection (Rogue AP & WIDS/WIPS)',
        body: 'Evil Twin aur deauthentication attacks wireless layer par clear fingerprints chhodte hain: achanak same SSID ke saath naya unknown BSSID (MAC), abnormal signal strength spike, aur mass deauth frames.',
        bullets: [
          'WIDS / WIPS Sensors: Enterprise Aruba/Cisco controllers duplicate SSIDs aur rogue BSSIDs automatically detect aur alert karte hain.',
          'Captive Portal Red Flag: Asli corporate WPA Enterprise Wi-Fi kabhi "Router Firmware Update — enter Wi-Fi password" wala browser page nahi dikhata!',
          'TLS Validation: Evil Twin par bhi agar victim HTTPS strict apps/VPN use kare, toh credential interception ruk jaata hai.',
        ],
      },
      {
        heading: '4. Defense & Verification (Wireless Hardening)',
        body: 'Office ya ghar ke Wi-Fi ko secure banane ke liye multi-layer wireless defense lagao.',
        bullets: [
          'Enable WPA3-SAE (ya WPA2-AES CCMP minimum) aur WPS completely OFF karo.',
          'Corporate Network: WPA2/WPA3 Enterprise (802.1X + RADIUS + Certificates) aur har user ke liye unique identity.',
          'Guest Network Segmentation: Visitors ko alag isolated VLAN par rakho — Client Isolation ON taaki guest laptop internal printers/DB servers tak na pahunch sake.',
        ],
        callout: {
          type: 'defense',
          title: 'Verification + Real-World Scenario',
          text: 'Verification: Rogue AP detector active hai, WPS disabled hai, guest VLAN se `10.0.0.x` internal subnet unreachable hai, aur handshake wordlist test fail ho raha hai. Real-World Scenario: Ek hotel cafe mein Evil Twin Wi-Fi ("Free-Airport-WiFi") ne travelers ke emails aur sessions hijack kiye — VPN + WPA3/HTTPS strict checks se users safe bache.',
        },
      },
    ],
  },
];
