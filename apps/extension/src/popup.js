    const connection = document.getElementById('popup-connection')
    const connectionLabel = document.getElementById('popup-connection-label')
    const setConnection = (state, label) => {
      connection.classList.remove('is-checking', 'is-connected', 'is-warning', 'is-error')
      connection.classList.add('is-' + state)
      connectionLabel.textContent = label
    }
    setConnection('checking', 'Checking…')
    const pageAvatar = document.getElementById('page-avatar')
    const pageName = document.getElementById('page-name')
    const pageStatus = document.getElementById('page-status')
    const pageTypeDisplay = document.getElementById('page-type-display')
    const actionsContainer = document.getElementById('actions-container')
    const openPanel = document.getElementById('open-panel')
    const settingsLink = document.getElementById('settings-link')
    document.getElementById('popup-version').textContent = 'v' + chrome.runtime.getManifest().version + ' · LX Obsidian Labs'

    const pageActions = {
      page: [
        { label: 'Extract Page Data', icon: 'file', action: 'extract' },
        { label: 'Generate Content', icon: 'sparkles', action: 'generate' },
        { label: 'Open Tools', icon: 'wrench', action: 'tools' },
      ],
      unknown: [
        { label: 'Use Synapse', icon: 'message', action: 'open' },
      ],
    }

    const pageTypeLabels = {
      page: 'Webpage', unknown: 'Unknown',
    }

    const pageTypeBadges = {
      page: 'badge-page', unknown: 'badge-unknown',
    }

    function updatePopup(pageType) {
      const label = pageTypeLabels[pageType] || 'Unknown'
      const badgeClass = pageTypeBadges[pageType] || 'badge-unknown'

      pageTypeDisplay.innerHTML = `<span class="badge ${badgeClass}">${label}</span>`

      const existingBtns = actionsContainer.querySelectorAll('.context-action')
      existingBtns.forEach(b => b.remove())

      const actions = pageActions[pageType] || pageActions.unknown
      actions.forEach(a => {
        const btn = document.createElement('button')
        btn.className = 'btn btn-secondary context-action'
        btn.textContent = a.label
        btn.addEventListener('click', () => {
          chrome.runtime.sendMessage({ type: 'OPEN_SIDEPANEL' })
          window.close()
        })
        actionsContainer.appendChild(btn)
      })
    }

    openPanel.addEventListener('click', () => {
      chrome.runtime.sendMessage({ type: 'OPEN_SIDEPANEL' })
      window.close()
    })

    settingsLink.addEventListener('click', () => {
      chrome.runtime.sendMessage({ type: 'OPEN_SIDEPANEL' })
      window.close()
    })

    // Detect page on popup open
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (!tabs[0]?.id) {
        pageStatus.textContent = 'No active tab'
        setConnection('error', 'Unavailable')
        return
      }

      const activeUrl = tabs[0].url || ''
      const restrictedPage = /^(chrome|edge|about|devtools|chrome-extension):\/\//i.test(activeUrl) ||
        /chromewebstore\.google\.com/i.test(activeUrl)
      chrome.tabs.sendMessage(tabs[0].id, { type: 'SYNAPSE_PING' }, (response) => {
        if (chrome.runtime.lastError || !response?.active) {
          pageAvatar.textContent = '?'
          if (restrictedPage) {
            pageStatus.textContent = 'Browser-restricted page'
            setConnection('warning', 'Restricted page')
          } else {
            pageStatus.textContent = 'Refresh this webpage to connect Synapse'
            setConnection('error', 'Not connected')
          }
          updatePopup('unknown')
          return
        }

        setConnection('connected', 'Connected')
        pageStatus.textContent = 'Page connection ready'
        pageAvatar.textContent = 'S'

        chrome.tabs.sendMessage(tabs[0].id, { type: 'EXTRACT_PAGE_DATA' }, (dataResp) => {
          if (dataResp?.success && dataResp.data?.pageTitle) {
            pageName.textContent = dataResp.data.pageTitle
          }
        })

        updatePopup('page')
      })
    })
