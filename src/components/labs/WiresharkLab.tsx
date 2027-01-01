import React, { useMemo, useState } from 'react';
import { CAPTURED_PACKETS } from '../../data/packets';
import { PacketItem } from '../../types';
import { CheckCircle2, Search, AlertTriangle, Shield } from 'lucide-react';

interface WiresharkLabProps {
  completed: boolean;
  onComplete: () => void;
}

const PROTOCOL_STYLE: Record<PacketItem['protocol'], string> = {
  HTTP: 'text-sky-300',
  FTP: 'text-amber-300',
  ARP: 'text-orange-300',
  DNS: 'text-indigo-300',
  TCP: 'text-slate-300',
  'TLSv1.3': 'text-emerald-300',
  ICMP: 'text-purple-300',
};

const QUICK_FILTERS = [
  'All',
  'http',
  'http.request.method == "POST"',
  'ftp',
  'arp',
  'dns',
  'tcp.port == 443',
];

function matchesFilter(pkt: PacketItem, rawFilter: string): boolean {
  const f = rawFilter.trim().toLowerCase();
  if (!f || f === 'all') return true;
  if (f === 'http') return pkt.protocol === 'HTTP';
  if (f === 'ftp') return pkt.protocol === 'FTP';
  if (f === 'arp') return pkt.protocol === 'ARP';
  if (f === 'dns') return pkt.protocol === 'DNS';
  if (f === 'tcp') return ['TCP', 'HTTP', 'FTP', 'TLSv1.3'].includes(pkt.protocol);
  if (f === 'icmp') return pkt.protocol === 'ICMP';
  if (f === 'tls' || f === 'https' || f === 'tlsv1.3') return pkt.protocol === 'TLSv1.3';
  if (f.includes('http.request.method') && f.includes('post')) {
    return pkt.protocol === 'HTTP' && pkt.info.toUpperCase().includes('POST');
  }
  if (f.includes('http.request.method') && f.includes('get')) {
    return pkt.protocol === 'HTTP' && pkt.info.toUpperCase().includes('GET');
  }
  const portMatch = f.match(/tcp\.port\s*==\s*(\d+)/);
  if (portMatch) {
    const p = Number(portMatch[1]);
    return pkt.srcPort === p || pkt.dstPort === p;
  }
  const srcMatch = f.match(/ip\.src\s*==\s*([0-9.]+)/);
  if (srcMatch) return pkt.source === srcMatch[1];
  const dstMatch = f.match(/ip\.dst\s*==\s*([0-9.]+)/);
  if (dstMatch) return pkt.destination === dstMatch[1];
  const addrMatch = f.match(/ip\.addr\s*==\s*([0-9.]+)/);
  if (addrMatch) return pkt.source === addrMatch[1] || pkt.destination === addrMatch[1];

  // Fallback substring search across info/protocol/payload
  return (
    pkt.protocol.toLowerCase().includes(f) ||
    pkt.info.toLowerCase().includes(f) ||
    pkt.source.toLowerCase().includes(f) ||
    pkt.destination.toLowerCase().includes(f) ||
    pkt.payloadAscii.toLowerCase().includes(f)
  );
}

export const WiresharkLab: React.FC<WiresharkLabProps> = ({ completed, onComplete }) => {
  const [filterQuery, setFilterQuery] = useState('');
  const [selectedNo, setSelectedNo] = useState<number>(1);
  const [httpUser, setHttpUser] = useState('');
  const [httpPass, setHttpPass] = useState('');
  const [ftpPass, setFtpPass] = useState('');
  const [missionMsg, setMissionMsg] = useState('');

  const filteredPackets = useMemo(
    () => CAPTURED_PACKETS.filter((p) => matchesFilter(p, filterQuery)),
    [filterQuery]
  );

  const selectedPacket =
    filteredPackets.find((p) => p.no === selectedNo) ||
    CAPTURED_PACKETS.find((p) => p.no === selectedNo) ||
    filteredPackets[0] ||
    CAPTURED_PACKETS[0];

  const handleVerifyMission = (e: React.FormEvent) => {
    e.preventDefault();
    const okUser = httpUser.trim() === 'arjun.ops';
    const okHttpPass = httpPass.trim() === 'Kavach@2027!';
    const okFtpPass = ftpPass.trim() === 'NightlySync#88';

    if (okUser && okHttpPass && okFtpPass) {
      setMissionMsg('Investigation complete! Unencrypted HTTP aur FTP dono credentials successfully extract ho gaye.');
      onComplete();
    } else {
      const missing: string[] = [];
      if (!okUser) missing.push('HTTP username');
      if (!okHttpPass) missing.push('HTTP password');
      if (!okFtpPass) missing.push('FTP password');
      setMissionMsg(`Missing/incorrect: ${missing.join(', ')}. Filters "http.request.method == \"POST\"" aur "ftp" try karo!`);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-border-subtle">
        <div>
          <h3 className="text-lg font-semibold text-ink-primary">Simulated Wireshark Packet Inspector</h3>
          <p className="text-sm text-ink-secondary mt-1">
            Capture file: <code className="text-accent">mitm_lan_capture.pcap</code> — 20 packets. Filter bar se unencrypted HTTP login aur FTP backup credentials dhoondho.
          </p>
        </div>
        {completed && (
          <span className="inline-flex items-center gap-1.5 text-sm font-medium text-safe">
            <CheckCircle2 className="w-4 h-4" /> Lab Completed
          </span>
        )}
      </div>

      {/* Display Filter Bar */}
      <div className="space-y-3">
        <div className="relative">
          <Search className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={filterQuery}
            onChange={(e) => setFilterQuery(e.target.value)}
            placeholder='Apply display filter (e.g. http, ftp, arp, tcp.port == 80, http.request.method == "POST")'
            className="w-full pl-10 pr-24 py-2.5 bg-canvas border border-border-strong rounded-lg font-mono text-xs text-ink-primary placeholder:text-ink-muted focus:border-accent focus:outline-none"
          />
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-mono text-ink-muted">
            {filteredPackets.length}/{CAPTURED_PACKETS.length} pkts
          </span>
        </div>

        <div className="flex flex-wrap gap-2">
          {QUICK_FILTERS.map((qf) => {
            const active = (qf === 'All' && filterQuery === '') || filterQuery === qf;
            return (
              <button
                key={qf}
                type="button"
                onClick={() => setFilterQuery(qf === 'All' ? '' : qf)}
                className={`px-2.5 py-1 text-xs font-mono rounded-md border transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-accent/15 border-accent text-ink-primary'
                    : 'bg-canvas border-border-subtle text-ink-secondary hover:border-border-strong'
                }`}
              >
                {qf}
              </button>
            );
          })}
        </div>
      </div>

      {/* Packet Table */}
      <div className="border border-[#232A36] rounded-lg overflow-hidden bg-[#12161E]">
        <div className="overflow-x-auto max-h-[290px] overflow-y-auto">
          <table className="w-full text-left font-mono text-xs border-collapse">
            <thead className="sticky top-0 bg-[#1A202B] border-b border-[#283141] text-slate-300">
              <tr>
                <th className="py-2 px-3 w-12">No.</th>
                <th className="py-2 px-3 w-24">Time</th>
                <th className="py-2 px-3 w-36">Source</th>
                <th className="py-2 px-3 w-36">Destination</th>
                <th className="py-2 px-3 w-24">Protocol</th>
                <th className="py-2 px-3 w-16">Len</th>
                <th className="py-2 px-3">Info</th>
              </tr>
            </thead>
            <tbody>
              {filteredPackets.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-400">
                    Is filter se koi packet match nahi hua. Example: <code>http</code>, <code>ftp</code>, <code>arp</code>, <code>tcp.port == 80</code>
                  </td>
                </tr>
              ) : (
                filteredPackets.map((pkt) => {
                  const isSelected = pkt.no === selectedPacket.no;
                  return (
                    <tr
                      key={pkt.no}
                      onClick={() => setSelectedNo(pkt.no)}
                      className={`cursor-pointer border-b border-[#1E2532] transition-colors ${
                        isSelected
                          ? 'bg-sky-500/25 text-white'
                          : pkt.isSensitive
                            ? 'bg-amber-500/10 hover:bg-amber-500/15 text-slate-100'
                            : 'hover:bg-[#1B2230] text-slate-300'
                      }`}
                    >
                      <td className="py-1.5 px-3 tabular-nums">{pkt.no}</td>
                      <td className="py-1.5 px-3 tabular-nums">{pkt.time}</td>
                      <td className="py-1.5 px-3 whitespace-nowrap">{pkt.source}</td>
                      <td className="py-1.5 px-3 whitespace-nowrap">{pkt.destination}</td>
                      <td className={`py-1.5 px-3 font-medium ${PROTOCOL_STYLE[pkt.protocol] || 'text-slate-300'}`}>
                        {pkt.protocol}
                      </td>
                      <td className="py-1.5 px-3 tabular-nums">{pkt.length}</td>
                      <td className="py-1.5 px-3 truncate max-w-[380px]">
                        {pkt.isSensitive && <span className="text-amber-400 mr-1.5" title="Interesting packet">!</span>}
                        {pkt.info}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Packet Detail Inspector + Hex/ASCII */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="p-4 bg-canvas border border-border-subtle rounded-lg space-y-2.5 text-xs">
          <div className="flex items-center justify-between border-b border-border-subtle pb-2">
            <span className="font-semibold text-ink-primary">
              Packet #{selectedPacket.no} Protocol Tree
            </span>
            <span className="font-mono text-ink-muted">{selectedPacket.protocol}</span>
          </div>
          <p className="text-ink-secondary leading-relaxed">{selectedPacket.summary}</p>
          <div className="space-y-1.5 font-mono text-[11px] pt-1">
            <div><span className="text-accent font-semibold">Frame / Ethernet:</span> <span className="text-ink-secondary">{selectedPacket.layers.ethernet}</span></div>
            <div><span className="text-accent font-semibold">Internet Protocol:</span> <span className="text-ink-secondary">{selectedPacket.layers.ipv4}</span></div>
            <div><span className="text-accent font-semibold">Transport Layer:</span> <span className="text-ink-secondary">{selectedPacket.layers.transport}</span></div>
            <div className="pt-1">
              <span className="text-warn font-semibold">Application Data:</span>{' '}
              <span className="text-ink-primary break-words">{selectedPacket.layers.application}</span>
            </div>
          </div>
        </div>

        <div className="p-4 bg-[#12161E] border border-[#232A36] rounded-lg space-y-3 font-mono text-[11px]">
          <div>
            <div className="text-slate-400 mb-1">Payload (ASCII)</div>
            <pre className="p-2.5 bg-[#0C0F15] rounded border border-[#232A36] text-emerald-300 whitespace-pre-wrap break-all">
              {selectedPacket.payloadAscii}
            </pre>
          </div>
          <div>
            <div className="text-slate-400 mb-1">Payload (Hex Bytes)</div>
            <div className="p-2.5 bg-[#0C0F15] rounded border border-[#232A36] text-slate-300 break-all leading-relaxed">
              {selectedPacket.payloadHex}
            </div>
          </div>
        </div>
      </div>

      {/* Mission Extraction Form */}
      <form onSubmit={handleVerifyMission} className="p-5 bg-surface border border-border-subtle rounded-lg space-y-4">
        <div className="flex items-center gap-2 text-sm font-semibold text-ink-primary">
          <Shield className="w-4 h-4 text-accent" /> Extraction Mission: Captured Credentials Submit Karo
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div>
            <label className="block text-xs text-ink-muted mb-1">HTTP POST Username</label>
            <input
              type="text"
              value={httpUser}
              onChange={(e) => setHttpUser(e.target.value)}
              placeholder="e.g. from pkt #14"
              className="w-full px-3 py-2 bg-canvas border border-border-subtle rounded-md font-mono text-xs text-ink-primary"
            />
          </div>
          <div>
            <label className="block text-xs text-ink-muted mb-1">HTTP POST Password</label>
            <input
              type="text"
              value={httpPass}
              onChange={(e) => setHttpPass(e.target.value)}
              placeholder="exact plaintext password"
              className="w-full px-3 py-2 bg-canvas border border-border-subtle rounded-md font-mono text-xs text-ink-primary"
            />
          </div>
          <div>
            <label className="block text-xs text-ink-muted mb-1">FTP PASS Credential</label>
            <input
              type="text"
              value={ftpPass}
              onChange={(e) => setFtpPass(e.target.value)}
              placeholder="e.g. from ftp packets"
              className="w-full px-3 py-2 bg-canvas border border-border-subtle rounded-md font-mono text-xs text-ink-primary"
            />
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <button
            type="submit"
            className="px-5 py-2 bg-safe hover:opacity-90 text-white font-semibold text-xs rounded-lg transition-colors"
          >
            Verify Extracted Credentials
          </button>
          {missionMsg && (
            <span className={`text-xs flex items-center gap-1.5 ${completed ? 'text-safe' : 'text-warn'}`}>
              {completed ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertTriangle className="w-4 h-4 shrink-0" />}
              {missionMsg}
            </span>
          )}
        </div>
      </form>
    </div>
  );
};
