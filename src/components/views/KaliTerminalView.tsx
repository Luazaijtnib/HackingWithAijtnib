import React, { useMemo, useRef, useState } from 'react';
import { KALI_COMMANDS } from '../../data/commands';
import { CommandCategory } from '../../types';
import { Copy, Check, Play, Search, Terminal as TerminalIcon, RotateCcw } from 'lucide-react';

const CATEGORIES: ('All' | CommandCategory)[] = [
  'All',
  'Recon',
  'Exploitation',
  'Post-Exploitation',
  'Networking',
];

interface TermLine {
  id: number;
  cmd: string;
  out: string;
}

const BUILTIN_RESPONSES: Record<string, string> = {
  help: `Simulated Kali Practice Terminal Commands:
  whoami, id, pwd, uname -a, ip a, ls, cat notes.txt, history, clear
  Ya left side cheat-sheet se kisi bhi command par "Run" click karo!`,
  whoami: 'kali',
  id: 'uid=1000(kali) gid=1000(kali) groups=1000(kali),27(sudo),135(wireshark)',
  pwd: '/home/kali',
  'uname -a': 'Linux hwa-kali 6.8.11-amd64 #1 SMP PREEMPT_DYNAMIC Kali 2027 x86_64 GNU/Linux',
  'ip a': `2: eth0: <BROADCAST,MULTICAST,UP,LOWER_UP>
    inet 10.10.14.3/24 brd 10.10.14.255 scope global eth0`,
  ifconfig: `eth0: flags=4163<UP,BROADCAST,RUNNING,MULTICAST>  mtu 1500
        inet 10.10.14.3  netmask 255.255.255.0  broadcast 10.10.14.255`,
  ls: 'Desktop  Documents  Downloads  hashes.txt  notes.txt  wordlists',
  'cat notes.txt': `HackingWithAijtnib Practice Notes:
- Always get written permission before scanning any target.
- In-scope training IPs: 10.10.42.15, 10.10.99.7
- Remember: Enumerate thoroughly before exploiting.`,
  'cat hashes.txt': 'backup_admin:$1$e10adc3949ba59abbe56e057f20f883e',
};

export const KaliTerminalView: React.FC = () => {
  const [category, setCategory] = useState<'All' | CommandCategory>('All');
  const [search, setSearch] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [termInput, setTermInput] = useState('');
  const [cmdHistory, setCmdHistory] = useState<string[]>([]);
  const [historyCursor, setHistoryCursor] = useState<number>(-1);
  const [lines, setLines] = useState<TermLine[]>([
    {
      id: 1,
      cmd: 'Welcome to Kavach Kali Practice Terminal',
      out: 'Left panel se command explain padho, copy karo, ya seedha "Run" button daba kar yahan realistic output dekho. Type "help" for built-ins.',
    },
  ]);

  const terminalEndRef = useRef<HTMLDivElement>(null);

  const filteredCommands = useMemo(() => {
    const q = search.trim().toLowerCase();
    return KALI_COMMANDS.filter((c) => {
      const catOk = category === 'All' || c.category === category;
      if (!catOk) return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.command.toLowerCase().includes(q) ||
        c.hinglishExplanation.toLowerCase().includes(q)
      );
    });
  }, [category, search]);

  const executeCommand = (raw: string, customOutput?: string) => {
    const cmd = raw.trim();
    if (!cmd) return;

    setCmdHistory((prev) => [...prev, cmd]);
    setHistoryCursor(-1);

    if (cmd.toLowerCase() === 'clear') {
      setLines([]);
      setTermInput('');
      return;
    }

    let out = customOutput || BUILTIN_RESPONSES[cmd.toLowerCase()];

    if (!out && cmd.toLowerCase() === 'history') {
      out = cmdHistory.map((h, i) => `  ${i + 1}  ${h}`).join('\n') || '(history empty)';
    }
    if (!out) {
      const matched = KALI_COMMANDS.find(
        (c) => c.command.toLowerCase() === cmd.toLowerCase() || cmd.toLowerCase().startsWith(c.command.split(' ')[0].toLowerCase())
      );
      if (matched) {
        out = matched.sampleOutput;
      } else {
        out = `Command simulated output unavailable for "${cmd}". Try "help", "whoami", "ip a", "ls", ya cheat-sheet se command click karo.`;
      }
    }

    setLines((prev) => [...prev, { id: Date.now() + Math.random(), cmd, out }]);
    setTermInput('');
    setTimeout(() => {
      terminalEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }, 30);
  };

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1600);
    } catch {
      // Clipboard blocked in sandbox fallback: silently skip
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (cmdHistory.length === 0) return;
      const next = historyCursor === -1 ? cmdHistory.length - 1 : Math.max(0, historyCursor - 1);
      setHistoryCursor(next);
      setTermInput(cmdHistory[next]);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyCursor === -1) return;
      const next = historyCursor + 1;
      if (next >= cmdHistory.length) {
        setHistoryCursor(-1);
        setTermInput('');
      } else {
        setHistoryCursor(next);
        setTermInput(cmdHistory[next]);
      }
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="max-w-3xl space-y-2">
        <h1 className="text-3xl font-bold text-ink-primary">Kali Linux Cheat-Sheet & Practice Terminal</h1>
        <p className="text-sm sm:text-base text-ink-secondary leading-relaxed">
          Recon, Exploitation, Post-Exploitation aur Networking ke essential commands Hinglish explanation ke saath. Copy karo ya side-by-side simulated terminal mein run karke output inspect karo.
        </p>
      </div>

      {/* Category Filter Bar */}
      <div className="flex flex-col md:flex-row gap-4 md:items-center justify-between">
        <div className="flex flex-wrap gap-1.5 p-1 bg-surface border border-border-subtle rounded-lg w-fit">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                category === cat
                  ? 'bg-accent text-white font-semibold'
                  : 'text-ink-secondary hover:text-ink-primary'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search nmap, hydra, sudo..."
            className="w-full pl-9 pr-3 py-2 bg-surface border border-border-subtle rounded-lg text-xs text-ink-primary placeholder:text-ink-muted focus:border-accent focus:outline-none"
          />
        </div>
      </div>

      {/* Split Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Command Cheat-Sheet */}
        <div className="lg:col-span-7 space-y-4">
          {filteredCommands.length === 0 ? (
            <div className="p-8 bg-surface border border-border-subtle rounded-lg text-center text-sm text-ink-muted">
              Is search query se koi Kali command nahi mila.
            </div>
          ) : (
            filteredCommands.map((entry) => (
              <div
                key={entry.id}
                className="p-5 bg-surface border border-border-subtle rounded-lg space-y-3"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="text-xs text-ink-muted">{entry.category}</div>
                    <h2 className="text-base font-semibold text-ink-primary mt-0.5">{entry.name}</h2>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleCopy(entry.id, entry.command)}
                      className="px-2.5 py-1.5 text-xs font-medium rounded-md border border-border-strong bg-canvas hover:border-accent text-ink-secondary hover:text-ink-primary inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
                    >
                      {copiedId === entry.id ? <Check className="w-3.5 h-3.5 text-safe" /> : <Copy className="w-3.5 h-3.5" />}
                      {copiedId === entry.id ? 'Copied' : 'Copy'}
                    </button>
                    <button
                      type="button"
                      onClick={() => executeCommand(entry.command, entry.sampleOutput)}
                      className="px-2.5 py-1.5 text-xs font-semibold rounded-md bg-accent hover:bg-accent-hover text-white inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
                    >
                      <Play className="w-3.5 h-3.5" /> Run
                    </button>
                  </div>
                </div>

                <pre className="p-3 bg-[#070A10] border border-border-subtle rounded-md font-mono text-xs text-sky-300 overflow-x-auto">
                  {entry.command}
                </pre>

                <p className="text-sm text-ink-secondary leading-relaxed">{entry.hinglishExplanation}</p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 border-t border-border-subtle/70">
                  {entry.flags.map((fl) => (
                    <div key={fl.flag} className="text-xs leading-snug">
                      <code className="text-accent font-mono font-medium mr-1.5">{fl.flag}</code>
                      <span className="text-ink-muted">{fl.meaning}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Right: Sticky Side-by-Side Practice Terminal */}
        <div className="lg:col-span-5 lg:sticky lg:top-20 flex flex-col bg-[#12161E] border border-[#232A36] rounded-lg overflow-hidden h-[560px]">
          <div className="px-4 py-3 bg-[#1A202B] border-b border-[#283141] flex items-center justify-between text-xs font-mono">
            <span className="flex items-center gap-2 text-slate-100">
              <TerminalIcon className="w-4 h-4 text-sky-400" />
              kali@kavach:~
            </span>
            <button
              type="button"
              onClick={() => setLines([])}
              className="text-slate-400 hover:text-slate-100 inline-flex items-center gap-1"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Clear
            </button>
          </div>

          <div className="flex-1 p-4 space-y-4 overflow-y-auto font-mono text-xs">
            {lines.map((line) => (
              <div key={line.id} className="space-y-1.5">
                <div className="flex gap-2">
                  <span className="text-emerald-400 shrink-0">kali@kavach:~$</span>
                  <span className="text-white break-all">{line.cmd}</span>
                </div>
                <pre className="text-slate-300 whitespace-pre-wrap leading-relaxed break-words">
                  {line.out}
                </pre>
              </div>
            ))}
            <div ref={terminalEndRef} />
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              executeCommand(termInput);
            }}
            className="flex items-center gap-2 px-4 py-3 border-t border-[#232A36] bg-[#0D1017]"
          >
            <span className="font-mono text-xs text-emerald-400 shrink-0">$</span>
            <input
              type="text"
              value={termInput}
              onChange={(e) => setTermInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Type command (↑/↓ history)"
              className="flex-1 bg-transparent font-mono text-xs text-white placeholder:text-slate-500 focus:outline-none"
            />
            <button
              type="submit"
              className="px-3 py-1 bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-xs rounded shrink-0"
            >
              Enter
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
