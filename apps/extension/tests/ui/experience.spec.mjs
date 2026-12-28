import { test, expect, chromium } from '@playwright/test'
import { resolve } from 'node:path'

let context, extensionId
test.beforeAll(async () => {
  const dist = resolve('dist')
  context = await chromium.launchPersistentContext('', {
    channel: 'chromium', headless: true,
    args: [`--disable-extensions-except=${dist}`, `--load-extension=${dist}`],
  })
  const worker = context.serviceWorkers()[0] || await context.waitForEvent('serviceworker')
  extensionId = new URL(worker.url()).hostname
  await worker.evaluate(async () => {
    const version = chrome.runtime.getManifest().version
    await chrome.storage.local.set({synapse_update_cache_v1:{installedVersion:version,checkedAt:Date.now(),latestVersion:version}})
  })
  await context.addInitScript(() => {
    localStorage.setItem('synapse-theme', 'dark')
    localStorage.setItem('synapse-onboarded', 'true')
  })
})
test.afterAll(async () => { await context?.close() })

test('slash commands are discoverable, keyboard accessible and route browser tasks', async () => {
  const page = await context.newPage()
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  await page.setViewportSize({width:900,height:900})
  await page.goto(`chrome-extension://${extensionId}/sidepanel.html`)
  const input = page.locator('#chat-input')
  await input.fill('/')
  await expect(page.locator('#synapse-command-palette')).toBeVisible()
  await expect(page.locator('.syn-command-option')).toHaveCount(8)
  await input.fill('/summ')
  await expect(page.locator('.syn-command-option')).toHaveCount(1)
  await expect(page.locator('.syn-command-option')).toContainText('/summarize')
  await input.press('Enter')
  await expect(input).toHaveValue(/Summarize the current webpage/)
  await expect(page.locator('#chat-mode')).toHaveValue('browser')
  await input.fill('/research')
  await expect(page.locator('.syn-command-option')).toContainText('/research')
  await input.press('Enter')
  await expect(input).toHaveValue('Research this topic across multiple credible websites: ')
  await input.fill('/new')
  await page.locator('.syn-command-option').click()
  await expect(page.locator('#synapse-command-palette')).toBeHidden()
  expect(errors).toEqual([])
  await page.close()
})

test('popup reports a restricted browser page instead of claiming it is active', async () => {
  const page = await context.newPage()
  await page.goto(`chrome-extension://${extensionId}/popup.html`)
  await expect(page.locator('#popup-connection-label')).toHaveText('Restricted page')
  await expect(page.locator('#page-status')).toHaveText('Browser-restricted page')
  await page.close()
})

test('selection context menu payload is inserted into chat for review before sending', async () => {
  const page = await context.newPage()
  await page.goto(`chrome-extension://${extensionId}/sidepanel.html`)
  await page.evaluate(async () => {
    await chrome.storage.local.set({synapse_pending_selection:{
      text:'A browser extension can add functionality to the browser.',
      action:'explain',
      url:'https://example.com/article',
      createdAt:Date.now()
    }})
  })
  const stagedText = await page.locator('#chat-input').inputValue()
  expect(stagedText).toContain('Explain this selected text')
  expect(stagedText).toContain('A browser extension can add functionality to the browser.')
  expect(stagedText).toContain('https://example.com/article')
  await expect(page.locator('#chat-mode')).toHaveValue('reply')
  await expect(page.locator('#chat-send')).toBeVisible()
  await page.close()
})
