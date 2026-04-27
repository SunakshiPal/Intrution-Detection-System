import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import {
  Shield, Activity, AlertTriangle, Network, FileText, Settings, Bell, Search,
  ChevronRight, ChevronDown, Pause, Play, Trash2, Download, X, Check,
  Globe, Server, Cpu, HardDrive, Wifi, Lock, Unlock, Eye, Filter,
  Terminal, BookOpen, BarChart3, Clock, MapPin, Target, Zap,
  Command, Moon, Sun, Info, TrendingUp, TrendingDown, MoreVertical
} from 'lucide-react';
import {
  LineChart, Line, BarChart, Bar, AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, ReferenceLine, ComposedChart
} from 'recharts';

// ─────────────────────────────────────────────────────────────────────────────
// COLOR TOKENS & CONSTANTS
// ─────────────────────────────────────────────────────────────────────────────
const COLORS = {
  bgBase: '#0D0F14',
  bgPanel: '#111318',
  bgCard: '#161920',
  border: '#1E2330',
  borderActive: '#00E5FF40',
  accentCyan: '#00E5FF',
  accentRed: '#FF2D55',
  accentAmber: '#FFB800',
  accentGreen: '#00FF87',
  textPrimary: '#E8EAF0',
  textSecondary: '#6B7280',
  textDim: '#3A4050'
};

const THREAT_LEVELS = ['LOW', 'ELEVATED', 'HIGH', 'CRITICAL'];
const SEVERITY_ORDER = ['CRITICAL', 'HIGH', 'MEDIUM', 'LOW', 'INFO'];
const PROTOCOLS = ['TCP', 'UDP', 'ICMP', 'HTTP', 'HTTPS', 'DNS', 'SSH', 'FTP', 'SMTP'];
const CATEGORIES = ['Malware', 'Exploit', 'Policy', 'Recon', 'DoS', 'C2', 'Exfiltration'];
const KILL_CHAIN_PHASES = [
  'Reconnaissance', 'Weaponization', 'Delivery', 'Exploitation',
  'Installation', 'C2', 'Actions on Objectives'
];

const COUNTRY_DATA = [
  { code: 'US', name: 'United States', flag: '🇺🇸' },
  { code: 'CN', name: 'China', flag: '🇨🇳' },
  { code: 'RU', name: 'Russia', flag: '🇷🇺' },
  { code: 'IR', name: 'Iran', flag: '🇮🇷' },
  { code: 'KP', name: 'North Korea', flag: '🇰🇵' },
  { code: 'BR', name: 'Brazil', flag: '🇧🇷' },
  { code: 'IN', name: 'India', flag: '🇮🇳' },
  { code: 'DE', name: 'Germany', flag: '🇩🇪' },
  { code: 'GB', name: 'United Kingdom', flag: '🇬🇧' },
  { code: 'FR', name: 'France', flag: '🇫🇷' },
  { code: 'NL', name: 'Netherlands', flag: '🇳🇱' },
  { code: 'UA', name: 'Ukraine', flag: '🇺🇦' }
];

const ATTACK_TYPES = [
  'SQL Injection', 'XSS Attack', 'Port Scanning', 'Brute Force SSH',
  'DDoS Amplification', 'DNS Tunneling', 'Cobalt Strike Beacon',
  'Ransomware C2', 'Credential Harvesting', 'Lateral Movement',
  'Data Exfiltration', 'Privilege Escalation', 'MITM Attack',
  'Zero-Day Exploit', 'CVE-2024-3400', 'Log4Shell Attempt'
];

const MITRE_TECHNIQUES = [
  { id: 'T1595', name: 'Active Scanning' },
  { id: 'T1190', name: 'Exploit Public-Facing Application' },
  { id: 'T1078', name: 'Valid Accounts' },
  { id: 'T1059', name: 'Command and Scripting Interpreter' },
  { id: 'T1071', name: 'Application Layer Protocol' },
  { id: 'T1048', name: 'Exfiltration Over Alternative Protocol' },
  { id: 'T1053', name: 'Scheduled Task/Job' },
  { id: 'T1547', name: 'Boot or Logon Autostart Execution' },
  { id: 'T1021', name: 'Remote Services' },
  { id: 'T1003', name: 'OS Credential Dumping' }
];

// ─────────────────────────────────────────────────────────────────────────────
// UTILITY FUNCTIONS
// ─────────────────────────────────────────────────────────────────────────────
const generateIP = () => {
  const a = Math.floor(Math.random() * 255);
  const b = Math.floor(Math.random() * 255);
  const c = Math.floor(Math.random() * 255);
  const d = Math.floor(Math.random() * 255);
  return a + '.' + b + '.' + c + '.' + d;
};
const generatePort = () => Math.floor(Math.random() * 65535);
const generateMac = () => Array(6).fill(0).map(() => Math.floor(Math.random() * 256).toString(16).padStart(2, '0')).join(':').toUpperCase();
const randomChoice = (arr) => arr[Math.floor(Math.random() * arr.length)];
const randomInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const formatBytes = (bytes) => {
  if (bytes >= 1e9) return (bytes / 1e9).toFixed(2) + ' GB';
  if (bytes >= 1e6) return (bytes / 1e6).toFixed(2) + ' MB';
  if (bytes >= 1e3) return (bytes / 1e3).toFixed(2) + ' KB';
  return bytes + ' B';
};
const formatTime = (date) => date.toISOString().replace('T', ' ').slice(0, 19);
const formatTimeShort = (date) => date.toISOString().slice(11, 19);
const generateId = () => Math.random().toString(36).substr(2, 9);

// ─────────────────────────────────────────────────────────────────────────────
// STYLES
// ─────────────────────────────────────────────────────────────────────────────
const styles = {
  app: {
    display: 'flex',
    flexDirection: 'column',
    height: '100vh',
    backgroundColor: COLORS.bgBase,
    color: COLORS.textPrimary,
    fontFamily: '"Rajdhani", sans-serif',
    overflow: 'hidden'
  },
  scanline: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0, 229, 255, 0.03) 2px, rgba(0, 229, 255, 0.03) 4px)',
    pointerEvents: 'none',
    zIndex: 9999
  },
  topBar: {
    height: '48px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '0 16px',
    backgroundColor: COLORS.bgPanel,
    borderBottom: '1px solid ' + COLORS.border,
    flexShrink: 0
  },
  topBarLeft: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px'
  },
  logo: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    fontSize: '18px',
    fontWeight: '700',
    color: COLORS.accentCyan,
    letterSpacing: '1px'
  },
  systemStatus: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    fontSize: '13px',
    color: COLORS.textSecondary
  },
  pulseDot: {
    width: '8px',
    height: '8px',
    borderRadius: '50%',
    backgroundColor: COLORS.accentGreen,
    animation: 'pulse 1.5s ease-in-out infinite'
  },
  topBarRight: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px'
  },
  threatBadge: {
    padding: '4px 12px',
    borderRadius: '2px',
    fontSize: '12px',
    fontWeight: '600',
    border: '1px solid',
    cursor: 'pointer'
  },
  mainContainer: {
    display: 'grid',
    gridTemplateColumns: '220px 1fr',
    flex: 1,
    overflow: 'hidden'
  },
  sidebar: {
    backgroundColor: COLORS.bgPanel,
    borderRight: '1px solid ' + COLORS.border,
    display: 'flex',
    flexDirection: 'column',
    padding: '12px 0',
    overflowY: 'auto'
  },
  navItem: (active) => ({
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    padding: '10px 16px',
    cursor: 'pointer',
    borderLeft: active ? `3px solid ${COLORS.accentCyan}` : '3px solid transparent',
    backgroundColor: active ? 'rgba(0, 229, 255, 0.08)' : 'transparent',
    transition: 'all 0.2s',
    fontSize: '13px',
    color: active ? COLORS.textPrimary : COLORS.textSecondary,
    ':hover': {
      backgroundColor: 'rgba(0, 229, 255, 0.05)',
      color: COLORS.textPrimary
    }
  }),
  navIcon: {
    width: '18px',
    height: '18px',
    flexShrink: 0
  },
  sidebarBottom: {
    marginTop: 'auto',
    padding: '16px',
    borderTop: '1px solid ' + COLORS.border
  },
  analystInfo: {
    fontSize: '12px',
    color: COLORS.textSecondary,
    marginBottom: '8px'
  },
  healthBar: (value, color) => ({
    height: '4px',
    backgroundColor: COLORS.bgCard,
    borderRadius: '2px',
    overflow: 'hidden',
    marginTop: '4px'
  }),
  healthFill: (value, color) => ({
    height: '100%',
    width: value + '%',
    backgroundColor: color,
    transition: 'width 0.3s ease'
  }),
  contentArea: {
    padding: '16px',
    overflowY: 'auto',
    backgroundColor: COLORS.bgBase
  },
  card: {
    backgroundColor: COLORS.bgCard,
    border: '1px solid ' + COLORS.border,
    borderRadius: '2px',
    padding: '16px'
  },
  cardHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '12px',
    paddingBottom: '12px',
    borderBottom: '1px solid ' + COLORS.border
  },
  cardTitle: {
    fontSize: '14px',
    fontWeight: '600',
    color: COLORS.textPrimary,
    display: 'flex',
    alignItems: 'center',
    gap: '8px'
  },
  kpiGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(6, 1fr)',
    gap: '12px',
    marginBottom: '16px'
  },
  kpiCard: {
    backgroundColor: COLORS.bgCard,
    border: '1px solid ' + COLORS.border,
    borderRadius: '2px',
    padding: '16px',
    position: 'relative'
  },
  kpiLabel: {
    fontSize: '12px',
    color: COLORS.textSecondary,
    marginBottom: '8px'
  },
  kpiValue: {
    fontSize: '28px',
    fontWeight: '700',
    fontFamily: '"JetBrains Mono", monospace',
    letterSpacing: '-1px'
  },
  kpiDelta: {
    fontSize: '11px',
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
    marginTop: '8px'
  },
  twoPanel: {
    display: 'grid',
    gridTemplateColumns: '60% 40%',
    gap: '16px',
    marginBottom: '16px'
  },
  threePanel: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, 1fr)',
    gap: '16px'
  },
  badge: (severity) => {
    const colors = {
      CRITICAL: { bg: 'rgba(255, 45, 85, 0.15)', color: COLORS.accentRed, border: COLORS.accentRed },
      HIGH: { bg: 'rgba(255, 140, 0, 0.15)', color: '#FF8C00', border: '#FF8C00' },
      MEDIUM: { bg: 'rgba(255, 184, 0, 0.15)', color: COLORS.accentAmber, border: COLORS.accentAmber },
      LOW: { bg: 'rgba(0, 150, 255, 0.15)', color: '#0096FF', border: '#0096FF' },
      INFO: { bg: 'rgba(107, 114, 128, 0.15)', color: COLORS.textSecondary, border: COLORS.textSecondary },
      BLOCKED: { bg: 'rgba(255, 45, 85, 0.15)', color: COLORS.accentRed, border: COLORS.accentRed },
      MONITORING: { bg: 'rgba(255, 184, 0, 0.15)', color: COLORS.accentAmber, border: COLORS.accentAmber },
      WHITELISTED: { bg: 'rgba(0, 255, 135, 0.15)', color: COLORS.accentGreen, border: COLORS.accentGreen },
      NEW: { bg: 'rgba(255, 45, 85, 0.15)', color: COLORS.accentRed, border: COLORS.accentRed },
      INVESTIGATING: { bg: 'rgba(255, 184, 0, 0.15)', color: COLORS.accentAmber, border: COLORS.accentAmber },
      RESOLVED: { bg: 'rgba(0, 255, 135, 0.15)', color: COLORS.accentGreen, border: COLORS.accentGreen },
      FALSE_POSITIVE: { bg: 'rgba(107, 114, 128, 0.15)', color: COLORS.textSecondary, border: COLORS.textSecondary }
    };
    const c = colors[severity] || colors.INFO;
    return {
      padding: '3px 8px',
      borderRadius: '2px',
      fontSize: '10px',
      fontWeight: '600',
      backgroundColor: c.bg,
      color: c.color,
      border: `1px solid ${c.border}`,
      display: 'inline-block',
      whiteSpace: 'nowrap'
    };
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
    fontSize: '12px'
  },
  th: {
    textAlign: 'left',
    padding: '10px 12px',
    borderBottom: '1px solid ' + COLORS.border,
    color: COLORS.textSecondary,
    fontWeight: '500',
    fontSize: '11px',
    textTransform: 'uppercase',
    letterSpacing: '0.5px'
  },
  td: {
    padding: '10px 12px',
    borderBottom: '1px solid ' + COLORS.border,
    color: COLORS.textPrimary
  },
  monospace: {
    fontFamily: '"JetBrains Mono", monospace',
    fontSize: '11px'
  },
  button: (variant = 'primary') => {
    const variants = {
      primary: { backgroundColor: COLORS.accentCyan, color: COLORS.bgBase },
      danger: { backgroundColor: COLORS.accentRed, color: COLORS.textPrimary },
      warning: { backgroundColor: COLORS.accentAmber, color: COLORS.bgBase },
      success: { backgroundColor: COLORS.accentGreen, color: COLORS.bgBase },
      ghost: { backgroundColor: 'transparent', color: COLORS.textSecondary, border: '1px solid ' + COLORS.border }
    };
    return {
      padding: '6px 12px',
      borderRadius: '2px',
      border: 'none',
      fontSize: '12px',
      fontWeight: '500',
      cursor: 'pointer',
      display: 'inline-flex',
      alignItems: 'center',
      gap: '6px',
      ...variants[variant]
    };
  },
  input: {
    backgroundColor: COLORS.bgCard,
    border: '1px solid ' + COLORS.border,
    color: COLORS.textPrimary,
    padding: '8px 12px',
    borderRadius: '2px',
    fontSize: '13px',
    fontFamily: '"JetBrains Mono", monospace',
    outline: 'none',
    ':focus': { borderColor: COLORS.accentCyan }
  },
  select: {
    backgroundColor: COLORS.bgCard,
    border: '1px solid ' + COLORS.border,
    color: COLORS.textPrimary,
    padding: '8px 12px',
    borderRadius: '2px',
    fontSize: '13px',
    cursor: 'pointer',
    outline: 'none'
  },
  toast: {
    position: 'fixed',
    bottom: '24px',
    right: '24px',
    backgroundColor: COLORS.bgCard,
    border: '1px solid ' + COLORS.border,
    borderLeft: `4px solid ${COLORS.accentCyan}`,
    borderRadius: '2px',
    padding: '16px',
    minWidth: '320px',
    boxShadow: '0 8px 32px rgba(0, 0, 0, 0.4)',
    zIndex: 10000,
    animation: 'slideIn 0.3s ease'
  },
  toastProgress: {
    height: '3px',
    backgroundColor: COLORS.bgPanel,
    borderRadius: '2px',
    marginTop: '12px',
    overflow: 'hidden'
  },
  commandPalette: {
    position: 'fixed',
    top: '20%',
    left: '50%',
    transform: 'translateX(-50%)',
    width: '500px',
    maxWidth: '90vw',
    backgroundColor: COLORS.bgCard,
    border: `1px solid ${COLORS.accentCyan}`,
    borderRadius: '4px',
    boxShadow: '0 16px 64px rgba(0, 0, 0, 0.6)',
    zIndex: 10001,
    overflow: 'hidden'
  },
  commandInput: {
    width: '100%',
    padding: '16px',
    backgroundColor: 'transparent',
    border: 'none',
    borderBottom: '1px solid ' + COLORS.border,
    color: COLORS.textPrimary,
    fontSize: '14px',
    fontFamily: '"JetBrains Mono", monospace',
    outline: 'none'
  },
  commandResults: {
    maxHeight: '300px',
    overflowY: 'auto'
  },
  commandItem: (active) => ({
    padding: '12px 16px',
    cursor: 'pointer',
    backgroundColor: active ? 'rgba(0, 229, 255, 0.1)' : 'transparent',
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    fontSize: '13px'
  }),
  threatBanner: {
    backgroundColor: 'rgba(255, 45, 85, 0.1)',
    border: `2px solid ${COLORS.accentRed}`,
    borderRadius: '2px',
    padding: '12px 16px',
    marginBottom: '16px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    animation: 'pulseBorder 2s infinite'
  },
  terminal: {
    backgroundColor: '#0a0c10',
    border: '1px solid ' + COLORS.border,
    borderRadius: '2px',
    padding: '12px',
    fontFamily: '"JetBrains Mono", monospace',
    fontSize: '12px',
    lineHeight: '1.6',
    maxHeight: '400px',
    overflowY: 'auto'
  },
  logLine: (level) => {
    const colors = {
      CRIT: COLORS.accentRed,
      WARN: COLORS.accentAmber,
      INFO: COLORS.textSecondary,
      DEBUG: COLORS.textDim
    };
    return {
      fontFamily: '"JetBrains Mono", monospace',
      fontSize: '11px',
      lineHeight: '1.5',
      whiteSpace: 'nowrap'
    };
  },
  toggle: (enabled) => ({
    width: '44px',
    height: '22px',
    backgroundColor: enabled ? COLORS.accentCyan : COLORS.textDim,
    borderRadius: '11px',
    position: 'relative',
    cursor: 'pointer',
    transition: 'background-color 0.2s'
  }),
  toggleKnob: (enabled) => ({
    width: '18px',
    height: '18px',
    backgroundColor: COLORS.bgBase,
    borderRadius: '50%',
    position: 'absolute',
    top: '2px',
    left: enabled ? '24px' : '2px',
    transition: 'left 0.2s'
  }),
  filterPill: (active) => ({
    padding: '6px 14px',
    borderRadius: '20px',
    fontSize: '12px',
    cursor: 'pointer',
    backgroundColor: active ? COLORS.accentCyan : COLORS.bgCard,
    color: active ? COLORS.bgBase : COLORS.textSecondary,
    border: `1px solid ${active ? COLORS.accentCyan : COLORS.border}`,
    whiteSpace: 'nowrap'
  }),
  killChainStep: (active, completed) => {
    let bgColor = completed ? COLORS.accentGreen : COLORS.bgCard;
    let color = completed ? COLORS.bgBase : COLORS.textDim;
    if (active) { bgColor = COLORS.accentCyan; color = COLORS.bgBase; }
    return {
      flex: 1,
      padding: '8px 4px',
      backgroundColor: bgColor,
      color: color,
      fontSize: '9px',
      fontWeight: '600',
      textAlign: 'center',
      borderRadius: '2px',
      textTransform: 'uppercase'
    };
  },
  systemHealthPanel: {
    position: 'fixed',
    bottom: '16px',
    left: '236px',
    backgroundColor: COLORS.bgCard,
    border: '1px solid ' + COLORS.border,
    borderRadius: '4px',
    padding: '12px',
    minWidth: '200px',
    zIndex: 1000,
    boxShadow: '0 8px 32px rgba(0, 0, 0, 0.4)'
  },
  systemHealthRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    fontSize: '11px',
    marginBottom: '6px'
  },
  notificationBell: {
    position: 'relative',
    cursor: 'pointer',
    padding: '8px'
  },
  badgeCount: {
    position: 'absolute',
    top: '2px',
    right: '2px',
    backgroundColor: COLORS.accentRed,
    color: COLORS.textPrimary,
    fontSize: '9px',
    fontWeight: '700',
    minWidth: '16px',
    height: '16px',
    borderRadius: '8px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// DATA GENERATORS
// ─────────────────────────────────────────────────────────────────────────────
const generateInitialAlerts = (count = 50) => {
  return Array.from({ length: count }, (_, i) => ({
    id: `ALR-${String(i + 1).padStart(5, '0')}`,
    severity: randomChoice(SEVERITY_ORDER),
    type: randomChoice(ATTACK_TYPES),
    sourceIP: generateIP(),
    sourceCountry: randomChoice(COUNTRY_DATA),
    targetIP: generateIP(),
    targetPort: generatePort(),
    detectedAt: new Date(Date.now() - randomInt(0, 86400000)),
    status: randomChoice(['NEW', 'INVESTIGATING', 'RESOLVED', 'FALSE_POSITIVE']),
    assignedTo: randomChoice(['Unassigned', 'analyst1', 'analyst2', 'analyst3']),
    description: `Detected ${randomChoice(ATTACK_TYPES)} attempt from ${generateIP()}`,
    mitreTechnique: randomChoice(MITRE_TECHNIQUES),
    killChainPhase: randomInt(0, 6),
    affectedAssets: Array.from({ length: randomInt(1, 5) }, () => ({
      name: `SRV-${String(randomInt(1, 99)).padStart(2, '0')}`,
      ip: generateIP(),
      criticality: randomChoice(['Critical', 'High', 'Medium', 'Low'])
    })),
    relatedEvents: Array.from({ length: randomInt(2, 8) }, () => ({
      timestamp: new Date(Date.now() - randomInt(0, 3600000)),
      event: `Event: ${randomChoice(['Connection established', 'Packet anomaly', 'Signature match', 'Behavioral alert'])}`
    }))
  }));
};

const generateInitialIPs = (count = 25) => {
  return Array.from({ length: count }, () => ({
    ip: generateIP(),
    country: randomChoice(COUNTRY_DATA),
    attackCount: randomInt(1, 500),
    threatScore: randomInt(10, 100),
    status: randomChoice(['BLOCKED', 'MONITORING', 'WHITELISTED']),
    lastSeen: new Date()
  })).sort((a, b) => b.attackCount - a.attackCount);
};

const generateInitialRules = () => [
  { id: 'SID:1001234', name: 'ET EXPLOIT SQL Injection Attempt', protocol: 'TCP', category: 'Exploit', priority: 1, enabled: true, lastTriggered: new Date(Date.now() - 3600000), triggerCount: 1247, syntax: `alert tcp $EXTERNAL_NET any -> $HOME_NET $HTTP_PORTS (msg:"ET EXPLOIT SQL Injection Attempt"; flow:to_server,established; content:"UNION SELECT"; nocase; classtype:web-application-attack; sid:1001234;)` },
  { id: 'SID:1001235', name: 'ET MALWARE Cobalt Strike Beacon', protocol: 'TCP', category: 'Malware', priority: 1, enabled: true, lastTriggered: new Date(Date.now() - 7200000), triggerCount: 89, syntax: `alert tcp $HOME_NET any -> $EXTERNAL_NET any (msg:"ET MALWARE Cobalt Strike Beacon"; flow:to_server,established; content:"|00 00 BE EF|"; classtype:trojan-activity; sid:1001235;)` },
  { id: 'SID:1001236', name: 'ET SCAN Nmap Scripting Engine', protocol: 'TCP', category: 'Recon', priority: 3, enabled: true, lastTriggered: new Date(Date.now() - 1800000), triggerCount: 4521, syntax: `alert tcp $EXTERNAL_NET any -> $HOME_NET any (msg:"ET SCAN Nmap Scripting Engine"; flow:to_server,established; content:"Nmap SE"; classtype:attempted-recon; sid:1001236;)` },
  { id: 'SID:1001237', name: 'ET DOS Possible DDoS Amplifier', protocol: 'UDP', category: 'DoS', priority: 2, enabled: true, lastTriggered: new Date(Date.now() - 900000), triggerCount: 234, syntax: `alert udp $EXTERNAL_NET any -> $HOME_NET any (msg:"ET DOS Possible DDoS Amplifier"; content:"|FF FF FF FF|"; classtype:attempted-dos; sid:1001237;)` },
  { id: 'SID:1001238', name: 'ET POLICY Outbound DNS Tunneling', protocol: 'UDP', category: 'Exfiltration', priority: 2, enabled: true, lastTriggered: new Date(Date.now() - 4500000), triggerCount: 567, syntax: `alert udp $HOME_NET any -> any 53 (msg:"ET POLICY Outbound DNS Tunneling"; content:"|00 01 00 00 00 00 00|"; classtype:policy-violation; sid:1001238;)` },
  { id: 'SID:1001239', name: 'ET EXPLOIT Log4Shell JNDI', protocol: 'TCP', category: 'Exploit', priority: 1, enabled: true, lastTriggered: new Date(Date.now() - 600000), triggerCount: 2103, syntax: 'alert tcp $EXTERNAL_NET any -> $HOME_NET $HTTP_PORTS (msg:"ET EXPLOIT Log4Shell JNDI"; content:"${jndi:"; nocase; classtype:web-application-attack; sid:1001239;)' },
  { id: 'SID:1001240', name: 'ET TROJAN Ransomware C2 Callback', protocol: 'TCP', category: 'C2', priority: 1, enabled: false, lastTriggered: new Date(Date.now() - 86400000), triggerCount: 12, syntax: `alert tcp $HOME_NET any -> $EXTERNAL_NET any (msg:"ET TROJAN Ransomware C2"; flow:to_server,established; content:"POST"; content:"/gate.php"; classtype:trojan-activity; sid:1001240;)` },
  { id: 'SID:1001241', name: 'ET POLICY SSH Brute Force', protocol: 'TCP', category: 'Policy', priority: 2, enabled: true, lastTriggered: new Date(Date.now() - 300000), triggerCount: 8934, syntax: `alert tcp $EXTERNAL_NET any -> $HOME_NET 22 (msg:"ET POLICY SSH Brute Force"; flow:to_server,established; content:"SSH-"; depth:4; threshold:type threshold,track by_src,count 5,seconds 60; classtype:attempted-admin; sid:1001241;)` },
  { id: 'SID:1001242', name: 'ET WEB_SERVER XSS Attempt', protocol: 'TCP', category: 'Exploit', priority: 3, enabled: true, lastTriggered: new Date(Date.now() - 1200000), triggerCount: 3421, syntax: `alert tcp $EXTERNAL_NET any -> $HOME_NET $HTTP_PORTS (msg:"ET WEB_SERVER XSS Attempt"; flow:to_server,established; content:"<script"; nocase; classtype:web-application-attack; sid:1001242;)` },
  { id: 'SID:1001243', name: 'ET INFO ICMP Ping Sweep', protocol: 'ICMP', category: 'Recon', priority: 4, enabled: true, lastTriggered: new Date(Date.now() - 150000), triggerCount: 15672, syntax: `alert icmp $EXTERNAL_NET any -> $HOME_NET any (msg:"ET INFO ICMP Ping Sweep"; itype:8; threshold:type threshold,track by_src,count 10,seconds 10; classtype:attempted-recon; sid:1001243;)` }
];

const generatePacket = () => {
  const protocol = randomChoice(PROTOCOLS);
  const anomalyScore = Math.random() > 0.8 ? randomInt(50, 100) : randomInt(0, 50);
  return {
    id: generateId(),
    timestamp: new Date(),
    protocol,
    srcIP: generateIP(),
    srcPort: generatePort(),
    dstIP: generateIP(),
    dstPort: generatePort(),
    size: randomInt(64, 65535),
    ttl: randomInt(32, 128),
    flags: randomChoice(['SYN', 'ACK', 'SYN-ACK', 'FIN', 'RST', 'PSH', 'URG', '-']),
    anomalyScore,
    action: anomalyScore > 70 ? 'BLOCKED' : anomalyScore > 50 ? 'FLAGGED' : 'ALLOWED'
  };
};

const generateLogEntry = (source) => {
  const levels = ['CRIT', 'WARN', 'INFO', 'DEBUG'];
  const levelWeights = [0.05, 0.15, 0.60, 0.20];
  const level = levels.reduce((acc, l, i) => acc + (Math.random() < levelWeights[i] ? l : ''), '');

  const messages = {
    Firewall: [
      'Connection blocked from',
      'Rule match:',
      'Session established:',
      'NAT translation:',
      'Zone transition denied:'
    ],
    'IDS Engine': [
      'Signature match:',
      'Anomaly detected:',
      'Protocol violation:',
      'Payload inspection:',
      'Behavioral alert:'
    ],
    System: [
      'Service started:',
      'Memory threshold:',
      'Disk I/O spike:',
      'CPU utilization:',
      'Process spawned:'
    ],
    Auth: [
      'Authentication failed:',
      'Successful login:',
      'Password change:',
      'Account locked:',
      'Privilege escalation:'
    ],
    DNS: [
      'Query resolved:',
      'NXDOMAIN:',
      'Recursive query:',
      'Zone transfer:',
      'DNSSEC validation:'
    ],
    Proxy: [
      'URL categorized:',
      'SSL inspection:',
      'Bandwidth limit:',
      'Content filtered:',
      'Cache hit:'
    ]
  };

  const msg = randomChoice(messages[source] || messages.System);
  return {
    id: generateId(),
    level: level || 'INFO',
    timestamp: new Date(),
    source,
    message: msg + ' ' + generateIP() + ':' + generatePort()
  };
};

// ─────────────────────────────────────────────────────────────────────────────
// COMPONENTS
// ─────────────────────────────────────────────────────────────────────────────

// Toast Notification Component
const Toast = ({ toast, onDismiss }) => {
  const [progress, setProgress] = useState(100);

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress(p => {
        if (p <= 0) {
          clearInterval(interval);
          onDismiss(toast.id);
          return 0;
        }
        return p - 2;
      });
    }, 100);
    return () => clearInterval(interval);
  }, [toast.id, onDismiss]);

  const icons = {
    success: <Check size={18} style={{ color: COLORS.accentGreen }} />,
    error: <AlertTriangle size={18} style={{ color: COLORS.accentRed }} />,
    warning: <Info size={18} style={{ color: COLORS.accentAmber }} />,
    info: <Info size={18} style={{ color: COLORS.accentCyan }} />
  };

  return (
    <div style={styles.toast}>
      <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
        {icons[toast.type]}
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: '600', marginBottom: '4px' }}>{toast.title}</div>
          <div style={{ fontSize: '12px', color: COLORS.textSecondary }}>{toast.message}</div>
        </div>
        <button onClick={() => onDismiss(toast.id)} style={{ background: 'none', border: 'none', color: COLORS.textSecondary, cursor: 'pointer' }}>
          <X size={16} />
        </button>
      </div>
      <div style={styles.toastProgress}>
        <div style={{ height: '100%', width: progress + '%', backgroundColor: COLORS.accentCyan, transition: 'width 0.1s linear' }} />
      </div>
    </div>
  );
};

// Command Palette Component
const CommandPalette = ({ isOpen, onClose, onExecute }) => {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);

  const commands = useMemo(() => [
    { id: 'dashboard', label: 'Go to Dashboard', icon: <Activity size={16} />, action: () => onExecute('navigate', 'dashboard') },
    { id: 'traffic', label: 'Go to Live Traffic', icon: <Network size={16} />, action: () => onExecute('navigate', 'traffic') },
    { id: 'alerts', label: 'Go to Alerts', icon: <AlertTriangle size={16} />, action: () => onExecute('navigate', 'alerts') },
    { id: 'logs', label: 'Go to Forensics', icon: <FileText size={16} />, action: () => onExecute('navigate', 'forensics') },
    { id: 'rules', label: 'Go to Rules Engine', icon: <Settings size={16} />, action: () => onExecute('navigate', 'rules') },
    { id: 'block-ip', label: 'Block IP Address', icon: <Lock size={16} />, action: () => onExecute('action', 'block-ip') },
    { id: 'search-logs', label: 'Search Logs', icon: <Search size={16} />, action: () => onExecute('action', 'search-logs') },
    { id: 'export-alerts', label: 'Export Alerts', icon: <Download size={16} />, action: () => onExecute('action', 'export-alerts') },
    { id: 'clear-alerts', label: 'Clear Resolved Alerts', icon: <Trash2 size={16} />, action: () => onExecute('action', 'clear-alerts') },
    { id: 'system-health', label: 'View System Health', icon: <Activity size={16} />, action: () => onExecute('action', 'system-health') }
  ], [onExecute]);

  const filtered = commands.filter(c => c.label.toLowerCase().includes(query.toLowerCase()));

  useEffect(() => {
    if (!isOpen) {
      setQuery('');
      setSelectedIndex(0);
    }
  }, [isOpen]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (!isOpen) return;
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex(i => Math.min(i + 1, filtered.length - 1));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex(i => Math.max(i - 1, 0));
      } else if (e.key === 'Enter' && filtered.length > 0) {
        e.preventDefault();
        filtered[selectedIndex].action();
        onClose();
      } else if (e.key === 'Escape') {
        onClose();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, filtered, selectedIndex, onClose]);

  if (!isOpen) return null;

  return (
    <div style={styles.commandPalette}>
      <input
        style={styles.commandInput}
        placeholder="Type a command..."
        value={query}
        onChange={(e) => { setQuery(e.target.value); setSelectedIndex(0); }}
        autoFocus
      />
      <div style={styles.commandResults}>
        {filtered.map((cmd, i) => (
          <div
            key={cmd.id}
            style={styles.commandItem(i === selectedIndex)}
            onClick={() => { cmd.action(); onClose(); }}
          >
            <span style={{ color: COLORS.accentCyan }}>{cmd.icon}</span>
            <span>{cmd.label}</span>
          </div>
        ))}
        {filtered.length === 0 && (
          <div style={{ padding: '16px', color: COLORS.textSecondary, textAlign: 'center' }}>
            No commands found
          </div>
        )}
      </div>
    </div>
  );
};

// KPI Card Component
const KPICard = ({ label, value, delta, deltaValue, color, blink }) => (
  <div style={styles.kpiCard}>
    <div style={styles.kpiLabel}>{label}</div>
    <div style={{ ...styles.kpiValue, color: color || COLORS.textPrimary, animation: blink ? 'blink 1s infinite' : 'none' }}>
      {value}
    </div>
    {delta && (
      <div style={{ ...styles.kpiDelta, color: delta > 0 ? COLORS.accentRed : COLORS.accentGreen }}>
        {delta > 0 ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
        {Math.abs(delta)}% vs yesterday
      </div>
    )}
  </div>
);

// Dashboard View Component
const DashboardView = ({ alerts, ips, onBlockIP }) => {
  const [trafficData, setTrafficData] = useState([]);
  const [attackVectors] = useState([
    { name: 'SQL Injection', value: 34 },
    { name: 'Port Scanning', value: 28 },
    { name: 'Brute Force', value: 19 },
    { name: 'DDoS', value: 11 },
    { name: 'XSS', value: 5 },
    { name: 'Other', value: 3 }
  ]);

  useEffect(() => {
    const initialData = Array.from({ length: 30 }, (_, i) => ({
      time: (i * 2) + 's',
      total: randomInt(1000, 5000),
      suspicious: randomInt(50, 500)
    }));
    setTrafficData(initialData);

    const interval = setInterval(() => {
      setTrafficData(prev => {
        const newData = [...prev.slice(1), {
          time: String(Date.now()),
          total: randomInt(1000, 5000) + Math.sin(Date.now() / 1000) * 1000,
          suspicious: randomInt(50, 500) + (Math.random() > 0.8 ? randomInt(200, 800) : 0)
        }];
        return newData;
      });
    }, 2000);

    return () => clearInterval(interval);
  }, []);

  const criticalAlerts = alerts.filter(a => a.severity === 'CRITICAL').slice(0, 8);
  const topIPs = ips.slice(0, 10);
  const geoData = COUNTRY_DATA.slice(0, 5).map(c => ({
    ...c,
    count: randomInt(100, 2000)
  }));

  return (
    <div>
      {/* Row 1 - KPI Cards */}
      <div style={styles.kpiGrid}>
        <KPICard label="Total Alerts Today" value="1,247" delta={18} color={COLORS.textPrimary} />
        <KPICard label="Critical Threats" value="23" delta={12} color={COLORS.accentRed} blink />
        <KPICard label="Blocked IPs" value="4,891" delta={5} color={COLORS.accentCyan} />
        <KPICard label="Packets Analyzed" value="2.4B" delta={22} color={COLORS.accentGreen} />
        <KPICard label="False Positive Rate" value="3.2%" delta={-8} color={COLORS.accentAmber} />
        <KPICard label="Mean Time to Detect" value="00:04:12" delta={-15} color={COLORS.accentCyan} />
      </div>

      {/* Row 2 - Charts */}
      <div style={styles.twoPanel}>
        <div style={styles.card}>
          <div style={styles.cardHeader}>
            <div style={styles.cardTitle}>
              <Activity size={18} style={{ color: COLORS.accentCyan }} />
              Live Threat Activity
            </div>
            <div style={{ display: 'flex', gap: '8px', fontSize: '11px' }}>
              <span style={{ color: COLORS.accentCyan }}>● Total Traffic</span>
              <span style={{ color: COLORS.accentRed }}>● Suspicious</span>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={trafficData}>
              <CartesianGrid stroke={COLORS.border} strokeDasharray="3 3" />
              <XAxis dataKey="time" hide />
              <YAxis stroke={COLORS.textSecondary} fontSize={11} />
              <Tooltip
                contentStyle={{ backgroundColor: COLORS.bgCard, border: '1px solid ' + COLORS.border, fontSize: '11px' }}
                labelStyle={{ color: COLORS.textSecondary }}
              />
              <Line type="monotone" dataKey="total" stroke={COLORS.accentCyan} strokeWidth={1.5} dot={false} animationDuration={500} />
              <Line type="monotone" dataKey="suspicious" stroke={COLORS.accentRed} strokeWidth={2.5} dot={false} animationDuration={500} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div style={styles.card}>
          <div style={styles.cardHeader}>
            <div style={styles.cardTitle}>
              <Target size={18} style={{ color: COLORS.accentRed }} />
              Top Attack Vectors
            </div>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={attackVectors} layout="horizontal">
              <CartesianGrid stroke={COLORS.border} strokeDasharray="3 3" />
              <XAxis type="number" stroke={COLORS.textSecondary} fontSize={11} />
              <YAxis dataKey="name" type="category" stroke={COLORS.textSecondary} fontSize={10} width={100} />
              <Tooltip
                contentStyle={{ backgroundColor: COLORS.bgCard, border: '1px solid ' + COLORS.border, fontSize: '11px' }}
              />
              <Bar dataKey="value" fill={`url!(colorGradient)`} animationDuration={800}>
                {attackVectors.map((entry, index) => (
                  <cell key={`cell-${index}`} fill={index < 2 ? COLORS.accentRed : index < 4 ? COLORS.accentAmber : COLORS.accentCyan} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Row 3 - Three Panel */}
      <div style={styles.threePanel}>
        {/* Geographic Threat Map */}
        <div style={styles.card}>
          <div style={styles.cardHeader}>
            <div style={styles.cardTitle}>
              <Globe size={18} style={{ color: COLORS.accentCyan }} />
              Geographic Threat Map
            </div>
          </div>
          <div style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: '11px' }}>
            {geoData.map((country, i) => (
              <div key={country.code} style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
                <span style={{ fontSize: '16px' }}>{country.flag}</span>
                <span style={{ flex: 1 }}>{country.name}</span>
                <div style={{ width: '100px', height: '6px', backgroundColor: COLORS.bgPanel, borderRadius: '3px', overflow: 'hidden' }}>
                  <div
                    style={{
                      height: '100%',
                      width: ((country.count / 2000) * 100) + '%',
                      backgroundColor: COLORS.accentRed,
                      animation: 'pulse 1s infinite'
                    }}
                  />
                </div>
                <span style={{ color: COLORS.accentRed, minWidth: '40px', textAlign: 'right' }}>{country.count}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Critical Alerts Feed */}
        <div style={styles.card}>
          <div style={styles.cardHeader}>
            <div style={styles.cardTitle}>
              <AlertTriangle size={18} style={{ color: COLORS.accentRed }} />
              Recent Critical Alerts
            </div>
          </div>
          <div style={{ maxHeight: '250px', overflowY: 'auto' }}>
            {criticalAlerts.map((alert) => (
              <div
                key={alert.id}
                style={{
                  padding: '8px 0',
                  borderBottom: '1px solid ' + COLORS.border,
                  animation: 'fadeIn 0.3s ease'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                  <span style={styles.badge(alert.severity)}>{alert.severity}</span>
                  <span style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: '10px', color: COLORS.textSecondary }}>
                    {formatTimeShort(alert.detectedAt)}
                  </span>
                </div>
                <div style={{ fontSize: '12px', marginBottom: '4px' }}>{alert.type}</div>
                <div style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: '10px', color: COLORS.textSecondary }}>
                  {alert.sourceIP} → {alert.targetIP}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Top Offending IPs */}
        <div style={styles.card}>
          <div style={styles.cardHeader}>
            <div style={styles.cardTitle}>
              <Target size={18} style={{ color: COLORS.accentRed }} />
              Top Offending IPs
            </div>
          </div>
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>IP Address</th>
                <th style={styles.th}>Score</th>
                <th style={styles.th}>Status</th>
                <th style={styles.th}>Action</th>
              </tr>
            </thead>
            <tbody>
              {topIPs.slice(0, 6).map((ip) => (
                <tr key={ip.ip}>
                  <td style={{ ...styles.td, ...styles.monospace }}>
                    <span style={{ color: ip.status === 'BLOCKED' ? COLORS.accentRed : COLORS.textPrimary }}>
                      {ip.country.flag} {ip.ip}
                    </span>
                  </td>
                  <td style={styles.td}>
                    <span style={{
                      color: ip.threatScore > 70 ? COLORS.accentRed : ip.threatScore > 40 ? COLORS.accentAmber : COLORS.accentGreen
                    }}>
                      {ip.threatScore}
                    </span>
                  </td>
                  <td style={styles.td}>
                    <span style={styles.badge(ip.status)}>{ip.status}</span>
                  </td>
                  <td style={styles.td}>
                    <button
                      onClick={() => onBlockIP(ip.ip)}
                      style={{
                        ...styles.button(ip.status === 'BLOCKED' ? 'ghost' : 'danger'),
                        padding: '4px 8px',
                        fontSize: '10px'
                      }}
                    >
                      {ip.status === 'BLOCKED' ? <Unlock size={12} /> : <Lock size={12} />}
                      {ip.status === 'BLOCKED' ? 'Unblock' : 'Block'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

// Live Traffic Monitor Component
const TrafficMonitorView = () => {
  const [packets, setPackets] = useState([]);
  const [paused, setPaused] = useState(false);
  const [filter, setFilter] = useState('');
  const [protocolFilter, setProtocolFilter] = useState('ALL');
  const [anomaliesOnly, setAnomaliesOnly] = useState(false);
  const [metrics, setMetrics] = useState({
    pps: 124500,
    bwIn: 2.4,
    bwOut: 0.89,
    connections: 12847
  });

  useEffect(() => {
    const initialPackets = Array.from({ length: 30 }, generatePacket);
    setPackets(initialPackets);

    if (!paused) {
      const interval = setInterval(() => {
        setPackets(prev => {
          const newPacket = generatePacket();
          const updated = [newPacket, ...prev.slice(0, 49)];
          return updated;
        });
        setMetrics(prev => ({
          pps: prev.pps + randomInt(-5000, 5000),
          bwIn: Math.max(0, prev.bwIn + (Math.random() - 0.5) * 0.2),
          bwOut: Math.max(0, prev.bwOut + (Math.random() - 0.5) * 0.1),
          connections: prev.connections + randomInt(-100, 100)
        }));
      }, 200);
      return () => clearInterval(interval);
    }
  }, [paused]);

  const filteredPackets = packets.filter(p => {
    if (anomaliesOnly && p.anomalyScore < 50) return false;
    if (protocolFilter !== 'ALL' && p.protocol !== protocolFilter) return false;
    if (filter && !p.srcIP.includes(filter) && !p.dstIP.includes(filter)) return false;
    return true;
  });

  const protocolDist = PROTOCOLS.map(p => ({
    name: p,
    value: packets.filter(pkt => pkt.protocol === p).length
  }));

  const exportCSV = () => {
    const headers = ['Timestamp', 'Protocol', 'Source', 'Destination', 'Size', 'TTL', 'Flags', 'AnomalyScore', 'Action'];
    const csv = [headers.join(','), ...filteredPackets.map(p =>
      [formatTimeShort(p.timestamp), p.protocol, p.srcIP + ':' + p.srcPort, p.dstIP + ':' + p.dstPort, p.size, p.ttl, p.flags, p.anomalyScore, p.action].join(',')
    )].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `packet-capture-${Date.now()}.csv`;
    a.click();
  };

  return (
    <div>
      {/* Metrics Bar */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px', marginBottom: '16px' }}>
        {[
          { label: 'Packets/sec', value: metrics.pps.toLocaleString(), unit: 'pps', color: COLORS.accentCyan },
          { label: 'Bandwidth In', value: metrics.bwIn.toFixed(2), unit: 'Gbps', color: COLORS.accentGreen },
          { label: 'Bandwidth Out', value: metrics.bwOut.toFixed(2), unit: 'Gbps', color: COLORS.accentAmber },
          { label: 'Active Connections', value: metrics.connections.toLocaleString(), unit: '', color: COLORS.textPrimary }
        ].map((m, i) => (
          <div key={i} style={styles.card}>
            <div style={styles.kpiLabel}>{m.label}</div>
            <div style={{ ...styles.kpiValue, fontSize: '20px', color: m.color }}>
              {m.value} <span style={{ fontSize: '12px', color: COLORS.textSecondary }}>{m.unit}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Protocol Distribution */}
      <div style={styles.card}>
        <div style={styles.cardHeader}>
          <div style={styles.cardTitle}>
            <BarChart3 size={18} style={{ color: COLORS.accentCyan }} />
            Protocol Distribution
          </div>
        </div>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          {PROTOCOLS.map((proto, i) => {
            const count = packets.filter(p => p.protocol === proto).length;
            const colors = [COLORS.accentCyan, COLORS.accentGreen, COLORS.accentAmber, COLORS.accentRed, '#9333ea', '#0096FF', '#FF8C00', '#00FF87', '#6B7280'];
            return (
              <div key={proto} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <div style={{ width: '12px', height: '12px', backgroundColor: colors[i % colors.length], borderRadius: '2px' }} />
                <span style={{ fontSize: '11px' }}>{proto}: {count}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Packet Feed */}
      <div style={{ ...styles.card, marginTop: '16px' }}>
        <div style={styles.cardHeader}>
          <div style={styles.cardTitle}>
            <Terminal size={18} style={{ color: COLORS.accentCyan }} />
            Live Packet Feed
          </div>
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            <input
              style={{ ...styles.input, padding: '6px 10px', fontSize: '11px', width: '150px' }}
              placeholder="Filter by IP..."
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            />
            <select style={styles.select} value={protocolFilter} onChange={(e) => setProtocolFilter(e.target.value)}>
              <option value="ALL">All Protocols</option>
              {PROTOCOLS.map(p => <option key={p} value={p}>{p}</option>)}
            </select>
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={anomaliesOnly}
                onChange={(e) => setAnomaliesOnly(e.target.checked)}
                style={{ accentColor: COLORS.accentRed }}
              />
              Anomalies Only
            </label>
            <button style={styles.button('ghost')} onClick={() => setPackets([])}>
              <Trash2 size={14} /> Clear
            </button>
            <button style={styles.button('primary')} onClick={exportCSV}>
              <Download size={14} /> Export
            </button>
            <button style={styles.button('ghost')} onClick={() => setPaused(!paused)}>
              {paused ? <Play size={14} /> : <Pause size={14} />} {paused ? 'Resume' : 'Pause'}
            </button>
          </div>
        </div>
        <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>Timestamp</th>
                <th style={styles.th}>Proto</th>
                <th style={styles.th}>Source</th>
                <th style={styles.th}></th>
                <th style={styles.th}>Destination</th>
                <th style={styles.th}>Size</th>
                <th style={styles.th}>TTL</th>
                <th style={styles.th}>Flags</th>
                <th style={styles.th}>Score</th>
                <th style={styles.th}>Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredPackets.map((pkt) => (
                <tr
                  key={pkt.id}
                  style={{
                    backgroundColor: pkt.anomalyScore > 70 ? 'rgba(255, 45, 85, 0.1)' : pkt.anomalyScore > 50 ? 'rgba(255, 184, 0, 0.1)' : 'transparent'
                  }}
                >
                  <td style={{ ...styles.td, ...styles.monospace, color: COLORS.accentCyan }}>
                    {formatTimeShort(pkt.timestamp)}
                  </td>
                  <td style={styles.td}>{pkt.protocol}</td>
                  <td style={{ ...styles.td, ...styles.monospace }}>{pkt.srcIP}:{pkt.srcPort}</td>
                  <td style={{ ...styles.td, color: COLORS.textSecondary }}>→</td>
                  <td style={{ ...styles.td, ...styles.monospace }}>{pkt.dstIP}:{pkt.dstPort}</td>
                  <td style={styles.td}>{formatBytes(pkt.size)}</td>
                  <td style={styles.td}>{pkt.ttl}</td>
                  <td style={styles.td}>{pkt.flags}</td>
                  <td style={styles.td}>
                    <span style={{
                      color: pkt.anomalyScore > 70 ? COLORS.accentRed : pkt.anomalyScore > 50 ? COLORS.accentAmber : COLORS.textSecondary
                    }}>
                      {pkt.anomalyScore}
                    </span>
                  </td>
                  <td style={styles.td}>
                    <span style={{
                      ...styles.badge(pkt.action === 'BLOCKED' ? 'CRITICAL' : pkt.action === 'FLAGGED' ? 'MEDIUM' : 'INFO'),
                      fontSize: '9px'
                    }}>
                      {pkt.action}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

// Alert Management Component
const AlertManagementView = ({ alerts, setAlerts, onToast }) => {
  const [filter, setFilter] = useState('ALL');
  const [search, setSearch] = useState('');
  const [expandedId, setExpandedId] = useState(null);
  const [selected, setSelected] = useState([]);

  const filteredAlerts = alerts.filter(a => {
    if (filter !== 'ALL' && a.severity !== filter && !(filter === 'RESOLVED' && a.status === 'RESOLVED')) return false;
    if (search && !a.type.toLowerCase().includes(search.toLowerCase()) && !a.sourceIP.includes(search)) return false;
    return true;
  });

  const updateAlert = (id, updates) => {
    setAlerts(prev => prev.map(a => a.id === id ? { ...a, ...updates } : a));
  };

  const bulkAction = (action) => {
    setAlerts(prev => prev.map(a => {
      if (selected.includes(a.id)) {
        if (action === 'resolve') return { ...a, status: 'RESOLVED' };
        if (action === 'assign') return { ...a, assignedTo: 'analyst1' };
      }
      return a;
    }));
    onToast({ type: 'success', title: 'Bulk Action Complete', message: selected.length + ' alerts updated' });
    setSelected([]);
  };

  const toggleSelect = (id) => {
    setSelected(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  };

  return (
    <div>
      {/* Filter Bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <div style={{ display: 'flex', gap: '8px' }}>
          {['ALL', 'CRITICAL', 'HIGH', 'MEDIUM', 'LOW', 'RESOLVED'].map(f => (
            <button
              key={f}
              style={styles.filterPill(filter === f)}
              onClick={() => setFilter(f)}
            >
              {f}
            </button>
          ))}
        </div>
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          <input
            style={{ ...styles.input, width: '200px' }}
            placeholder="Search alerts..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {selected.length > 0 && (
            <>
              <button style={styles.button('success')} onClick={() => bulkAction('resolve')}>
                <Check size={14} /> Resolve ({selected.length})
              </button>
              <button style={styles.button('primary')} onClick={() => bulkAction('assign')}>
                Assign ({selected.length})
              </button>
            </>
          )}
        </div>
      </div>

      {/* Alert Table */}
      <div style={styles.card}>
        <table style={styles.table}>
          <thead>
            <tr>
              <th style={{ ...styles.th, width: '30px' }}>
                <input
                  type="checkbox"
                  onChange={(e) => setSelected(e.target.checked ? filteredAlerts.map(a => a.id) : [])}
                  checked={selected.length === filteredAlerts.length && filteredAlerts.length > 0}
                />
              </th>
              <th style={styles.th}>ID</th>
              <th style={styles.th}>Severity</th>
              <th style={styles.th}>Type</th>
              <th style={styles.th}>Source</th>
              <th style={styles.th}>Target</th>
              <th style={styles.th}>Detected</th>
              <th style={styles.th}>Status</th>
              <th style={styles.th}>Assigned</th>
              <th style={styles.th}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredAlerts.map((alert) => (
              <React.Fragment key={alert.id}>
                <tr
                  style={{ cursor: 'pointer' }}
                  onClick={() => setExpandedId(expandedId === alert.id ? null : alert.id)}
                >
                  <td style={styles.td} onClick={(e) => e.stopPropagation()}>
                    <input
                      type="checkbox"
                      checked={selected.includes(alert.id)}
                      onChange={() => toggleSelect(alert.id)}
                    />
                  </td>
                  <td style={{ ...styles.td, fontFamily: '"JetBrains Mono", monospace' }}>{alert.id}</td>
                  <td style={styles.td}><span style={styles.badge(alert.severity)}>{alert.severity}</span></td>
                  <td style={styles.td}>{alert.type}</td>
                  <td style={{ ...styles.td, ...styles.monospace }}>{alert.sourceIP}</td>
                  <td style={{ ...styles.td, ...styles.monospace }}>{alert.targetIP}</td>
                  <td style={styles.td}>{formatTimeShort(alert.detectedAt)}</td>
                  <td style={styles.td}>
                    <span style={{ ...styles.badge(alert.status), display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                      {alert.status === 'NEW' && <span style={{ width: '6px', height: '6px', backgroundColor: COLORS.accentRed, borderRadius: '50%', animation: 'blink 1s infinite' }} />}
                      {alert.status}
                    </span>
                  </td>
                  <td style={styles.td}>{alert.assignedTo}</td>
                  <td style={styles.td}>
                    <button
                      style={{ background: 'none', border: 'none', color: COLORS.textSecondary, cursor: 'pointer' }}
                      onClick={(e) => { e.stopPropagation(); updateAlert(alert.id, { status: 'RESOLVED' }); onToast({ type: 'success', title: 'Alert Resolved', message: alert.id }); }}
                    >
                      <Check size={14} />
                    </button>
                  </td>
                </tr>
                {expandedId === alert.id && (
                  <tr>
                    <td colSpan={10} style={{ padding: '16px', backgroundColor: 'rgba(0, 229, 255, 0.03)' }}>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
                        <div>
                          <h4 style={{ marginBottom: '12px', color: COLORS.accentCyan }}>Alert Details</h4>
                          <p style={{ marginBottom: '8px', fontSize: '13px' }}>{alert.description}</p>
                          <div style={{ marginBottom: '12px' }}>
                            <span style={{ fontSize: '11px', color: COLORS.textSecondary }}>MITRE ATT&CK: </span>
                            <span style={{ fontSize: '12px' }}>{alert.mitreTechnique.id} - {alert.mitreTechnique.name}</span>
                          </div>
                          <div style={{ marginBottom: '12px' }}>
                            <span style={{ fontSize: '11px', color: COLORS.textSecondary }}>Affected Assets:</span>
                            <ul style={{ margin: '4px 0', paddingLeft: '20px', fontSize: '12px' }}>
                              {alert.affectedAssets.map((asset, i) => (
                                <li key={i}>{asset.name} ({asset.ip}) - <span style={{ color: asset.criticality === 'Critical' ? COLORS.accentRed : COLORS.textSecondary }}>{asset.criticality}</span></li>
                              ))}
                            </ul>
                          </div>
                        </div>
                        <div>
                          <h4 style={{ marginBottom: '12px', color: COLORS.accentCyan }}>Kill Chain Phase</h4>
                          <div style={{ display: 'flex', gap: '2px', marginBottom: '16px' }}>
                            {KILL_CHAIN_PHASES.map((phase, i) => (
                              <div
                                key={phase}
                                style={styles.killChainStep(i === alert.killChainPhase, i < alert.killChainPhase)}
                              >
                                {phase.split(' ')[0]}
                              </div>
                            ))}
                          </div>
                          <h4 style={{ marginBottom: '8px', color: COLORS.accentCyan }}>Remediation</h4>
                          <ol style={{ fontSize: '12px', paddingLeft: '20px', color: COLORS.textSecondary }}>
                            <li>Isolate affected systems</li>
                            <li>Block source IP at firewall</li>
                            <li>Capture forensic evidence</li>
                            <li>Review related logs</li>
                            <li>Update detection rules</li>
                          </ol>
                        </div>
                      </div>
                      <div style={{ display: 'flex', gap: '8px', marginTop: '16px', paddingTop: '16px', borderTop: '1px solid ' + COLORS.border }}>
                        <button style={styles.button('primary')} onClick={() => updateAlert(alert.id, { assignedTo: 'analyst1', status: 'INVESTIGATING' })}>
                          Assign to Me
                        </button>
                        <button style={styles.button('success')} onClick={() => { updateAlert(alert.id, { status: 'RESOLVED' }); onToast({ type: 'success', title: 'Alert Resolved', message: alert.id }); }}>
                          Mark Resolved
                        </button>
                        <button style={styles.button('ghost')} onClick={() => updateAlert(alert.id, { status: 'FALSE_POSITIVE' })}>
                          Mark False Positive
                        </button>
                      </div>
                    </td>
                  </tr>
                )}
              </React.Fragment>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// Forensics & Logs Component
const ForensicsView = () => {
  const [source, setSource] = useState('IDS Engine');
  const [logs, setLogs] = useState([]);
  const [scrollLock, setScrollLock] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [levels, setLevels] = useState({ CRIT: true, WARN: true, INFO: true, DEBUG: false });
  const [maxLines, setMaxLines] = useState(500);
  const logsEndRef = useRef(null);

  useEffect(() => {
    const initialLogs = Array.from({ length: 50 }, () => generateLogEntry(source));
    setLogs(initialLogs);

    const interval = setInterval(() => {
      setLogs(prev => {
        const newLogs = [...prev, generateLogEntry(source), generateLogEntry(source)];
        return newLogs.slice(-maxLines);
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [source, maxLines]);

  useEffect(() => {
    if (!scrollLock && logsEndRef.current) {
      logsEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [logs, scrollLock]);

  const filteredLogs = logs.filter(log => {
    if (!levels[log.level]) return false;
    if (searchTerm && !log.message.toLowerCase().includes(searchTerm.toLowerCase())) return false;
    return true;
  });

  const highlightText = (text) => {
    if (!searchTerm) return text;
    const parts = text.split(new RegExp(`(${searchTerm})`, 'gi'));
    return parts.map((part, i) =>
      part.toLowerCase() === searchTerm.toLowerCase()
        ? <mark key={i} style={{ backgroundColor: COLORS.accentAmber, color: COLORS.bgBase }}>{part}</mark>
        : part
    );
  };

  const logStats = useMemo(() => {
    const hours = Array.from({ length: 24 }, (_, i) => ({ hour: i, CRIT: 0, WARN: 0, INFO: 0 }));
    logs.forEach(log => {
      const hour = log.timestamp.getHours();
      if (hours[hour] && log.level !== 'DEBUG') hours[hour][log.level]++;
    });
    return hours;
  }, [logs]);

  return (
    <div>
      {/* Source Tabs */}
      <div style={{ display: 'flex', gap: '4px', marginBottom: '16px' }}>
        {['Firewall', 'IDS Engine', 'System', 'Auth', 'DNS', 'Proxy'].map(s => (
          <button
            key={s}
            style={{
              ...styles.filterPill(source === s),
              borderRadius: '2px'
            }}
            onClick={() => { setSource(s); setLogs([]); }}
          >
            {s}
          </button>
        ))}
      </div>

      {/* Controls */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          {Object.entries(levels).map(([level, enabled]) => (
            <label key={level} style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={enabled}
                onChange={(e) => setLevels(prev => ({ ...prev, [level]: e.target.checked }))}
                style={{ accentColor: level === 'CRIT' ? COLORS.accentRed : level === 'WARN' ? COLORS.accentAmber : COLORS.textSecondary }}
              />
              <span style={{ color: level === 'CRIT' ? COLORS.accentRed : level === 'WARN' ? COLORS.accentAmber : COLORS.textSecondary }}>
                [{level}]
              </span>
            </label>
          ))}
        </div>
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          <select style={styles.select} value={maxLines} onChange={(e) => setMaxLines(Number(e.target.value))}>
            <option value={100}>Last 100</option>
            <option value={500}>Last 500</option>
            <option value={1000}>Last 1000</option>
          </select>
          <button style={styles.button('ghost')} onClick={() => setScrollLock(!scrollLock)}>
            {scrollLock ? <Play size={14} /> : <Pause size={14} />} {scrollLock ? 'Unlock' : 'Lock'}
          </button>
        </div>
      </div>

      {/* Search Bar */}
      <div style={{ position: 'relative', marginBottom: '12px' }}>
        <Search size={14} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: COLORS.textSecondary }} />
        <input
          style={{ ...styles.input, width: '100%', paddingLeft: '36px' }}
          placeholder="Search logs (Ctrl+F)..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {/* Log Viewer */}
      <div style={styles.terminal}>
        {filteredLogs.map((log) => (
          <div key={log.id} style={styles.logLine(log.level)}>
            <span style={{ color: log.level === 'CRIT' ? COLORS.accentRed : log.level === 'WARN' ? COLORS.accentAmber : COLORS.textDim }}>
              [{log.level}]
            </span>
            {' '}
            <span style={{ color: COLORS.accentCyan }}>{formatTimeShort(log.timestamp)}</span>
            {' '}
            <span style={{ color: COLORS.textSecondary }}>[{log.source}]</span>
            {' '}
            <span style={{ color: COLORS.textPrimary }}>{highlightText(log.message)}</span>
          </div>
        ))}
        <div ref={logsEndRef} />
      </div>

      {/* Log Statistics */}
      <div style={{ ...styles.card, marginTop: '16px' }}>
        <div style={styles.cardHeader}>
          <div style={styles.cardTitle}>
            <BarChart3 size={18} style={{ color: COLORS.accentCyan }} />
            Log Volume (24h)
          </div>
        </div>
        <ResponsiveContainer width="100%" height={100}>
          <BarChart data={logStats.filter((_, i) => i % 2 === 0)}>
            <CartesianGrid stroke={COLORS.border} strokeDasharray="3 3" />
            <XAxis dataKey="hour" stroke={COLORS.textSecondary} fontSize={10} />
            <YAxis stroke={COLORS.textSecondary} fontSize={10} />
            <Tooltip contentStyle={{ backgroundColor: COLORS.bgCard, border: '1px solid ' + COLORS.border, fontSize: '11px' }} />
            <Bar dataKey="CRIT" stackId="a" fill={COLORS.accentRed} />
            <Bar dataKey="WARN" stackId="a" fill={COLORS.accentAmber} />
            <Bar dataKey="INFO" stackId="a" fill={COLORS.textSecondary} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

// Rules Engine Component
const RulesEngineView = ({ rules, setRules, onToast }) => {
  const [showAddForm, setShowAddForm] = useState(false);
  const [testModal, setTestModal] = useState(false);
  const [testInput, setTestInput] = useState('');
  const [newRule, setNewRule] = useState({
    name: '',
    syntax: '',
    priority: 3,
    category: 'Policy',
    enabled: true
  });

  const toggleRule = (id) => {
    setRules(prev => prev.map(r => r.id === id ? { ...r, enabled: !r.enabled } : r));
  };

  const deleteRule = (id) => {
    setRules(prev => prev.filter(r => r.id !== id));
    onToast({ type: 'warning', title: 'Rule Deleted', message: id });
  };

  const addRule = () => {
    const rule = {
      id: `SID:${1001244 + rules.length}`,
      ...newRule,
      protocol: 'TCP',
      lastTriggered: new Date(),
      triggerCount: 0
    };
    setRules(prev => [...prev, rule]);
    setShowAddForm(false);
    setNewRule({ name: '', syntax: '', priority: 3, category: 'Policy', enabled: true });
    onToast({ type: 'success', title: 'Rule Created', message: rule.id });
  };

  const testRule = () => {
    const match = testInput.toLowerCase().includes('union') || testInput.toLowerCase().includes('select') || testInput.includes('<script');
    onToast({
      type: match ? 'success' : 'info',
      title: match ? 'RULE MATCH' : 'NO MATCH',
      message: match ? 'Sample data triggered the rule' : 'No signature match found'
    });
    setTestModal(false);
    setTestInput('');
  };

  return (
    <div>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button style={styles.button('primary')} onClick={() => setShowAddForm(!showAddForm)}>
            Add New Rule
          </button>
          <button style={styles.button('ghost')} onClick={() => setTestModal(true)}>
            Test Rule
          </button>
        </div>
      </div>

      {/* Add Rule Form */}
      {showAddForm && (
        <div style={{ ...styles.card, marginBottom: '16px' }}>
          <div style={styles.cardHeader}>
            <div style={styles.cardTitle}>Create New Detection Rule</div>
          </div>
          <div style={{ display: 'grid', gap: '12px' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '6px', fontSize: '12px', color: COLORS.textSecondary }}>Rule Name</label>
              <input
                style={{ ...styles.input, width: '100%' }}
                value={newRule.name}
                onChange={(e) => setNewRule(prev => ({ ...prev, name: e.target.value }))}
                placeholder="ET EXPLOIT Custom Detection Rule"
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '6px', fontSize: '12px', color: COLORS.textSecondary }}>Rule Syntax (Snort/Suricata)</label>
              <textarea
                style={{ ...styles.input, width: '100%', minHeight: '120px', fontFamily: '"JetBrains Mono", monospace', resize: 'vertical' }}
                value={newRule.syntax}
                onChange={(e) => setNewRule(prev => ({ ...prev, syntax: e.target.value }))}
                placeholder='alert tcp $EXTERNAL_NET any -> $HOME_NET $HTTP_PORTS (msg:"..."; content:"..."; classtype:...; sid:xxxxxxx;)'
              />
            </div>
            <div style={{ display: 'flex', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '6px', fontSize: '12px', color: COLORS.textSecondary }}>Priority</label>
                <select
                  style={styles.select}
                  value={newRule.priority}
                  onChange={(e) => setNewRule(prev => ({ ...prev, priority: Number(e.target.value) }))}
                >
                  {[1, 2, 3, 4, 5].map(p => <option key={p} value={p}>{p} - {['Critical', 'High', 'Medium', 'Low', 'Info'][p - 1]}</option>)}
                </select>
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '6px', fontSize: '12px', color: COLORS.textSecondary }}>Category</label>
                <select
                  style={styles.select}
                  value={newRule.category}
                  onChange={(e) => setNewRule(prev => ({ ...prev, category: e.target.value }))}
                >
                  {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '24px' }}>
                <input
                  type="checkbox"
                  id="enableRule"
                  checked={newRule.enabled}
                  onChange={(e) => setNewRule(prev => ({ ...prev, enabled: e.target.checked }))}
                />
                <label htmlFor="enableRule" style={{ fontSize: '12px' }}>Enable Immediately</label>
              </div>
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button style={styles.button('success')} onClick={addRule}>Save Rule</button>
              <button style={styles.button('ghost')} onClick={() => setShowAddForm(false)}>Cancel</button>
            </div>
          </div>
        </div>
      )}

      {/* Rules Table */}
      <div style={styles.card}>
        <table style={styles.table}>
          <thead>
            <tr>
              <th style={styles.th}>Rule ID</th>
              <th style={styles.th}>Name</th>
              <th style={styles.th}>Protocol</th>
              <th style={styles.th}>Category</th>
              <th style={styles.th}>Priority</th>
              <th style={styles.th}>Enabled</th>
              <th style={styles.th}>Last Triggered</th>
              <th style={styles.th}>Triggers</th>
              <th style={styles.th}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {rules.map((rule) => (
              <tr key={rule.id}>
                <td style={{ ...styles.td, ...styles.monospace }}>{rule.id}</td>
                <td style={styles.td}>{rule.name}</td>
                <td style={styles.td}>{rule.protocol}</td>
                <td style={styles.td}>
                  <span style={{
                    ...styles.badge(rule.category === 'Malware' || rule.category === 'Exploit' ? 'CRITICAL' : rule.category === 'C2' || rule.category === 'Exfiltration' ? 'HIGH' : 'MEDIUM'),
                    fontSize: '10px'
                  }}>
                    {rule.category}
                  </span>
                </td>
                <td style={styles.td}>
                  <span style={{
                    color: rule.priority === 1 ? COLORS.accentRed : rule.priority === 2 ? COLORS.accentAmber : COLORS.textSecondary
                  }}>
                    {rule.priority}
                  </span>
                </td>
                <td style={styles.td}>
                  <div
                    style={styles.toggle(rule.enabled)}
                    onClick={() => toggleRule(rule.id)}
                  >
                    <div style={styles.toggleKnob(rule.enabled)} />
                  </div>
                </td>
                <td style={{ ...styles.td, ...styles.monospace, color: COLORS.textSecondary }}>
                  {formatTimeShort(rule.lastTriggered)}
                </td>
                <td style={styles.td}>
                  <span style={{ fontFamily: '"JetBrains Mono", monospace' }}>{rule.triggerCount.toLocaleString()}</span>
                </td>
                <td style={styles.td}>
                  <div style={{ display: 'flex', gap: '4px' }}>
                    <button
                      style={{ background: 'none', border: 'none', color: COLORS.accentCyan, cursor: 'pointer', padding: '4px' }}
                      title="Edit"
                    >
                      <Eye size={14} />
                    </button>
                    <button
                      style={{ background: 'none', border: 'none', color: COLORS.accentRed, cursor: 'pointer', padding: '4px' }}
                      onClick={() => deleteRule(rule.id)}
                      title="Delete"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Test Rule Modal */}
      {testModal && (
        <div style={{
          position: 'fixed',
          top: 0, left: 0, right: 0, bottom: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.7)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 10000
        }}>
          <div style={{ ...styles.card, width: '500px' }}>
            <div style={styles.cardHeader}>
              <div style={styles.cardTitle}>Test Detection Rule</div>
              <button style={{ background: 'none', border: 'none', color: COLORS.textSecondary, cursor: 'pointer' }} onClick={() => setTestModal(false)}>
                <X size={18} />
              </button>
            </div>
            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', marginBottom: '6px', fontSize: '12px', color: COLORS.textSecondary }}>
                Paste sample packet data or payload
              </label>
              <textarea
                style={{ ...styles.input, width: '100%', minHeight: '150px', fontFamily: '"JetBrains Mono", monospace' }}
                value={testInput}
                onChange={(e) => setTestInput(e.target.value)}
                placeholder="GET /admin.php?id=1 UNION SELECT * FROM users--&#10;POST /login HTTP/1.1&#10;Host: example.com&#10;..."
              />
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button style={styles.button('primary')} onClick={testRule}>Run Test</button>
              <button style={styles.button('ghost')} onClick={() => setTestModal(false)}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// System Health Panel Component
const SystemHealthPanel = () => {
  const [health, setHealth] = useState({
    cpu: 34,
    memory: 62,
    disk: 45
  });

  useEffect(() => {
    const interval = setInterval(() => {
      setHealth({
        cpu: Math.max(10, Math.min(95, health.cpu + randomInt(-10, 10))),
        memory: Math.max(20, Math.min(90, health.memory + randomInt(-5, 5))),
        disk: Math.max(10, Math.min(95, health.disk + randomInt(-2, 2)))
      });
    }, 2000);
    return () => clearInterval(interval);
  }, [health]);

  return (
    <div style={styles.systemHealthPanel}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
        <Activity size={16} style={{ color: COLORS.accentCyan }} />
        <span style={{ fontWeight: '600', fontSize: '12px' }}>System Health</span>
      </div>
      <div style={styles.systemHealthRow}>
        <span>IDS Engine</span>
        <span style={{ color: COLORS.accentGreen }}>● RUNNING</span>
      </div>
      <div style={styles.systemHealthRow}>
        <span>Database</span>
        <span style={{ color: COLORS.accentGreen }}>● CONNECTED</span>
      </div>
      <div style={styles.systemHealthRow}>
        <span>Threat Feed</span>
        <span style={{ color: COLORS.accentGreen }}>● SYNCED</span>
      </div>
      <div style={{ marginTop: '12px' }}>
        <div style={styles.systemHealthRow}>
          <span>CPU</span>
          <span style={{ fontFamily: '"JetBrains Mono", monospace' }}>{health.cpu}%</span>
        </div>
        <div style={styles.healthBar(health.cpu)}>
          <div style={styles.healthFill(health.cpu, health.cpu > 80 ? COLORS.accentRed : health.cpu > 50 ? COLORS.accentAmber : COLORS.accentGreen)} />
        </div>
      </div>
      <div style={{ marginTop: '8px' }}>
        <div style={styles.systemHealthRow}>
          <span>Memory</span>
          <span style={{ fontFamily: '"JetBrains Mono", monospace' }}>{health.memory}%</span>
        </div>
        <div style={styles.healthBar(health.memory)}>
          <div style={styles.healthFill(health.memory, health.memory > 80 ? COLORS.accentRed : health.memory > 50 ? COLORS.accentAmber : COLORS.accentGreen)} />
        </div>
      </div>
      <div style={{ marginTop: '8px' }}>
        <div style={styles.systemHealthRow}>
          <span>Disk I/O</span>
          <span style={{ fontFamily: '"JetBrains Mono", monospace' }}>{health.disk}%</span>
        </div>
        <div style={styles.healthBar(health.disk)}>
          <div style={styles.healthFill(health.disk, COLORS.accentCyan)} />
        </div>
      </div>
    </div>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// MAIN APP COMPONENT
// ─────────────────────────────────────────────────────────────────────────────
export default function App() {
  const [currentView, setCurrentView] = useState('dashboard');
  const [threatLevel, setThreatLevel] = useState('ELEVATED');
  const [currentTime, setCurrentTime] = useState(new Date());
  const [endpointCount, setEndpointCount] = useState(847);
  const [alerts, setAlerts] = useState(() => generateInitialAlerts(50));
  const [ips, setIPs] = useState(() => generateInitialIPs(25));
  const [rules, setRules] = useState(() => generateInitialRules());
  const [toasts, setToasts] = useState([]);
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [notificationCount, setNotificationCount] = useState(3);
  const [systemHealthExpanded, setSystemHealthExpanded] = useState(false);

  // Current time updater
  useEffect(() => {
    const interval = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  // Endpoint counter animation
  useEffect(() => {
    const interval = setInterval(() => {
      setEndpointCount(prev => prev + randomInt(-3, 5));
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  // Threat level rotation
  useEffect(() => {
    const interval = setInterval(() => {
      setThreatLevel(prev => {
        const idx = THREAT_LEVELS.indexOf(prev);
        return THREAT_LEVELS[(idx + 1) % THREAT_LEVELS.length];
      });
    }, 30000);
    return () => clearInterval(interval);
  }, []);

  // Random critical alerts
  useEffect(() => {
    const interval = setInterval(() => {
      if (Math.random() > 0.6) {
        const newAlert = {
          id: `ALR-${String(alerts.length + 1).padStart(5, '0')}`,
          severity: 'CRITICAL',
          type: randomChoice(ATTACK_TYPES),
          sourceIP: generateIP(),
          sourceCountry: randomChoice(COUNTRY_DATA),
          targetIP: generateIP(),
          targetPort: generatePort(),
          detectedAt: new Date(),
          status: 'NEW',
          assignedTo: 'Unassigned',
          description: `Detected ${randomChoice(ATTACK_TYPES)} attempt`,
          mitreTechnique: randomChoice(MITRE_TECHNIQUES),
          killChainPhase: randomInt(0, 6),
          affectedAssets: [{ name: `SRV-${randomInt(1, 99)}`, ip: generateIP(), criticality: 'Critical' }],
          relatedEvents: []
        };
        setAlerts(prev => [newAlert, ...prev]);
        setNotificationCount(prev => prev + 1);
        addToast({
          type: 'error',
          title: 'Critical Alert Detected',
          message: `${newAlert.type} from ${newAlert.sourceIP}`
        });
      }
    }, 45000);
    return () => clearInterval(interval);
  }, [alerts.length]);

  const addToast = useCallback((toast) => {
    const id = generateId();
    setToasts(prev => [...prev, { ...toast, id }]);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  const handleBlockIP = useCallback((ip) => {
    setIPs(prev => prev.map(p => p.ip === ip ? { ...p, status: p.status === 'BLOCKED' ? 'MONITORING' : 'BLOCKED' } : p));
    const ipData = ips.find(p => p.ip === ip);
    addToast({
      type: ipData?.status === 'BLOCKED' ? 'warning' : 'success',
      title: ipData?.status === 'BLOCKED' ? 'IP Unblocked' : 'IP Blocked',
      message: ip
    });
  }, [ips, addToast]);

  const handleCommand = useCallback((type, value) => {
    if (type === 'navigate') {
      setCurrentView(value);
    } else if (type === 'action') {
      switch (value) {
        case 'block-ip':
          addToast({ type: 'info', title: 'Block IP', message: 'Enter IP address in command palette (demo)' });
          break;
        case 'export-alerts':
          addToast({ type: 'success', title: 'Export Started', message: 'Alerts CSV downloading...' });
          break;
        case 'clear-alerts':
          setAlerts(prev => prev.filter(a => a.status !== 'RESOLVED'));
          addToast({ type: 'success', title: 'Alerts Cleared', message: 'Resolved alerts removed' });
          break;
        default:
          addToast({ type: 'info', title: 'Command', message: `${value} executed` });
      }
    }
  }, [addToast]);

  // Keyboard shortcut for command palette
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === '/' && e.target.tagName !== 'INPUT' && e.target.tagName !== 'TEXTAREA') {
        e.preventDefault();
        setCommandPaletteOpen(true);
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: Activity },
    { id: 'traffic', label: 'Live Traffic', icon: Network },
    { id: 'alerts', label: 'Alert Management', icon: AlertTriangle },
    { id: 'forensics', label: 'Forensics & Logs', icon: FileText },
    { id: 'rules', label: 'Rules Engine', icon: Settings },
    { id: 'topology', label: 'Network Topology', icon: Globe },
    { id: 'threat', label: 'Threat Intelligence', icon: Target },
    { id: 'reports', label: 'Reports', icon: BarChart3 },
    { id: 'settings', label: 'System Settings', icon: Settings }
  ];

  const threatBadgeColors = {
    LOW: { color: COLORS.accentGreen, border: COLORS.accentGreen },
    ELEVATED: { color: COLORS.accentAmber, border: COLORS.accentAmber },
    HIGH: { color: '#FF8C00', border: '#FF8C00' },
    CRITICAL: { color: COLORS.accentRed, border: COLORS.accentRed }
  };

  return (
    <div style={styles.app}>
      {/* Global CSS for animations */}
      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.5; transform: scale(1.1); }
        }
        @keyframes blink {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.3; }
        }
        @keyframes slideIn {
          from { transform: translateX(100%); opacity: 0; }
          to { transform: translateX(0); opacity: 1; }
        }
        @keyframes pulseBorder {
          0%, 100% { box-shadow: 0 0 10px rgba(255, 45, 85, 0.3); }
          50% { box-shadow: 0 0 20px rgba(255, 45, 85, 0.6); }
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(-10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        ::-webkit-scrollbar {
          width: 8px;
          height: 8px;
        }
        ::-webkit-scrollbar-track {
          background: ${COLORS.bgPanel};
        }
        ::-webkit-scrollbar-thumb {
          background: ${COLORS.border};
          border-radius: 4px;
        }
        ::-webkit-scrollbar-thumb:hover {
          background: ${COLORS.textDim};
        }
      `}</style>

      {/* Scanline overlay */}
      <div style={styles.scanline} />

      {/* Threat Level Banner */}
      {threatLevel === 'CRITICAL' && (
        <div style={styles.threatBanner}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <AlertTriangle size={24} style={{ color: COLORS.accentRed, animation: 'blink 0.5s infinite' }} />
            <span style={{ fontWeight: '700', fontSize: '14px', color: COLORS.accentRed }}>
              ⚠ CRITICAL THREAT LEVEL — ACTIVE INCIDENT IN PROGRESS
            </span>
          </div>
          <button
            style={{ background: 'none', border: `1px solid ${COLORS.accentRed}`, color: COLORS.accentRed, padding: '6px 12px', borderRadius: '2px', cursor: 'pointer' }}
            onClick={() => {}}
          >
            DISMISS
          </button>
        </div>
      )}

      {/* Top Navigation Bar */}
      <div style={styles.topBar}>
        <div style={styles.topBarLeft}>
          <div style={styles.logo}>
            <Shield size={24} />
            SENTINEL IDS
          </div>
          <div style={{ width: '1px', height: '24px', backgroundColor: COLORS.border }} />
          <div style={styles.systemStatus}>
            <div style={styles.pulseDot} />
            SYSTEM ACTIVE — MONITORING {endpointCount.toLocaleString()} ENDPOINTS
          </div>
        </div>
        <div style={styles.topBarRight}>
          <div
            style={{
              ...styles.threatBadge,
              color: threatBadgeColors[threatLevel].color,
              borderColor: threatBadgeColors[threatLevel].border
            }}
          >
            THREAT: {threatLevel}
          </div>
          <div style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: '13px', color: COLORS.textSecondary }}>
            {currentTime.toISOString().slice(0, 19).replace('T', ' ')} UTC
          </div>
          <div style={styles.notificationBell} onClick={() => setNotificationCount(0)}>
            <Bell size={20} style={{ color: COLORS.textSecondary }} />
            {notificationCount > 0 && (
              <div style={styles.badgeCount}>{notificationCount}</div>
            )}
          </div>
          <button
            style={{ background: 'none', border: 'none', color: COLORS.textSecondary, cursor: 'pointer', padding: '8px' }}
            onClick={() => setCommandPaletteOpen(true)}
            title="Command Palette ( / )"
          >
            <Command size={18} />
          </button>
        </div>
      </div>

      {/* Main Container */}
      <div style={styles.mainContainer}>
        {/* Left Sidebar */}
        <div style={styles.sidebar}>
          {navItems.map(item => (
            <div
              key={item.id}
              style={styles.navItem(currentView === item.id)}
              onClick={() => setCurrentView(item.id)}
            >
              <item.icon style={styles.navIcon} />
              {item.label}
            </div>
          ))}

          {/* Sidebar Bottom */}
          <div style={styles.sidebarBottom}>
            <div style={styles.analystInfo}>
              <div>Analyst: <span style={{ color: COLORS.textPrimary }}>ops_analyst_01</span></div>
              <div>Session: 02:47:31</div>
            </div>
            <button style={{ ...styles.button('ghost'), width: '100%', justifyContent: 'center', fontSize: '11px' }}>
              <Lock size={12} /> Logout
            </button>
          </div>
        </div>

        {/* Content Area */}
        <div style={styles.contentArea}>
          {currentView === 'dashboard' && (
            <DashboardView alerts={alerts} ips={ips} onBlockIP={handleBlockIP} />
          )}
          {currentView === 'traffic' && (
            <TrafficMonitorView />
          )}
          {currentView === 'alerts' && (
            <AlertManagementView alerts={alerts} setAlerts={setAlerts} onToast={addToast} />
          )}
          {currentView === 'forensics' && (
            <ForensicsView />
          )}
          {currentView === 'rules' && (
            <RulesEngineView rules={rules} setRules={setRules} onToast={addToast} />
          )}
          {['topology', 'threat', 'reports', 'settings'].includes(currentView) && (
            <div style={{ ...styles.card, textAlign: 'center', padding: '48px' }}>
              <Settings size={48} style={{ color: COLORS.textDim, margin: '0 auto 16px' }} />
              <h2 style={{ color: COLORS.textPrimary, marginBottom: '8px' }}>Coming Soon</h2>
              <p style={{ color: COLORS.textSecondary }}>
                The {currentView} module is under development. Check back in a future release.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* System Health Panel */}
      <SystemHealthPanel />

      {/* Toast Notifications */}
      {toasts.map(toast => (
        <Toast key={toast.id} toast={toast} onDismiss={dismissToast} />
      ))}

      {/* Command Palette */}
      <CommandPalette
        isOpen={commandPaletteOpen}
        onClose={() => setCommandPaletteOpen(false)}
        onExecute={handleCommand}
      />
    </div>
  );
}
