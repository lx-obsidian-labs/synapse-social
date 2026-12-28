/* A single conversation canvas. Advanced controls live behind native disclosures. */
(() => {
  const $ = id => document.getElementById(id);
  const tabs = document.querySelector('body > .tabs');
  const content = document.querySelector('body > .content');
  const header = document.querySelector('body > .header');
  const page = document.querySelector('body > .page-bar');
  if (!tabs || !content || !header || !page) return;
  function disclosure(id, title, description, nodes) {
    const details = document.createElement('details'); details.id = id; details.className = 'hub-section';
    const summary = document.createElement('summary');
    const strong = document.createElement('strong'); strong.textContent = title;
    const small = document.createElement('span'); small.textContent = description;
    summary.append(strong, small);
    const body = document.createElement('div'); body.className = 'hub-section-body';
    for (const node of nodes.filter(Boolean)) {
      node.classList.remove('tab-content', 'active'); node.classList.add('embedded-feature'); body.append(node);
    }
    details.append(summary, body); return details;
  }
  const tools = $('tab-tools');
  const browserNodes = [...tools.children];
  const toolHub = document.createElement('div'); toolHub.className = 'hub-scroll';
  const heading = document.createElement('header'); heading.className = 'hub-heading';
  heading.innerHTML = '<h2>Tools</h2><p>Choose a capability when you need it. Everyday tasks start in Chat.</p>';
  toolHub.append(heading,
    disclosure('tools-browser', 'Browser actions', 'Navigate, read, extract and interact', browserNodes),
    disclosure('tools-skills', 'Workflow playbooks', 'Guidance and focused text workflows', [$('tab-skills')]),
    disclosure('tools-create', 'Post generator', 'Create and refine platform-ready copy', [$('tab-generate')]),
    disclosure('tools-content', 'Content helpers', 'Replies, hooks, repurposing and exports', [$('tab-content')])
  );
  tools.append(toolHub);
  const settings = $('tab-settings').querySelector('.settings-scroll');
  const mcp = $('mcp-settings');
  const memory = $('tab-memory');
  const profile = $('profile-bar');
  if (profile) settings.prepend(profile);
  settings.append(disclosure('settings-memory', 'Learned memory', 'Inspect or clear verified experience', [memory]));
  if (mcp) settings.insertBefore(disclosure('settings-integrations', 'Connected apps', 'MCP endpoints, credentials and tool discovery', [mcp]), settings.lastChild);
  // Collapse optional diagnostics and appearance, keeping AI setup straightforward.
  for (const card of [...settings.querySelectorAll(':scope > .settings-card')]) {
    const title = card.querySelector('.settings-title')?.textContent.trim();
    if (/Connection|Appearance|About/.test(title || '')) settings.insertBefore(disclosure('', title.replace(/^[^A-Za-z]+/, ''), 'Optional settings', [card]), settings.querySelector('#settings-integrations'));
  }
  const version = document.querySelector('.set-version');
  if (version) version.textContent = 'Synapse ' + chrome.runtime.getManifest().version + ' · LX Obsidian Labs';
  const shell = document.createElement('main'); shell.className = 'minimal-shell';
  const top = document.createElement('div'); top.className = 'minimal-top';
  const brand = document.createElement('div'); brand.className = 'minimal-brand'; brand.textContent = 'Synapse';
  const sub = document.createElement('small'); sub.textContent = 'v' + chrome.runtime.getManifest().version; brand.append(sub);
  top.append(brand, header); shell.append(top, tabs, page, content);
  const newChat = document.createElement('button'); newChat.className = 'new-chat'; newChat.textContent = '+';
  newChat.type = 'button'; newChat.title = 'New chat'; newChat.setAttribute('aria-label', 'New chat');
  newChat.addEventListener('click', () => document.dispatchEvent(new Event('synapse-new-chat')));
  top.insertBefore(newChat, header);
  document.body.prepend(shell);
  const syncPage = () => { page.hidden = !page.querySelector('.value')?.textContent.trim() || page.querySelector('.value')?.textContent.trim() === '—'; };
  new MutationObserver(syncPage).observe(page, { childList:true, subtree:true, characterData:true }); syncPage();
  const footer = document.querySelector('body > .app-footer'); if (footer) footer.remove();
  tabs.setAttribute('aria-label', 'Main navigation');
  for (const tab of tabs.querySelectorAll('.tab')) {
    const label = tab.dataset.tab;
    tab.textContent = label[0].toUpperCase() + label.slice(1);
    tab.setAttribute('aria-controls', 'tab-' + label);
  }
  const activity = disclosure('agent-activity', 'Activity', 'Plan, sources and execution details', [$('hud-log')]);
  activity.hidden = true;
  const plan = document.createElement('div'); plan.id = 'agent-plan'; activity.querySelector('.hub-section-body').prepend(plan);
  $('tab-chat').insertBefore(activity, $('chat-messages'));
  const intro = document.createElement('div'); intro.className = 'minimal-intro';
  intro.innerHTML = '<span class="minimal-spark" aria-hidden="true">◈</span><h2>What can I help you with?</h2><p>Ask a question, write something, or work on the page beside you.</p>';
  $('chat-messages').before(intro);
  const sync = () => {
    const hasMessages = $('chat-messages').children.length > 0;
    intro.hidden = hasMessages; $('suggestions').hidden = hasMessages;
  };
  new MutationObserver(sync).observe($('chat-messages'), { childList: true }); sync();


  // Bring intentionally selected page text into chat from the browser context menu.
  if (input && chrome.storage?.local) {
    let selectionConsumed = false;
    const consumeSelection = async pending => {
      if (selectionConsumed || !pending?.text || Date.now() - Number(pending.createdAt || 0) > 300000) return;
      selectionConsumed = true;
      const prompts = {
        explain: 'Explain this selected text in clear, simple language. Define unfamiliar terms and give an example if useful.',
        summarize: 'Summarize this selected text into its key points without losing important qualifications.',
        ask: 'I selected the following text from a webpage. Use it as context for my question:'
      };
      const source = pending.url ? '\\n\\nSource: ' + pending.url : '';
      input.value = (prompts[pending.action] || prompts.ask) + '\\n\\n' + pending.text + source;
      const mode = $('chat-mode');
      if (mode) mode.value = 'reply';
      input.focus();
      input.dispatchEvent(new Event('input', {bubbles:true}));
      await chrome.storage.local.remove('synapse_pending_selection');
    };
    chrome.storage.local.get('synapse_pending_selection').then(result => consumeSelection(result.synapse_pending_selection)).catch(() => {});
    chrome.storage.onChanged.addListener((changes, area) => {
      if (area === 'local' && changes.synapse_pending_selection?.newValue) consumeSelection(changes.synapse_pending_selection.newValue);
    });
  }

  // Slash-command palette: quick, discoverable actions inspired by modern AI sidebars.
  const composer = document.querySelector('.chat-input-area');
  const input = $('chat-input');
  if (composer && input && !document.getElementById('synapse-command-palette')) {
    const commands = [
      {name:'/summarize', label:'Summarize this page', description:'Key points with source URL', mode:'browser', prompt:'Summarize the current webpage. Extract the key points, important details and conclusions. Include the source URL.'},
      {name:'/extract', label:'Extract page data', description:'Headings, links, tables and structured data', mode:'browser', prompt:'Extract the visible page headings, links, tables and key structured data. Organize the results clearly and preserve source URLs.'},
      {name:'/research', label:'Research a topic', description:'Find and compare credible sources', mode:'browser', prompt:'Research this topic across multiple credible websites: '},
      {name:'/automate', label:'Automate a browser task', description:'Plan, act and verify each step', mode:'browser', prompt:'Complete this browser task using an observe, plan, execute and verify workflow: '},
      {name:'/translate', label:'Translate this page', description:'Translate visible page content', mode:'browser', prompt:'Translate the current webpage into '},
      {name:'/compare', label:'Compare information', description:'Compare this page with another source', mode:'browser', prompt:'Compare the information on the current webpage with this other source or topic: '},
      {name:'/new', label:'New conversation', description:'Start with a clean conversation', action:'new'},
      {name:'/help', label:'Show available commands', description:'Display command usage', action:'help'}
    ];
    const palette = document.createElement('div');
    palette.id = 'synapse-command-palette';
    palette.className = 'syn-command-palette';
    palette.hidden = true;
    palette.setAttribute('role', 'listbox');
    palette.setAttribute('aria-label', 'Synapse quick commands');
    const paletteHead = document.createElement('div');
    paletteHead.className = 'syn-command-heading';
    paletteHead.textContent = 'QUICK COMMANDS';
    const paletteList = document.createElement('div');
    paletteList.className = 'syn-command-list';
    const paletteFoot = document.createElement('div');
    paletteFoot.className = 'syn-command-foot';
    paletteFoot.textContent = '↑ ↓ navigate · Enter select · Esc close';
    palette.append(paletteHead, paletteList, paletteFoot);
    composer.prepend(palette);
    let visibleCommands = commands;
    let activeIndex = 0;
    function renderCommands(query) {
      visibleCommands = commands.filter(command => (command.name + ' ' + command.label + ' ' + command.description).toLowerCase().includes(query.toLowerCase()));
      activeIndex = Math.min(activeIndex, Math.max(0, visibleCommands.length - 1));
      paletteList.replaceChildren();
      visibleCommands.forEach((command, index) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'syn-command-option' + (index === activeIndex ? ' active' : '');
        button.setAttribute('role', 'option');
        button.setAttribute('aria-selected', String(index === activeIndex));
        const name = document.createElement('span'); name.className = 'syn-command-name'; name.textContent = command.name;
        const detail = document.createElement('span'); detail.className = 'syn-command-detail';
        const title = document.createElement('strong'); title.textContent = command.label;
        const description = document.createElement('small'); description.textContent = command.description;
        detail.append(title, description); button.append(name, detail);
        button.addEventListener('mouseenter', () => { activeIndex = index; updateActive(); });
        button.addEventListener('click', () => chooseCommand(command));
        paletteList.append(button);
      });
      if (!visibleCommands.length) {
        const empty = document.createElement('div'); empty.className = 'syn-command-empty'; empty.textContent = 'No matching command'; paletteList.append(empty);
      }
    }
    function updateActive() {
      [...paletteList.querySelectorAll('.syn-command-option')].forEach((node, index) => {
        node.classList.toggle('active', index === activeIndex);
        node.setAttribute('aria-selected', String(index === activeIndex));
      });
    }
    function hidePalette() { palette.hidden = true; }
    function chooseCommand(command) {
      hidePalette();
      if (command.action === 'new') { document.dispatchEvent(new Event('synapse-new-chat')); return; }
      if (command.action === 'help') {
        input.value = 'Show me the available Synapse commands, browser capabilities, and the difference between chat-only and browser execution.';
        input.focus(); return;
      }
      const raw = input.value.trim();
      const args = raw.slice(command.name.length).trim();
      input.value = command.prompt + (args ? args : '');
      const mode = $('chat-mode');
      if (mode) mode.value = command.mode;
      input.focus();
      input.setSelectionRange(input.value.length, input.value.length);
      input.dispatchEvent(new Event('input', {bubbles:true}));
    }
    input.addEventListener('input', () => {
      const value = input.value.trimStart();
      if (!value.startsWith('/') || /\s/.test(value.slice(1))) { hidePalette(); return; }
      renderCommands('/' + value.slice(1));
      palette.hidden = false;
    });
    input.addEventListener('keydown', event => {
      if (palette.hidden) return;
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault(); event.stopImmediatePropagation();
        if (visibleCommands.length) {
          activeIndex = (activeIndex + (event.key === 'ArrowDown' ? 1 : -1) + visibleCommands.length) % visibleCommands.length;
          updateActive();
        }
      } else if (event.key === 'Enter' && !event.shiftKey) {
        event.preventDefault(); event.stopImmediatePropagation();
        if (visibleCommands[activeIndex]) chooseCommand(visibleCommands[activeIndex]);
      } else if (event.key === 'Escape') {
        event.preventDefault(); event.stopImmediatePropagation(); hidePalette();
      }
    }, true);
    document.addEventListener('click', event => {
      if (!palette.contains(event.target) && event.target !== input) hidePalette();
    });
  }

  // Skills are an optional Tools section; selecting a workflow brings its studio into view.
  document.addEventListener('synapse-open-studio', () => {
    $('tools-skills').open = true;
    document.querySelector('.skill-studio')?.scrollIntoView({ block: 'start', behavior: 'smooth' });
  });
})();
