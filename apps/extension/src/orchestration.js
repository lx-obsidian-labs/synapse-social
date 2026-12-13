/* Small deterministic routing and run limits. No model call is needed to choose
 * between a text response and a browser task. Shared by UI and regression tests. */
;(function (root) {
  function artworkGoal(objective) {
    const text = String(objective || '');
    if (/\b(research|review|critique|compare|explain|analy[sz]e)\b/i.test(text)) return false;
    if (/\b(brief|storyboard|plan|prompt|description|copy|caption)\b/i.test(text) && !/\b(render|download)\b/i.test(text)) return false;
    return /\b(create|generate|design|render|download|make)\b[\s\S]*\b(image|images|logo|logos|poster|posters|flyer|flyers|artwork|graphic|graphics|png)\b/i.test(text);
  }
  function route(objective, mode = 'auto') {
    if (mode === 'browser') return { kind: 'browser', reason: 'Browser mode selected' };
    if (mode === 'reply') return { kind: 'reply', reason: 'Reply mode selected' };
    const text = String(objective || '').trim();
    const browser = /\b(research|browse|navigate|visit|click|scroll|download|upload|extract)\b/i.test(text) ||
      /https?:\/\//i.test(text) || /\b(this|current|active)\s+(web\s*)?(page|tab|site)\b/i.test(text) ||
      /\b(open|check|read|send|reply|archive|delete|manage)\b[\s\S]*\b(gmail|inbox|email|mail|dashboard|website|youtube|browser)\b/i.test(text) ||
      /\b(on|in|using)\s+(chatgpt|canva|facebook|linkedin|youtube|instagram)\b/i.test(text) || artworkGoal(text);
    return browser ? { kind: 'browser', reason: 'Task needs live browser evidence or interaction' }
      : { kind: 'reply', reason: 'A direct text response is sufficient' };
  }
  function delegatesToChat(objective) {
    const text = String(objective || '');
    if (/\b(read|summari[sz]e|extract|inspect)\b/i.test(text) && !/\b(send|type|ask)\b/i.test(text)) return false;
    return artworkGoal(text) || /\b(ask|tell|send|type|message)\b/i.test(text);
  }
  class RunLimitError extends Error {
    constructor(message, code = 'RUN_LIMIT') { super(message); this.code = code; }
  }
  class RunBudget {
    constructor({ maxTurns = 60, maxErrors = 3, maxVerification = 3, maxMs = 600000, now = Date.now } = {}) {
      this.now = now; this.deadline = now() + maxMs;
      this.maxTurns = maxTurns; this.maxErrors = maxErrors; this.maxVerification = maxVerification;
      this.turns = 0; this.errors = 0; this.verifications = 0; this.stopped = false;
    }
    check() {
      if (this.stopped) throw new RunLimitError('Stopped by user.', 'RUN_STOPPED');
      if (this.now() >= this.deadline) throw new RunLimitError('Task reached its time limit. No further actions were started.');
    }
    beginTurn() {
      this.check();
      if (this.turns >= this.maxTurns) throw new RunLimitError('Task reached its planning-turn limit without verified completion.');
      return ++this.turns;
    }
    failTurn() {
      if (++this.errors >= this.maxErrors) throw new RunLimitError('Repeated orchestration errors. Stopped after ' + this.errors + ' failed turns.');
    }
    progress() { this.errors = 0; }
    rejectCompletion() {
      if (++this.verifications >= this.maxVerification) throw new RunLimitError('Completion could not be verified after ' + this.verifications + ' attempts.');
    }
    stop() { this.stopped = true; }
  }

  // Parse one model action without greedy-regex truncation. Model output may be
  // fenced, contain explanatory text, or include braces inside JSON strings.
  const ACTION_TYPES = new Set([
    'click','type','navigate','scroll','wait','extract','observe','done','search',
    'back','forward','key','select','check','upload','save','copy','find','reload',
    'print','zoom','dismiss','iframe','data','parse','read','summarize','translate',
    'contacts','tabs','export','clean','design','login','create_account',
    'download_image','gmail','media'
  ]);
  function parseAction(raw) {
    const text = String(raw || '').replace(/\u0000/g, '').trim();
    if (!text) return null;
    const candidates = [];
    // Prefer fenced JSON blocks, then scan for balanced object boundaries.
    for (const match of text.matchAll(/```(?:json)?\s*([\s\S]*?)```/gi)) candidates.push(match[1]);
    candidates.push(text);
    for (const candidate of candidates) {
      for (let i = 0; i < candidate.length; i++) {
        if (candidate[i] !== '{') continue;
        let depth = 0, quoted = false, escaped = false;
        for (let j = i; j < candidate.length; j++) {
          const ch = candidate[j];
          if (quoted) {
            if (escaped) escaped = false;
            else if (ch === '\\') escaped = true;
            else if (ch === '"') quoted = false;
            continue;
          }
          if (ch === '"') quoted = true;
          else if (ch === '{') depth++;
          else if (ch === '}' && --depth === 0) {
            try {
              const value = JSON.parse(candidate.slice(i, j + 1));
              if (value && typeof value === 'object' && !Array.isArray(value) &&
                  typeof value.type === 'string' && ACTION_TYPES.has(value.type)) {
                return {
                  type: value.type,
                  target: value.target == null ? '' : String(value.target),
                  value: value.value == null ? '' : String(value.value)
                };
              }
            } catch {}
            break;
          }
        }
      }
    }
    // Backward-compatible compact action syntax. Unknown tool names are
    // rejected; silently converting them to "extract" can cause false progress.
    const simple = text.match(/ACTION:\s*([a-z_]+)\s*(?:\|\s*([^|\n]*))?(?:\|\s*([\s\S]*))?/i);
    if (simple) {
      const type = simple[1].toLowerCase();
      if (ACTION_TYPES.has(type)) return { type, target: (simple[2] || '').trim(), value: (simple[3] || '').trim() };
    }
    const tool = text.match(/\[TOOL:\s*(\w+)\s*:\s*([\s\S]*?)\]/i);
    if (tool) {
      const args = tool[2].split('|').map(part => part.trim());
      const map = { click_element:'click', fill_input:'type', simulate_typing:'type',
        navigate_to:'navigate', scroll_to_element:'scroll', scroll_to_bottom:'scroll',
        wait:'wait', observe_page:'observe', get_page_text:'extract' };
      const type = map[tool[1].toLowerCase()];
      if (type) return { type, target: args[0] || '', value: args[1] || '' };
    }
    return null;
  }

  const api = { route, artworkGoal, delegatesToChat, parseAction, RunBudget, RunLimitError };
  root.SynapseOrchestrator = api;
  if (typeof module !== 'undefined') module.exports = api;
})(globalThis);
