/* Plain-language automation library for the Synapse extension side panel. */
(() => {
  const root = document.querySelector('#tab-tools .tools-scroll');
  if (!root || document.getElementById('synapse-automations')) return;

  const STORE = 'synapse_automations_v1';
  const templates = [
    { name: 'Download a report', category: 'Files', goal: 'Open the relevant report page, locate the most recent report matching my description, download the actual file, and verify that Chrome reports the download as complete. Ask me before submitting forms or changing account settings. Report the filename and result.' },
    { name: 'Research a topic', category: 'Research', goal: 'Research this topic using multiple credible sources. Compare the findings, preserve source URLs, distinguish facts from uncertainty, and give me a concise evidence-based summary: [topic]' },
    { name: 'Work in Canva', category: 'Canva', goal: 'Use the currently open Canva workspace to complete this design task. Inspect the current design and available controls first, preserve existing brand assets and layout unless I ask for changes, and verify the visible result before reporting completion: [describe the design task]' },
    { name: 'Extract page information', category: 'Browser', goal: 'Read the current webpage and extract the information I specify. Organize the result into a clear table, retain source URLs, and mark unavailable information instead of guessing: [what to extract]' },
  ];

  const panel = document.createElement('section');
  panel.id = 'synapse-automations';
  panel.className = 'skill-studio';
  panel.setAttribute('aria-labelledby', 'synapse-automations-title');
  panel.innerHTML = `
    <header class="skills-hero">
      <h2 id="synapse-automations-title">Automations</h2>
      <p>Describe a task once. Save it and run it again whenever you need it.</p>
    </header>
    <h3>Start with a template</h3>
    <div id="synapse-automation-templates" class="skills-grid"></div>
    <div class="skill-studio" style="margin-top:14px">
      <h3>Create an automation</h3>
      <label for="synapse-automation-name">Name</label>
      <input id="synapse-automation-name" type="text" maxlength="80" placeholder="e.g. Download my monthly report">
      <label for="synapse-automation-goal" style="margin-top:10px">What should Synapse do?</label>
      <textarea id="synapse-automation-goal" rows="5" maxlength="8000" placeholder="Describe the result you want in ordinary language. Include the website, file or task details that matter."></textarea>
      <div class="skill-actions">
        <button type="button" id="synapse-automation-save" class="btn btn-primary">Save automation</button>
        <button type="button" id="synapse-automation-clear" class="btn btn-secondary">Clear</button>
      </div>
      <p id="synapse-automation-status" role="status" aria-live="polite"></p>
    </div>
    <div style="margin-top:18px">
      <h3>Your automations</h3>
      <p class="skills-note">Saved instructions run through Synapse's existing browser agent. Sensitive actions still require the agent's normal safeguards.</p>
      <div id="synapse-automation-list" class="skills-grid"></div>
    </div>
  `;
  root.insertBefore(panel, root.children[1] || null);

  const $ = id => document.getElementById(id);
  const nameInput = $('synapse-automation-name');
  const goalInput = $('synapse-automation-goal');
  const status = $('synapse-automation-status');
  let items = [];
  let editingId = null;

  const say = message => { status.textContent = message; };
  const persist = async () => {
    await chrome.storage.local.set({ [STORE]: items });
  };
  const fill = (name, goal) => {
    nameInput.value = name;
    goalInput.value = goal;
    goalInput.focus();
    say('Template loaded. Adjust the details, then save it to Your automations.');
  };

  for (const template of templates) {
    const card = document.createElement('article');
    card.className = 'skill-card';
    const category = document.createElement('span');
    category.className = 'skill-badge';
    category.textContent = template.category;
    const title = document.createElement('h3');
    title.textContent = template.name;
    const description = document.createElement('p');
    description.textContent = template.goal;
    const actions = document.createElement('div');
    actions.className = 'skill-actions';
    const use = document.createElement('button');
    use.type = 'button';
    use.className = 'btn btn-secondary';
    use.textContent = 'Use template';
    use.addEventListener('click', () => fill(template.name, template.goal));
    actions.append(use);
    card.append(category, title, description, actions);
    $('synapse-automation-templates').append(card);
  }

  function render() {
    const list = $('synapse-automation-list');
    list.replaceChildren();
    if (!items.length) {
      const empty = document.createElement('p');
      empty.className = 'skills-note';
      empty.textContent = 'No saved automations yet. Choose a template or describe your own above.';
      list.append(empty);
      return;
    }
    for (const item of items) {
      const card = document.createElement('article');
      card.className = 'skill-card';
      const title = document.createElement('h3');
      title.textContent = item.name;
      const goal = document.createElement('p');
      goal.textContent = item.goal;
      const meta = document.createElement('small');
      meta.className = 'skill-runtime';
      meta.textContent = item.lastRunAt ? 'Last started: ' + new Date(item.lastRunAt).toLocaleString() : 'Saved · not run yet';
      const actions = document.createElement('div');
      actions.className = 'skill-actions';
      const run = document.createElement('button');
      run.type = 'button';
      run.className = 'btn btn-primary';
      run.textContent = 'Run';
      run.addEventListener('click', async () => {
        if (typeof window.synapse?.sendChatMessage !== 'function') {
          say('The Synapse chat engine is not ready. Reload the extension and try again.');
          return;
        }
        run.disabled = true;
        run.textContent = 'Starting…';
        document.querySelector('.tab[data-tab="chat"]')?.click();
        const mode = $('chat-mode');
        if (mode) mode.value = 'browser';
        try {
          items = items.map(entry => entry.id === item.id ? { ...entry, lastRunAt: new Date().toISOString() } : entry);
          await persist();
          render();
          say('Automation sent to Synapse. Check the chat for its progress and verified result.');
          await window.synapse.sendChatMessage(item.goal);
        } catch (error) {
          say('Could not start automation: ' + (error?.message || String(error)));
        } finally {
          run.disabled = false;
          run.textContent = 'Run';
        }
      });
      const edit = document.createElement('button');
      edit.type = 'button';
      edit.className = 'btn btn-secondary';
      edit.textContent = 'Edit';
      edit.addEventListener('click', () => {
        editingId = item.id;
        fill(item.name, item.goal);
        $('synapse-automation-save').textContent = 'Update automation';
      });
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.className = 'btn btn-secondary';
      remove.textContent = 'Delete';
      remove.addEventListener('click', async () => {
        items = items.filter(entry => entry.id !== item.id);
        await persist();
        render();
        say('Automation deleted.');
      });
      actions.append(run, edit, remove);
      card.append(title, goal, meta, actions);
      list.append(card);
    }
  }

  $('synapse-automation-save').addEventListener('click', async () => {
    const name = nameInput.value.trim();
    const goal = goalInput.value.trim();
    if (!name || !goal) { say('Add a name and describe what Synapse should do.'); return; }
    if (editingId) {
      items = items.map(item => item.id === editingId ? { ...item, name, goal, updatedAt: new Date().toISOString() } : item);
      editingId = null;
    } else {
      items.unshift({ id: crypto.randomUUID(), name, goal, createdAt: new Date().toISOString(), lastRunAt: null });
    }
    try {
      await persist();
      render();
      nameInput.value = '';
      goalInput.value = '';
      $('synapse-automation-save').textContent = 'Save automation';
      say('Automation saved in this browser profile.');
    } catch (error) {
      say('Could not save automation: ' + (error?.message || String(error)));
    }
  });
  $('synapse-automation-clear').addEventListener('click', () => {
    editingId = null;
    nameInput.value = '';
    goalInput.value = '';
    $('synapse-automation-save').textContent = 'Save automation';
    say('');
  });

  chrome.storage.local.get(STORE).then(data => {
    items = Array.isArray(data[STORE]) ? data[STORE].filter(item =>
      item && typeof item.id === 'string' && typeof item.name === 'string' && typeof item.goal === 'string'
    ) : [];
    render();
  }).catch(error => say('Could not load saved automations: ' + (error?.message || String(error))));
})();
