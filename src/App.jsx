import React, { useState, useEffect } from "react";

const CATEGORIES = {
  NET: { label: "Networking", color: "#2FB8B0" },
  SEC: { label: "Security Fundamentals", color: "#E1573F" },
  OS: { label: "OS & Troubleshooting", color: "#E8A33D" },
  GEN: { label: "General SOC / Sysadmin", color: "#9AA7B8" },
};

const PRIORITY_COLORS = { P1: "#E1573F", P2: "#E8A33D", P3: "#2FB8B0", P4: "#6B7889" };
const PRIORITY_CYCLE = ["P1", "P2", "P3", "P4"];

const QUESTIONS = [
  { id: "NET-01", cat: "NET", title: "OSI model walkthrough",
    question: "Walk me through the OSI model. Pick one layer and give a real example of what happens there.",
    keyPoints: ["Names most or all 7 layers in roughly the right order", "Explains data flows/encapsulates between layers", "Gives an accurate concrete example tied to a specific layer (e.g. IP routing at Layer 3, TCP ports at Layer 4)"],
    hint: "Think of it as a stack from physical wires up to the application you see — 7 layers, each one only talks to the layer above and below it." },
  { id: "NET-02", cat: "NET", title: "TCP three-way handshake",
    question: "Describe the TCP three-way handshake and explain why understanding it matters when triaging a network alert.",
    keyPoints: ["Names SYN, SYN-ACK, ACK in order", "Explains it establishes a reliable connection before data transfer", "Connects it to a practical SOC use, like spotting half-open connections or SYN floods"],
    hint: "Three steps, each building trust: I want to talk, okay let's talk, confirmed." },
  { id: "NET-03", cat: "NET", title: "Default service ports",
    question: "Name the default ports for HTTP, HTTPS, SSH, RDP, and DNS, and explain why memorizing ports matters for a SOC analyst.",
    keyPoints: ["80, 443, 22, 3389, 53 (minor slip on one is okay)", "Explains ports help identify the type of traffic/service in logs or alerts", "Mentions using ports to spot anomalies, e.g. RDP traffic from an unexpected source"],
    hint: "One well-known port per common service — web, secure web, remote shell, remote desktop, and name lookup." },
  { id: "NET-04", cat: "NET", title: "DNS resolution steps",
    question: "Walk me through what happens, from a DNS perspective, when a user types a website address into their browser.",
    keyPoints: ["Mentions checking local cache/hosts file first", "Describes a resolver querying root, TLD, and authoritative servers, at least generally", "Explains the final IP is returned so the browser can connect"],
    hint: "The browser doesn't ask the internet directly first — it checks what it already knows before going out." },
  { id: "NET-05", cat: "NET", title: "DHCP process (DORA)",
    question: "Explain the DHCP process a device goes through to get an IP address.",
    keyPoints: ["Discover, Offer, Request, Acknowledge (DORA) in order", "Explains the client broadcasts first since it has no IP yet", "Notes what else is assigned besides the IP, e.g. subnet mask, gateway, DNS servers"],
    hint: "Four steps, and the acronym literally spells out the process." },
  { id: "NET-06", cat: "NET", title: "TCP vs UDP",
    question: "What's the difference between TCP and UDP, and when would you choose one over the other?",
    keyPoints: ["TCP is connection-oriented/reliable; UDP is connectionless/best-effort", "Gives an example use case for each, e.g. TCP for web/email, UDP for DNS/streaming/VoIP", "Mentions the reliability vs. speed tradeoff"],
    hint: "One double-checks delivery, the other just fires and moves on." },
  { id: "NET-07", cat: "NET", title: "NAT and private ranges",
    question: "What is NAT, what problem does it solve, and can you name a private IP range?",
    keyPoints: ["Explains NAT translates private/internal IPs to a public IP for external communication", "Notes it conserves public IPv4 addresses and hides internal addressing", "Names at least one private range: 10.0.0.0/8, 172.16.0.0/12, or 192.168.0.0/16"],
    hint: "There aren't enough public addresses for every device on Earth — NAT is the workaround." },
  { id: "NET-08", cat: "NET", title: "Why VLANs exist",
    question: "What problem do VLANs solve, and why might a network team segment traffic this way?",
    keyPoints: ["Explains VLANs logically separate a physical network into isolated broadcast domains", "Mentions benefits: security segmentation, less broadcast traffic, easier management", "Optionally notes inter-VLAN routing is needed for VLANs to talk to each other"],
    hint: "Same physical switch, but logically it's like walling off separate rooms." },

  { id: "SEC-01", cat: "SEC", title: "The CIA triad",
    question: "What is the CIA triad, and why does it matter in security decision-making?",
    keyPoints: ["Confidentiality, Integrity, Availability defined correctly", "Gives an example threat or control tied to each pillar", "Explains it's used to balance competing security priorities"],
    hint: "Three pillars, and every security control usually protects at least one of them." },
  { id: "SEC-02", cat: "SEC", title: "Spotting a phishing email",
    question: "You're reviewing a suspicious email report from an employee. What indicators would make you suspect it's phishing?",
    keyPoints: ["Mentions sender/domain mismatch or spoofing", "Mentions urgency/pressure language or suspicious links/attachments", "Mentions checking headers, hovering over links, or verifying via a separate channel"],
    hint: "Think about what doesn't match — the sender, the urgency, the link destination." },
  { id: "SEC-03", cat: "SEC", title: "IDS vs IPS",
    question: "What's the difference between an IDS and an IPS?",
    keyPoints: ["IDS detects and alerts; IPS detects and actively blocks", "Notes placement difference: IDS often out-of-band, IPS in-line", "Mentions the tradeoff: an IPS can block legitimate traffic if misconfigured"],
    hint: "One just watches and yells, the other watches and steps in." },
  { id: "SEC-04", cat: "SEC", title: "Malware family differences",
    question: "Explain the difference between a virus, a worm, a trojan, and ransomware.",
    keyPoints: ["Virus needs a host file/user action to spread; worm self-propagates over a network", "Trojan disguises itself as legitimate software", "Ransomware encrypts data and demands payment"],
    hint: "Ask: does it need a host file, does it spread itself, does it lie about what it is, or does it hold data hostage?" },
  { id: "SEC-05", cat: "SEC", title: "Vulnerability vs threat vs risk",
    question: "How would you explain the difference between a vulnerability, a threat, and a risk to someone new to security?",
    keyPoints: ["Vulnerability = a weakness, e.g. unpatched software", "Threat = something that could exploit that weakness, e.g. an attacker or malware", "Risk = the potential impact/likelihood combining the two"],
    hint: "A weakness, something that could exploit it, and what happens if it does — three different things." },
  { id: "SEC-06", cat: "SEC", title: "MFA and its weak points",
    question: "Why is MFA important, and what's a known weakness of SMS-based MFA?",
    keyPoints: ["Explains MFA adds a layer beyond just a password", "Reduces the impact of credential theft or phishing alone", "Names a weakness: SIM swapping, SMS interception, or carrier-side reliance"],
    hint: "Something you know plus something you have (or are) — and think about what happens if your phone number gets hijacked." },
  { id: "SEC-07", cat: "SEC", title: "SQL injection and XSS",
    question: "In simple terms, what is a SQL injection attack, and what is cross-site scripting (XSS)?",
    keyPoints: ["SQLi: attacker inserts malicious SQL through an input field to manipulate a database", "XSS: attacker injects malicious script into a page that runs in other users' browsers", "Notes both stem from improperly validated or sanitized input"],
    hint: "One attacks the database through a form, the other attacks other users' browsers through a page." },
  { id: "SEC-08", cat: "SEC", title: "Encryption vs hashing",
    question: "What's the difference between encryption and hashing?",
    keyPoints: ["Encryption is reversible with a key; hashing is one-way and not meant to be reversed", "Gives a use case for each, e.g. encryption for data in transit, hashing for storing passwords", "Notes hashing is also used to verify data hasn't been altered"],
    hint: "One you can undo with a key, the other you're never supposed to be able to undo at all." },

  { id: "OS-01", cat: "OS", title: "Reading Windows logon events",
    question: "In Windows Event Logs, what do Event ID 4624 and 4625 typically indicate, and why would a SOC analyst care?",
    keyPoints: ["4624 = successful logon, 4625 = failed logon", "Explains repeated 4625s can indicate brute-force attempts", "Mentions checking these alongside account/source info during investigation"],
    hint: "4624 and 4625 are a pair — one's the happy version, one's the sad version." },
  { id: "OS-02", cat: "OS", title: "What Active Directory does",
    question: "What is Active Directory, and why is it commonly a target for attackers?",
    keyPoints: ["Explains AD manages users, computers, and permissions in a Windows domain", "Notes it's central to authentication and authorization across the network", "Explains compromising AD can give broad access, making it a high-value target"],
    hint: "It's the phonebook and the bouncer for every user and computer on the domain — that's exactly why attackers want it." },
  { id: "OS-03", cat: "OS", title: "Purpose of Group Policy",
    question: "What is Group Policy used for in a Windows environment?",
    keyPoints: ["Explains it centrally enforces settings across users and computers in a domain", "Gives an example, e.g. password policy, software restrictions, security settings", "Notes it helps keep security posture consistent across many machines"],
    hint: "How do you push one setting to a thousand machines at once? That's this." },
  { id: "OS-04", cat: "OS", title: "Linux process and connection checks",
    question: "On a Linux machine, how would you check running processes and current network connections?",
    keyPoints: ["Names process tools: ps (e.g. ps aux) or top/htop", "Names network tools: netstat, ss, or lsof -i", "Shows understanding of why these matter for spotting suspicious activity"],
    hint: "One command family shows what's running, another shows what's talking to the network." },
  { id: "OS-05", cat: "OS", title: "Reading chmod 755",
    question: "Explain what chmod 755 does to a file's permissions.",
    keyPoints: ["Explains the three permission sets: owner, group, others", "Correctly maps 7=rwx, 5=r-x, 5=r-x", "Shows understanding of what read/write/execute mean"],
    hint: "Three digits, three groups of people: owner, group, everyone else. Each digit adds up read+write+execute." },
  { id: "OS-06", cat: "OS", title: "Finding Linux auth logs",
    question: "Where would you typically look for system and authentication logs on a Linux server, and what would you check for failed logins?",
    keyPoints: ["Names /var/log as the general log directory", "Names auth.log or secure (depending on distro) for authentication events", "Mentions grep-ing for something like 'Failed password'"],
    hint: "Most logs live in one predictable folder, and login attempts specifically live in one file inside it." },
  { id: "OS-07", cat: "OS", title: "When to use Safe Mode",
    question: "When and why would you boot a Windows machine into Safe Mode?",
    keyPoints: ["Explains Safe Mode loads with minimal drivers/services", "Useful for troubleshooting malware, driver issues, or startup problems", "Notes it helps isolate whether a third-party program/driver is causing an issue"],
    hint: "It strips things down to bare minimum — useful when you don't know which extra piece is causing the problem." },

  { id: "GEN-01", cat: "GEN", title: "Prioritizing a full alert queue",
    question: "You have five alerts in your queue at once. How do you decide what to work on first?",
    keyPoints: ["Mentions prioritizing by severity/potential impact first", "Considers asset criticality or scope, e.g. a server vs. a workstation", "Mentions following an SLA or escalation process rather than working purely in order received"],
    hint: "It's not first-come-first-served — think about what could hurt the most, the fastest." },
  { id: "GEN-02", cat: "GEN", title: "Triaging a phishing report",
    question: "A user reports a suspicious email. Walk me through your triage process.",
    keyPoints: ["Mentions reviewing headers/sender and safely checking any links or attachments", "Checks if others received similar emails and whether the user interacted with it", "Mentions containment steps if malicious, e.g. blocking sender, resetting credentials if clicked"],
    hint: "Check it before you touch it, see how far it spread, then contain it." },
  { id: "GEN-03", cat: "GEN", title: "What counts as an IOC",
    question: "What is an IOC (Indicator of Compromise), and can you give a couple examples?",
    keyPoints: ["Defines IOC as evidence suggesting a system may have been compromised", "Gives examples: unusual outbound traffic, a known-bad IP/hash/domain, an unexpected new admin account", "Notes IOCs are used to detect and investigate incidents"],
    hint: "It's a clue, not a conclusion — something that suggests a break-in already happened or is happening." },
  { id: "GEN-04", cat: "GEN", title: "Tier 1 vs Tier 2 role split",
    question: "What's the difference between a Tier 1 and a Tier 2 SOC analyst, in your understanding?",
    keyPoints: ["Tier 1 focuses on initial alert triage and basic filtering/escalation", "Tier 2 does deeper investigation, correlation, and response for escalated incidents", "May mention Tier 2 has more context, tools, or authority to act"],
    hint: "One filters the flood, the other digs into what got through." },
  { id: "GEN-05", cat: "GEN", title: "First steps on a compromised host",
    question: "You suspect a workstation is compromised. What are your first steps?",
    keyPoints: ["Mentions isolating/containing the host, e.g. network isolation, without necessarily powering it off immediately", "Mentions preserving evidence/logs for investigation", "Mentions escalating per the incident response process rather than acting alone silently"],
    hint: "Don't destroy evidence, don't let it spread, don't go it alone." },
  { id: "GEN-06", cat: "GEN", title: "Why patch management matters",
    question: "Why does timely patch management matter, and what's a challenge in doing it well?",
    keyPoints: ["Explains patches fix known vulnerabilities that attackers actively exploit", "Mentions a challenge like testing for compatibility or downtime before deployment", "May mention balancing patch speed against stability or business impact"],
    hint: "Patches close doors attackers already know about — but closing a door fast can also jam it shut." },
  { id: "GEN-07", cat: "GEN", title: "The 3-2-1 backup rule",
    question: "Explain the 3-2-1 backup rule and why it's a good practice.",
    keyPoints: ["3 copies of data, 2 different media types, 1 offsite/offline copy", "Explains it protects against hardware failure, ransomware, and site-level disasters", "Notes an offline/offsite copy matters against ransomware encrypting connected backups"],
    hint: "Three numbers: how many copies, how many formats, how many are somewhere else entirely." },
];

function buildTickets() {
  return QUESTIONS.map((q, i) => ({
    ...q,
    priority: PRIORITY_CYCLE[i % 4],
    status: "open",
    answer: "",
    hintShown: false,
    verdict: null,
    score: null,
    strengths: [],
    gaps: [],
    correction: "",
    explanation: "",
    memoryTip: "",
    modelAnswer: "",
    errorMsg: "",
  }));
}

async function callClaude(system, userText) {
  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "claude-sonnet-4-6",
      max_tokens: 1000,
      system,
      messages: [{ role: "user", content: userText }],
    }),
  });
  const data = await response.json();
  const text = (data.content || []).map((b) => b.text || "").join("\n");
  return text;
}

function extractJson(text) {
  const cleaned = text.replace(/```json/gi, "").replace(/```/g, "").trim();
  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  const slice = start !== -1 && end !== -1 ? cleaned.slice(start, end + 1) : cleaned;
  return JSON.parse(slice);
}

function formatTime(totalSeconds) {
  const m = Math.floor(totalSeconds / 60).toString().padStart(2, "0");
  const s = (totalSeconds % 60).toString().padStart(2, "0");
  return `${m}:${s}`;
}

function verdictColorVar(v) {
  if (v === "solid") return "var(--solid)";
  if (v === "partial") return "var(--partial)";
  return "var(--gap)";
}

function verdictLabel(v) {
  if (v === "solid") return "Correct";
  if (v === "partial") return "Partially Correct";
  return "Not Quite";
}

function StatusGlyph({ ticket }) {
  if (ticket.status === "open") return <span className="glyph glyph-open" />;
  if (ticket.status === "reviewing") return <span className="glyph glyph-reviewing" />;
  if (ticket.status === "error") return <span className="glyph glyph-error">!</span>;
  if (ticket.verdict === "solid") return <span className="glyph glyph-solid">✓</span>;
  if (ticket.verdict === "partial") return <span className="glyph glyph-partial">▲</span>;
  return <span className="glyph glyph-gap">✕</span>;
}

export default function SocMockShift() {
  const [tickets, setTickets] = useState(buildTickets);
  const [activeId, setActiveId] = useState(QUESTIONS[0].id);
  const [filter, setFilter] = useState("ALL");
  const [elapsed, setElapsed] = useState(0);
  const [reportOpen, setReportOpen] = useState(false);
  const [debrief, setDebrief] = useState("");
  const [debriefLoading, setDebriefLoading] = useState(false);

  useEffect(() => {
    const t = setInterval(() => setElapsed((e) => e + 1), 1000);
    return () => clearInterval(t);
  }, []);

  const activeTicket = tickets.find((t) => t.id === activeId) || null;
  const doneTickets = tickets.filter((t) => t.status === "done");
  const resolvedCount = doneTickets.filter((t) => t.verdict === "solid" || t.verdict === "partial").length;
  const escalatedCount = doneTickets.filter((t) => t.verdict === "gap").length;
  const remainingCount = tickets.length - doneTickets.length;
  const avgScore = doneTickets.length ? doneTickets.reduce((a, t) => a + t.score, 0) / doneTickets.length : 0;
  const allDone = remainingCount === 0;

  function updateTicket(id, patch) {
    setTickets((prev) => prev.map((t) => (t.id === id ? { ...t, ...patch } : t)));
  }

  function handleAnswerChange(id, val) {
    updateTicket(id, { answer: val });
  }

  async function submitAnswer(id, overrideText) {
    const ticket = tickets.find((t) => t.id === id);
    if (!ticket) return;
    const answerText = overrideText !== undefined ? overrideText : ticket.answer;
    if (!answerText || !answerText.trim()) return;
    updateTicket(id, { status: "reviewing", answer: answerText });
    const system =
      'You are a senior SOC/sysadmin mentor reviewing a junior analyst\'s mock interview answer. Be encouraging but honest and specific. Respond with ONLY a valid JSON object — no markdown, no code fences, no text outside the JSON. Required fields: "verdict" (one of "solid", "partial", "gap"), "score" (integer 0-10), "strengths" (array of 0-2 short strings, each under 12 words, what the candidate got right), "gaps" (array of 0-2 short strings, each under 12 words, quick bullets of what was missing — only meaningful when verdict is "partial"), "correction" (string, 1-2 sentences — only when verdict is "partial": directly correct the half-right parts of their answer so they leave with the accurate version, empty string otherwise), "explanation" (string, 1-2 sentences — only when verdict is "gap": explain specifically why the answer is incorrect or off-track, empty string otherwise), "memoryTip" (string, always include: a short, concrete mnemonic, analogy, or memory trick that would help the candidate remember this concept next time), "modelAnswer" (a concise 2-3 sentence ideal answer). Grading guide: "solid" = accurate and covers the key points; "partial" = on the right track but missing something meaningful or slightly off; "gap" = mostly incorrect, off-topic, or no real attempt.';
    const userText =
      "Interview question:\n" + ticket.question +
      "\n\nKey points a strong answer should cover:\n- " + ticket.keyPoints.join("\n- ") +
      "\n\nCandidate's answer:\n" + answerText;
    try {
      const raw = await callClaude(system, userText);
      const parsed = extractJson(raw);
      updateTicket(id, {
        status: "done",
        verdict: parsed.verdict || "partial",
        score: typeof parsed.score === "number" ? parsed.score : 5,
        strengths: Array.isArray(parsed.strengths) ? parsed.strengths : [],
        gaps: Array.isArray(parsed.gaps) ? parsed.gaps : [],
        correction: parsed.correction || "",
        explanation: parsed.explanation || "",
        memoryTip: parsed.memoryTip || "",
        modelAnswer: parsed.modelAnswer || "",
      });
    } catch (err) {
      updateTicket(id, {
        status: "error",
        errorMsg: "Review failed — the connection dropped or the response couldn't be read. Try again.",
      });
    }
  }

  function skipTicket(id) {
    submitAnswer(id, "(no answer provided)");
  }

  function retryTicket(id) {
    updateTicket(id, { status: "open", errorMsg: "" });
  }

  function toggleHint(id) {
    const t = tickets.find((tk) => tk.id === id);
    updateTicket(id, { hintShown: !t.hintShown });
  }

  function goToNextOpen(currentId) {
    const idx = tickets.findIndex((t) => t.id === currentId);
    const next = tickets.slice(idx + 1).find((t) => t.status === "open") || tickets.find((t) => t.status === "open");
    if (next) setActiveId(next.id);
  }

  function catAvg(catKey) {
    const inCat = doneTickets.filter((t) => t.cat === catKey);
    return inCat.length ? inCat.reduce((a, t) => a + t.score, 0) / inCat.length : null;
  }

  async function endShift() {
    setReportOpen(true);
    setDebriefLoading(true);
    const perCat = {};
    Object.keys(CATEGORIES).forEach((c) => {
      perCat[c] = catAvg(c);
    });
    const gapList = doneTickets.flatMap((t) => t.gaps).slice(0, 12);
    const system =
      "You are a senior SOC/sysadmin mentor giving a brief end-of-shift debrief to a junior analyst after a mock interview practice session. Write 3-4 sentences of direct, specific, encouraging-but-honest prose. No markdown, no headers, no bullet points — plain prose only.";
    const userText =
      "Session summary:\nOverall average score: " + avgScore.toFixed(1) + "/10\n" +
      "Tickets resolved: " + resolvedCount + ", escalated (gaps): " + escalatedCount + ", out of " + tickets.length + " total.\n" +
      "Category averages out of 10, null means not attempted: " + JSON.stringify(perCat) + "\n" +
      "Recurring gaps mentioned across answers: " + (gapList.join("; ") || "none noted") +
      "\n\nWrite the debrief now.";
    try {
      const raw = await callClaude(system, userText);
      setDebrief(raw.trim());
    } catch (err) {
      setDebrief(
        "Debrief unavailable right now — but your ticket-by-ticket feedback still reflects where you're strong and where to review."
      );
    } finally {
      setDebriefLoading(false);
    }
  }

  function restartShift() {
    setTickets(buildTickets());
    setActiveId(QUESTIONS[0].id);
    setElapsed(0);
    setReportOpen(false);
    setDebrief("");
  }

  const visibleTickets = filter === "ALL" ? tickets : tickets.filter((t) => t.cat === filter);

  return (
    <div className="soc-app">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600;700&family=IBM+Plex+Mono:wght@400;500;600&family=Inter:wght@400;500;600&display=swap');

        .soc-app {
          --bg: #10151c;
          --panel: #161d27;
          --panel-raised: #1b2330;
          --border: #26313f;
          --text: #e6edf5;
          --muted: #8b98a9;
          --active: #2fb8b0;
          --solid: #4caf7d;
          --partial: #e8a33d;
          --gap: #e1573f;
          font-family: 'Inter', sans-serif;
          color: var(--text);
          background: var(--bg);
          border-radius: 12px;
          overflow: hidden;
          min-height: 640px;
          display: flex;
          flex-direction: column;
          box-shadow: 0 1px 0 rgba(255,255,255,0.03) inset;
        }
        .soc-app * { box-sizing: border-box; }
        .soc-app button { font-family: 'Inter', sans-serif; cursor: pointer; }
        .soc-app button:focus-visible,
        .soc-app textarea:focus-visible,
        .soc-app .ticket-row:focus-visible,
        .soc-app .chip:focus-visible {
          outline: 2px solid var(--active);
          outline-offset: 2px;
        }

        .header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
          padding: 16px 20px;
          border-bottom: 1px solid var(--border);
          background: var(--panel);
          flex-wrap: wrap;
        }
        .header-title {
          font-family: 'Space Grotesk', sans-serif;
          font-weight: 700;
          font-size: 16px;
          letter-spacing: 0.2px;
        }
        .header-sub {
          font-family: 'IBM Plex Mono', monospace;
          font-size: 11px;
          color: var(--muted);
          margin-top: 2px;
        }
        .header-stats {
          display: flex;
          align-items: center;
          gap: 18px;
          font-family: 'IBM Plex Mono', monospace;
          font-size: 12px;
          color: var(--muted);
        }
        .header-stats b { color: var(--text); font-weight: 600; }
        .clock {
          font-family: 'IBM Plex Mono', monospace;
          font-size: 14px;
          background: var(--panel-raised);
          border: 1px solid var(--border);
          border-radius: 6px;
          padding: 4px 10px;
          color: var(--active);
        }
        .end-btn {
          background: transparent;
          border: 1px solid var(--border);
          color: var(--text);
          border-radius: 6px;
          padding: 7px 14px;
          font-size: 12px;
          font-weight: 500;
          transition: border-color 0.15s, background 0.15s;
        }
        .end-btn:hover { border-color: var(--active); background: rgba(47,184,176,0.08); }

        .layout { display: flex; flex: 1; min-height: 0; }

        .sidebar {
          width: 300px;
          flex-shrink: 0;
          border-right: 1px solid var(--border);
          display: flex;
          flex-direction: column;
          min-height: 0;
        }
        .chips {
          display: flex;
          gap: 6px;
          padding: 12px 12px 8px 12px;
          flex-wrap: wrap;
          border-bottom: 1px solid var(--border);
        }
        .chip {
          font-size: 11px;
          font-family: 'IBM Plex Mono', monospace;
          padding: 4px 9px;
          border-radius: 5px;
          border: 1px solid var(--border);
          background: var(--panel);
          color: var(--muted);
          white-space: nowrap;
        }
        .chip.chip-active {
          border-color: var(--active);
          color: var(--text);
          background: rgba(47,184,176,0.1);
        }
        .ticket-list {
          overflow-y: auto;
          flex: 1;
          padding: 6px;
        }
        .ticket-row {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 9px 10px;
          border-radius: 7px;
          cursor: pointer;
          border: 1px solid transparent;
          margin-bottom: 2px;
          background: transparent;
          width: 100%;
          text-align: left;
          color: var(--text);
        }
        .ticket-row:hover { background: var(--panel-raised); }
        .ticket-row.active { background: var(--panel-raised); border-color: var(--border); }
        .ticket-id {
          font-family: 'IBM Plex Mono', monospace;
          font-size: 10.5px;
          color: var(--muted);
          width: 52px;
          flex-shrink: 0;
        }
        .ticket-title { font-size: 12.5px; flex: 1; line-height: 1.3; }
        .priority-dot {
          width: 6px; height: 6px; border-radius: 50%; flex-shrink: 0;
        }

        .glyph {
          width: 16px; height: 16px; border-radius: 50%;
          display: flex; align-items: center; justify-content: center;
          font-size: 10px; flex-shrink: 0; font-weight: 700;
        }
        .glyph-open { border: 1.5px solid var(--border); }
        .glyph-reviewing {
          border: 1.5px solid var(--active);
          animation: pulse 1s ease-in-out infinite;
        }
        .glyph-error { border: 1.5px solid var(--gap); color: var(--gap); }
        .glyph-solid { background: rgba(76,175,125,0.15); color: var(--solid); border: 1.5px solid var(--solid); }
        .glyph-partial { background: rgba(232,163,61,0.15); color: var(--partial); border: 1.5px solid var(--partial); font-size: 8px; }
        .glyph-gap { background: rgba(225,87,63,0.15); color: var(--gap); border: 1.5px solid var(--gap); }
        @keyframes pulse { 0%,100% { opacity: 1; } 50% { opacity: 0.3; } }

        .main {
          flex: 1;
          overflow-y: auto;
          padding: 24px 28px;
          min-height: 0;
          position: relative;
        }
        .empty-state { color: var(--muted); font-size: 13px; margin-top: 40px; text-align: center; }

        .ticket-meta { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; margin-bottom: 14px; }
        .meta-id { font-family: 'IBM Plex Mono', monospace; font-size: 12px; color: var(--muted); }
        .pill {
          font-family: 'IBM Plex Mono', monospace;
          font-size: 10.5px;
          padding: 3px 8px;
          border-radius: 4px;
          font-weight: 600;
          letter-spacing: 0.3px;
        }
        .ticket-question {
          font-family: 'Space Grotesk', sans-serif;
          font-size: 19px;
          font-weight: 600;
          line-height: 1.45;
          margin-bottom: 20px;
          padding: 16px 18px;
          background: var(--panel);
          border-left: 3px solid var(--active);
          border-radius: 0 8px 8px 0;
        }

        textarea.answer-box {
          width: 100%;
          min-height: 140px;
          background: var(--panel);
          border: 1px solid var(--border);
          border-radius: 8px;
          color: var(--text);
          font-family: 'Inter', sans-serif;
          font-size: 13.5px;
          line-height: 1.5;
          padding: 12px 14px;
          resize: vertical;
        }
        textarea.answer-box::placeholder { color: #566072; }

        .action-row { display: flex; gap: 10px; margin-top: 12px; align-items: center; flex-wrap: wrap; }
        .btn-primary {
          background: var(--active);
          color: #08201e;
          border: none;
          border-radius: 7px;
          padding: 9px 18px;
          font-size: 13px;
          font-weight: 600;
        }
        .btn-primary:disabled { opacity: 0.4; cursor: not-allowed; }
        .btn-ghost {
          background: transparent;
          border: 1px solid var(--border);
          color: var(--muted);
          border-radius: 7px;
          padding: 9px 16px;
          font-size: 13px;
        }
        .btn-ghost:hover { color: var(--text); border-color: var(--muted); }
        .hint-toggle:hover { border-color: var(--active); color: var(--active); }

        .hint-box {
          margin-top: 12px;
          padding: 10px 14px;
          border-radius: 8px;
          background: rgba(47,184,176,0.08);
          border: 1px solid var(--active);
          font-size: 13px;
          line-height: 1.5;
          color: var(--text);
        }

        .reviewing-note {
          display: flex; align-items: center; gap: 8px;
          color: var(--active); font-size: 13px; margin-top: 14px;
          font-family: 'IBM Plex Mono', monospace;
        }
        .dots span { animation: pulse 1.2s ease-in-out infinite; }
        .dots span:nth-child(2) { animation-delay: 0.2s; }
        .dots span:nth-child(3) { animation-delay: 0.4s; }

        .error-box {
          margin-top: 14px; padding: 12px 14px; border-radius: 8px;
          background: rgba(225,87,63,0.08); border: 1px solid var(--gap);
          color: var(--gap); font-size: 13px;
        }

        .answer-quote {
          margin-top: 18px;
          padding: 12px 14px;
          background: var(--panel);
          border: 1px solid var(--border);
          border-radius: 8px;
          font-size: 13px;
          color: var(--muted);
          white-space: pre-wrap;
        }
        .answer-quote-label {
          font-family: 'IBM Plex Mono', monospace;
          font-size: 10px;
          text-transform: uppercase;
          letter-spacing: 0.6px;
          color: #566072;
          margin-bottom: 6px;
        }

        .stamp-wrap { position: relative; margin: 22px 0 6px 0; height: 0; }
        .stamp {
          position: absolute;
          top: -14px;
          right: 6px;
          transform: rotate(-6deg);
          border: 3px solid var(--stamp-color);
          color: var(--stamp-color);
          font-family: 'Space Grotesk', sans-serif;
          font-weight: 700;
          font-size: 13px;
          letter-spacing: 1px;
          text-transform: uppercase;
          padding: 6px 14px;
          border-radius: 6px;
          background: rgba(16,21,28,0.85);
          animation: stamp-in 0.35s cubic-bezier(0.2,1.4,0.4,1);
        }
        @keyframes stamp-in {
          0% { transform: rotate(-6deg) scale(1.6); opacity: 0; }
          100% { transform: rotate(-6deg) scale(1); opacity: 1; }
        }
        @media (prefers-reduced-motion: reduce) {
          .stamp { animation: none; }
          .glyph-reviewing { animation: none; }
          .dots span { animation: none; }
        }

        .review-panel {
          margin-top: 34px;
          padding: 18px 20px;
          background: var(--panel);
          border: 1px solid var(--border);
          border-radius: 10px;
        }
        .review-header {
          display: flex; align-items: center; justify-content: space-between;
          margin-bottom: 14px;
        }
        .review-title {
          font-family: 'IBM Plex Mono', monospace;
          font-size: 11px;
          text-transform: uppercase;
          letter-spacing: 0.6px;
          color: var(--muted);
        }
        .verdict-label {
          font-family: 'IBM Plex Mono', monospace;
          font-size: 12px;
          font-weight: 600;
          margin-right: 12px;
        }
        .score-badge {
          font-family: 'IBM Plex Mono', monospace;
          font-size: 14px;
          font-weight: 600;
        }
        .feedback-section { margin-bottom: 14px; }
        .feedback-label {
          font-size: 11px; font-weight: 600; text-transform: uppercase;
          letter-spacing: 0.4px; margin-bottom: 6px;
        }
        .feedback-list { margin: 0; padding-left: 18px; font-size: 13px; line-height: 1.6; }
        .model-answer, .correction-box, .explanation-box, .memtip-box {
          font-size: 13px; line-height: 1.6; padding: 10px 12px; border-radius: 7px;
        }
        .model-answer { background: var(--panel-raised); color: var(--text); }
        .correction-box { background: rgba(232,163,61,0.08); border: 1px solid var(--partial); color: var(--text); }
        .explanation-box { background: rgba(225,87,63,0.08); border: 1px solid var(--gap); color: var(--text); }
        .memtip-box { background: rgba(47,184,176,0.08); border: 1px solid var(--active); color: var(--text); }
        .next-btn { margin-top: 14px; }

        .banner {
          margin-bottom: 18px;
          padding: 12px 16px;
          border-radius: 8px;
          background: rgba(47,184,176,0.1);
          border: 1px solid var(--active);
          display: flex; align-items: center; justify-content: space-between;
          font-size: 13px; gap: 12px; flex-wrap: wrap;
        }

        .report-overlay {
          position: absolute;
          inset: 0;
          background: rgba(8,11,16,0.72);
          display: flex; align-items: center; justify-content: center;
          padding: 24px;
          z-index: 10;
        }
        .report-panel {
          background: var(--panel);
          border: 1px solid var(--border);
          border-radius: 14px;
          padding: 28px 30px;
          width: 100%;
          max-width: 480px;
          max-height: 90%;
          overflow-y: auto;
        }
        .report-title {
          font-family: 'Space Grotesk', sans-serif;
          font-size: 18px; font-weight: 700; margin-bottom: 4px;
        }
        .report-sub { font-size: 12px; color: var(--muted); margin-bottom: 20px; }
        .report-score {
          font-family: 'IBM Plex Mono', monospace;
          font-size: 40px; font-weight: 600; color: var(--active);
          line-height: 1;
        }
        .report-score-label { font-size: 11px; color: var(--muted); margin-top: 4px; margin-bottom: 20px; }
        .cat-row { margin-bottom: 12px; }
        .cat-row-head { display: flex; justify-content: space-between; font-size: 12.5px; margin-bottom: 5px; }
        .cat-bar-track {
          height: 7px; border-radius: 4px; background: var(--panel-raised); overflow: hidden;
        }
        .cat-bar-fill { height: 100%; border-radius: 4px; }
        .debrief-box {
          margin-top: 20px; padding: 14px 16px;
          background: var(--panel-raised); border-radius: 8px;
          font-size: 13px; line-height: 1.6;
        }
        .debrief-loading { color: var(--muted); font-style: italic; }
        .report-actions { display: flex; gap: 10px; margin-top: 22px; }

        @media (max-width: 760px) {
          .layout { flex-direction: column; }
          .sidebar { width: 100%; border-right: none; border-bottom: 1px solid var(--border); }
          .ticket-list { display: flex; overflow-x: auto; overflow-y: hidden; gap: 4px; max-height: 90px; }
          .ticket-row { flex-direction: column; align-items: flex-start; min-width: 130px; }
          .ticket-title { font-size: 11px; }
          .main { padding: 18px 16px; }
          .ticket-question { font-size: 16px; }
        }
      `}</style>

      <div className="header">
        <div>
          <div className="header-title">SOC Tier 2 / Sysadmin — Mock Shift</div>
          <div className="header-sub">Answer each ticket like a real interview. A senior analyst reviews and leaves feedback.</div>
        </div>
        <div className="header-stats">
          <span className="clock">{formatTime(elapsed)}</span>
          <span>Resolved <b>{resolvedCount}</b></span>
          <span>Escalated <b>{escalatedCount}</b></span>
          <span>Avg <b>{doneTickets.length ? avgScore.toFixed(1) : "—"}</b>/10</span>
          <button className="end-btn" onClick={endShift}>End Shift</button>
        </div>
      </div>

      <div className="layout">
        <div className="sidebar">
          <div className="chips">
            <button className={"chip" + (filter === "ALL" ? " chip-active" : "")} onClick={() => setFilter("ALL")}>
              ALL ({tickets.length})
            </button>
            {Object.keys(CATEGORIES).map((c) => (
              <button
                key={c}
                className={"chip" + (filter === c ? " chip-active" : "")}
                onClick={() => setFilter(c)}
              >
                {c} ({tickets.filter((t) => t.cat === c).length})
              </button>
            ))}
          </div>
          <div className="ticket-list">
            {visibleTickets.map((t) => (
              <button
                key={t.id}
                className={"ticket-row" + (t.id === activeId ? " active" : "")}
                onClick={() => setActiveId(t.id)}
              >
                <span className="priority-dot" style={{ background: PRIORITY_COLORS[t.priority] }} />
                <span className="ticket-id">{t.id}</span>
                <span className="ticket-title">{t.title}</span>
                <StatusGlyph ticket={t} />
              </button>
            ))}
          </div>
        </div>

        <div className="main">
          {allDone && !reportOpen && (
            <div className="banner">
              <span>All 30 tickets cleared for this shift.</span>
              <button className="btn-primary" onClick={endShift}>View Shift Report</button>
            </div>
          )}

          {!activeTicket && <div className="empty-state">Select a ticket from the queue to begin.</div>}

          {activeTicket && (
            <div>
              <div className="ticket-meta">
                <span className="meta-id">{activeTicket.id}</span>
                <span className="pill" style={{ borderColor: PRIORITY_COLORS[activeTicket.priority], color: PRIORITY_COLORS[activeTicket.priority], border: "1px solid" }}>
                  {activeTicket.priority}
                </span>
                <span className="pill" style={{ borderColor: CATEGORIES[activeTicket.cat].color, color: CATEGORIES[activeTicket.cat].color, border: "1px solid" }}>
                  {CATEGORIES[activeTicket.cat].label}
                </span>
              </div>

              <div className="ticket-question">{activeTicket.question}</div>

              {(activeTicket.status === "open" || activeTicket.status === "error") && (
                <div>
                  <textarea
                    className="answer-box"
                    placeholder="Type your answer as you would out loud in a real interview..."
                    value={activeTicket.answer}
                    onChange={(e) => handleAnswerChange(activeTicket.id, e.target.value)}
                  />
                  <div className="action-row">
                    <button
                      className="btn-primary"
                      disabled={!activeTicket.answer.trim()}
                      onClick={() => submitAnswer(activeTicket.id)}
                    >
                      Submit Answer
                    </button>
                    <button className="btn-ghost" onClick={() => skipTicket(activeTicket.id)}>
                      Skip — I don't know
                    </button>
                    <button className="btn-ghost hint-toggle" onClick={() => toggleHint(activeTicket.id)}>
                      {activeTicket.hintShown ? "Hide Hint" : "💡 Hint"}
                    </button>
                  </div>
                  {activeTicket.hintShown && <div className="hint-box">{activeTicket.hint}</div>}
                  {activeTicket.status === "error" && (
                    <div className="error-box">
                      {activeTicket.errorMsg}{" "}
                      <button className="btn-ghost" style={{ marginLeft: 8 }} onClick={() => retryTicket(activeTicket.id)}>
                        Try again
                      </button>
                    </div>
                  )}
                </div>
              )}

              {activeTicket.status === "reviewing" && (
                <div className="reviewing-note">
                  <span className="dots"><span>.</span><span>.</span><span>.</span></span>
                  Senior analyst reviewing your answer
                </div>
              )}

              {activeTicket.status === "done" && (
                <div>
                  <div className="answer-quote">
                    <div className="answer-quote-label">Your Answer</div>
                    {activeTicket.answer}
                  </div>

                  <div className="stamp-wrap">
                    <div className="stamp" style={{ "--stamp-color": verdictColorVar(activeTicket.verdict) }}>
                      {activeTicket.verdict === "solid" && "✓ Resolved"}
                      {activeTicket.verdict === "partial" && "▲ Follow-up needed"}
                      {activeTicket.verdict === "gap" && "✕ Escalated"}
                    </div>
                  </div>

                  <div className="review-panel" style={{ borderLeft: "4px solid " + verdictColorVar(activeTicket.verdict) }}>
                    <div className="review-header">
                      <span className="review-title">Senior Analyst Review</span>
                      <span>
                        <span className="verdict-label" style={{ color: verdictColorVar(activeTicket.verdict) }}>
                          {verdictLabel(activeTicket.verdict)}
                        </span>
                        <span className="score-badge" style={{ color: verdictColorVar(activeTicket.verdict) }}>
                          {activeTicket.score}/10
                        </span>
                      </span>
                    </div>

                    {activeTicket.strengths.length > 0 && (
                      <div className="feedback-section">
                        <div className="feedback-label" style={{ color: "var(--solid)" }}>What You Got Right</div>
                        <ul className="feedback-list">
                          {activeTicket.strengths.map((s, i) => <li key={i}>{s}</li>)}
                        </ul>
                      </div>
                    )}

                    {activeTicket.verdict === "partial" && activeTicket.gaps.length > 0 && (
                      <div className="feedback-section">
                        <div className="feedback-label" style={{ color: "var(--partial)" }}>What Was Missing</div>
                        <ul className="feedback-list">
                          {activeTicket.gaps.map((g, i) => <li key={i}>{g}</li>)}
                        </ul>
                      </div>
                    )}

                    {activeTicket.verdict === "partial" && activeTicket.correction && (
                      <div className="feedback-section">
                        <div className="feedback-label" style={{ color: "var(--partial)" }}>Correction</div>
                        <div className="correction-box">{activeTicket.correction}</div>
                      </div>
                    )}

                    {activeTicket.verdict === "gap" && activeTicket.explanation && (
                      <div className="feedback-section">
                        <div className="feedback-label" style={{ color: "var(--gap)" }}>Why This Isn't Right</div>
                        <div className="explanation-box">{activeTicket.explanation}</div>
                      </div>
                    )}

                    {activeTicket.memoryTip && (
                      <div className="feedback-section">
                        <div className="feedback-label" style={{ color: "var(--active)" }}>How To Remember It</div>
                        <div className="memtip-box">💡 {activeTicket.memoryTip}</div>
                      </div>
                    )}

                    <div className="feedback-section">
                      <div className="feedback-label" style={{ color: "var(--muted)" }}>Model Answer</div>
                      <div className="model-answer">{activeTicket.modelAnswer}</div>
                    </div>

                    <button className="btn-ghost next-btn" onClick={() => goToNextOpen(activeTicket.id)}>
                      Next open ticket →
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {reportOpen && (
            <div className="report-overlay">
              <div className="report-panel">
                <div className="report-title">End of Shift Report</div>
                <div className="report-sub">
                  {tickets.length - remainingCount} of {tickets.length} tickets worked · {formatTime(elapsed)} on shift
                </div>

                <div className="report-score">{doneTickets.length ? avgScore.toFixed(1) : "—"}</div>
                <div className="report-score-label">Overall average score out of 10</div>

                {Object.keys(CATEGORIES).map((c) => {
                  const avg = catAvg(c);
                  return (
                    <div className="cat-row" key={c}>
                      <div className="cat-row-head">
                        <span>{CATEGORIES[c].label}</span>
                        <span style={{ color: "var(--muted)" }}>{avg === null ? "not attempted" : avg.toFixed(1) + "/10"}</span>
                      </div>
                      <div className="cat-bar-track">
                        <div
                          className="cat-bar-fill"
                          style={{ width: (avg === null ? 0 : avg * 10) + "%", background: CATEGORIES[c].color }}
                        />
                      </div>
                    </div>
                  );
                })}

                <div className="debrief-box">
                  {debriefLoading ? (
                    <span className="debrief-loading">Writing your debrief...</span>
                  ) : (
                    debrief
                  )}
                </div>

                <div className="report-actions">
                  <button className="btn-primary" onClick={restartShift}>Restart Shift</button>
                  <button className="btn-ghost" onClick={() => setReportOpen(false)}>Back to Tickets</button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
