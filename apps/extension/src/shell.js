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
  const automationHost = document.createElement('div');
  automationHost.id = 'synapse-automations-host';
  automationHost.className = 'automation-host';
  toolHub.append(disclosure('tools-automations', 'Automations', 'Save and rerun plain-language browser tasks', [automationHost]));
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
  const newChat = document.createElement('button'); newChat.className = 'new-chat'; newChat.innerHTML = "<svg class=\"syn-icon\" viewBox=\"0 0 24 24\" width=\"18\" height=\"18\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M12 5v14M5 12h14\"/></svg>";
  newChat.type = 'button'; newChat.title = 'New chat'; newChat.setAttribute('aria-label', 'New chat');
  newChat.addEventListener('click', () => document.dispatchEvent(new Event('synapse-new-chat')));
  top.insertBefore(newChat, header);
  document.body.prepend(shell);
  const syncPage = () => { page.hidden = !page.querySelector('.value')?.textContent.trim() || page.querySelector('.value')?.textContent.trim() === '—'; };
  new MutationObserver(syncPage).observe(page, { childList:true, subtree:true, characterData:true }); syncPage();
  const footer = document.querySelector('body > .app-footer'); if (footer) footer.remove();
  tabs.classList.add('syn-nav');
  tabs.setAttribute('aria-label', 'Main navigation');
  tabs.setAttribute('role', 'tablist');
  const navIcons = {chat:"<svg class=\"syn-icon\" viewBox=\"0 0 24 24\" width=\"18\" height=\"18\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8v.5Z\"/></svg>",tools:"<svg class=\"syn-icon\" viewBox=\"0 0 24 24\" width=\"18\" height=\"18\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M14.7 6.3a5 5 0 0 0-6.4 6.4L3 18l3 3 5.3-5.3a5 5 0 0 0 6.4-6.4L14 13l-3-3 3.7-3.7Z\"/></svg>",settings:"<svg class=\"syn-icon\" viewBox=\"0 0 24 24\" width=\"18\" height=\"18\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z\"/><path d=\"M19.4 15a8 8 0 0 0 0-2l1.4-1.1-1.4-2.4-1.7.6a8 8 0 0 0-1.7-1L15.7 7h-2.8l-.3 2.1a8 8 0 0 0-1.7 1l-1.7-.6-1.4 2.4L9.2 13a8 8 0 0 0 0 2l-1.4 1.1 1.4 2.4 1.7-.6a8 8 0 0 0 1.7 1l.3 2.1h2.8l.3-2.1a8 8 0 0 0 1.7-1l1.7.6 1.4-2.4L19.4 15Z\"/></svg>"};
  for (const tab of tabs.querySelectorAll('.tab')) {
    const label = tab.dataset.tab, title = label[0].toUpperCase() + label.slice(1);
    tab.innerHTML = navIcons[label] || "<svg class=\"syn-icon\" viewBox=\"0 0 24 24\" width=\"18\" height=\"18\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"m12 3 1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2L12 3Z\"/><path d=\"m19 14 1 2.5 2.5 1-2.5 1L19 21l-1-2.5-2.5-1 2.5-1L19 14Z\"/></svg>";
    tab.setAttribute('aria-label', title);
    tab.setAttribute('title', title);
    tab.setAttribute('aria-controls', 'tab-' + label);
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-selected', tab.classList.contains('active') ? 'true' : 'false');
  }
  const toolIcons = {scroll_to_bottom:'download',scroll_to_top:'refresh',scroll_to_element:'search',scroll_load_more:'layers',navigate_to:'globe',open_tab:'plus',switch_tab:'layers',close_tab:'trash',list_tabs:'layers',download_url:'download',list_downloads:'download',click_element:'mouse',click_all_buttons_matching:'mouse',find_and_click:'search',hide_element:'shield',fill_input:'keyboard',simulate_typing:'keyboard',get_page_text:'file',extract_images:'layers',extract_links:'link',extract_video_sources:'file',get_page_stats:'layers',copy_all_text:'file',highlight_elements:'sparkles',count_elements:'layers'};
  const iconPaths = {"message":"<path d=\"M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8v.5Z\"/>","wrench":"<path d=\"M14.7 6.3a5 5 0 0 0-6.4 6.4L3 18l3 3 5.3-5.3a5 5 0 0 0 6.4-6.4L14 13l-3-3 3.7-3.7Z\"/>","settings":"<path d=\"M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z\"/><path d=\"M19.4 15a8 8 0 0 0 0-2l1.4-1.1-1.4-2.4-1.7.6a8 8 0 0 0-1.7-1L15.7 7h-2.8l-.3 2.1a8 8 0 0 0-1.7 1l-1.7-.6-1.4 2.4L9.2 13a8 8 0 0 0 0 2l-1.4 1.1 1.4 2.4 1.7-.6a8 8 0 0 0 1.7 1l.3 2.1h2.8l.3-2.1a8 8 0 0 0 1.7-1l1.7.6 1.4-2.4L19.4 15Z\"/>","plus":"<path d=\"M12 5v14M5 12h14\"/>","search":"<circle cx=\"11\" cy=\"11\" r=\"7\"/><path d=\"m20 20-4-4\"/>","globe":"<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M3 12h18M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18\"/>","mouse":"<rect x=\"5\" y=\"3\" width=\"14\" height=\"18\" rx=\"7\"/><path d=\"M12 3v6\"/>","keyboard":"<rect x=\"2\" y=\"6\" width=\"20\" height=\"12\" rx=\"2\"/><path d=\"M6 10h.01M10 10h.01M14 10h.01M18 10h.01M8 14h8\"/>","file":"<path d=\"M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z\"/><path d=\"M14 2v6h6M8 13h8M8 17h8\"/>","sparkles":"<path d=\"m12 3 1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2L12 3Z\"/><path d=\"m19 14 1 2.5 2.5 1-2.5 1L19 21l-1-2.5-2.5-1 2.5-1L19 14Z\"/>","download":"<path d=\"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4\"/><path d=\"m7 10 5 5 5-5M12 15V3\"/>","link":"<path d=\"M10 13a5 5 0 0 0 7.1 0l3-3A5 5 0 0 0 13 2.9l-1.7 1.7\"/><path d=\"M14 11a5 5 0 0 0-7.1 0l-3 3A5 5 0 0 0 11 21.1l1.7-1.7\"/>","layers":"<path d=\"m12 2 9 5-9 5-9-5 9-5Z\"/><path d=\"m3 12 9 5 9-5M3 17l9 5 9-5\"/>","shield":"<path d=\"M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z\"/><path d=\"m9 12 2 2 4-4\"/>","refresh":"<path d=\"M20 7v5h-5M4 17v-5h5\"/><path d=\"M5.6 9A7 7 0 0 1 18 6l2 6M4 12l2 6a7 7 0 0 0 12.4-3\"/>","trash":"<path d=\"M3 6h18M8 6V4h8v2m3 0-1 14H6L5 6m4 4v6m6-6v6\"/>"};
  for (const button of document.querySelectorAll('button.tool-btn[data-tool],button.tool-btn[data-browser]')) {
    const action = button.dataset.tool || button.dataset.browser;
    const label = button.textContent.replace(/^\p{Extended_Pictographic}+/u, '').trim();
    const path = iconPaths[toolIcons[action] || 'sparkles'];
    button.innerHTML = '<svg class="syn-icon" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + path + '</svg><span>' + label + '</span>';
    button.title = label;
  }
  const headingIcons = {'⚡':'sparkles','🌐':'globe','🖱️':'mouse','⌨️':'keyboard','📋':'file','🔍':'search','🎬':'file','🛠️':'wrench','🔑':'shield','🛰️':'globe','🔌':'link','🎨':'sparkles'};
  for (const node of document.querySelectorAll('.tool-section-title > span:first-child,.settings-title > span:first-child')) {
    const path = iconPaths[headingIcons[node.textContent.trim()]];
    if (path) node.innerHTML = '<svg class="syn-icon" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + path + '</svg>';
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
  const input = $('chat-input');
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
