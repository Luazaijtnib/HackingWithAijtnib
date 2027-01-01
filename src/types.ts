export type RouteView = 'roadmap' | 'module' | 'terminal' | 'sandbox' | 'cases';

export type ModuleTab = 'lessons' | 'lab' | 'quiz';

export interface CodeBlock {
  label: string;
  code: string;
  note?: string;
}

export interface LessonSection {
  heading: string;
  body: string;
  bullets?: string[];
  codeBlock?: CodeBlock;
  callout?: {
    type: 'tip' | 'warning' | 'defense';
    title: string;
    text: string;
  };
}

export interface Lesson {
  id: string;
  title: string;
  durationMin: number;
  summary: string;
  sections: LessonSection[];
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export type LabId =
  | 'cia-ethics'
  | 'permissions-ports'
  | 'nmap-recon'
  | 'http-jwt'
  | 'sqli-xss'
  | 'wireshark-sniffer'
  | 'final-ctf'
  | 'ai-phishing'
  | 'master-leak-inspector';

export interface CourseModule {
  id: number;
  slug: string;
  title: string;
  subtitle: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced' | 'Mastery';
  durationLabel: string;
  xpReward: number;
  summary: string;
  topics: string[];
  lessons: Lesson[];
  lab: {
    id: LabId;
    title: string;
    objective: string;
    difficulty: 'Guided' | 'Hands-On' | 'Challenge' | 'Final Boss';
  };
  quiz: QuizQuestion[];
}

export interface ProgressState {
  completedLessons: string[];
  completedLabs: LabId[];
  quizScores: Record<number, { score: number; total: number; passed: boolean }>;
  solvedCases: string[];
  capturedFlags: string[];
  lastModuleId: number;
}

export type CommandCategory = 'Recon' | 'Exploitation' | 'Post-Exploitation' | 'Networking';

export interface KaliCommand {
  id: string;
  category: CommandCategory;
  name: string;
  command: string;
  hinglishExplanation: string;
  flags: { flag: string; meaning: string }[];
  sampleOutput: string;
}

export interface PacketItem {
  no: number;
  time: string;
  source: string;
  destination: string;
  protocol: 'ARP' | 'DNS' | 'TCP' | 'HTTP' | 'FTP' | 'TLSv1.3' | 'ICMP';
  length: number;
  srcPort?: number;
  dstPort?: number;
  info: string;
  summary: string;
  layers: {
    ethernet: string;
    ipv4: string;
    transport: string;
    application: string;
  };
  payloadAscii: string;
  payloadHex: string;
  isSensitive?: boolean;
  flagHint?: string;
}

export interface CaseChapter {
  id: string;
  stageLabel: string;
  title: string;
  narrative: string;
  evidenceTitle: string;
  evidenceLog: string;
  question: {
    prompt: string;
    options: string[];
    correctIndex: number;
    feedbackCorrect: string;
    feedbackWrong: string;
  };
}

export interface CaseFile {
  id: string;
  title: string;
  year: string;
  category: string;
  impact: string;
  image: string;
  brief: string;
  timeline: { date: string; event: string }[];
  chapters: CaseChapter[];
  blueTeamTakeaways: string[];
}
