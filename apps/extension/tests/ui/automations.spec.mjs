import { test, expect, chromium } from '@playwright/test'
import { resolve } from 'node:path'

let context, extensionId, worker
test.beforeAll(async () => {
  const dist = resolve('dist')
  context = await chromium.launchPersistentContext('', {
    channel: 'chromium', headless: true,
    args: [`--disable-extensions-except=${dist}`, `--load-extension=${dist}`],
  })
  worker = context.serviceWorkers()[0] || await context.waitForEvent('serviceworker')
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
test.beforeEach(async () => { await worker.evaluate(() => chrome.storage.local.remove('synapse_automations_v1')) })
test.afterAll(async () => { await context?.close() })

test('plain-language automations can be saved, edited, persisted and started through the browser agent', async () => {
  const page = await context.newPage()
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  await page.setViewportSize({width:1100,height:900})
  await page.goto(`chrome-extension://${extensionId}/sidepanel.html`)
  await page.locator('.tab[data-tab="tools"]').click()
  await page.locator('#tools-automations > summary').click()
  await expect(page.locator('#synapse-automations')).toBeVisible()

  await page.locator('#synapse-automation-templates .skill-card').filter({hasText:'Download a report'}).getByRole('button',{name:'Use template'}).click()
  await expect(page.locator('#synapse-automation-name')).toHaveValue('Download a report')
  await page.locator('#synapse-automation-name').fill('Download monthly statement')
  await page.locator('#synapse-automation-goal').fill('Open the billing portal and download the December statement. Verify the download.')
  await page.locator('#synapse-automation-save').click()
  await expect(page.locator('#synapse-automation-list .skill-card')).toHaveCount(1)
  await expect(page.locator('#synapse-automation-list')).toContainText('Download monthly statement')

  await page.reload()
  await page.locator('.tab[data-tab="tools"]').click()
  await page.locator('#tools-automations > summary').click()
  await expect(page.locator('#synapse-automation-list .skill-card')).toHaveCount(1)
  await page.evaluate(() => {
    window.__automationCalls = []
    window.synapse.sendChatMessage = async goal => { window.__automationCalls.push(goal) }
  })
  await page.locator('#synapse-automation-list .skill-card').getByRole('button',{name:'Run'}).click()
  await expect(page.locator('.tab[data-tab="chat"]')).toHaveClass(/active/)
  await expect.poll(() => page.evaluate(() => window.__automationCalls)).toEqual([
    'Open the billing portal and download the December statement. Verify the download.'
  ])
  await expect(page.locator('#chat-mode')).toHaveValue('browser')
  expect(errors).toEqual([])
  await page.close()
})

test('automation editor validates required fields and supports edit and delete', async () => {
  const page = await context.newPage()
  await page.goto(`chrome-extension://${extensionId}/sidepanel.html`)
  await page.locator('.tab[data-tab="tools"]').click()
  await page.locator('#tools-automations > summary').click()
  await page.locator('#synapse-automation-save').click()
  await expect(page.locator('#synapse-automation-status')).toContainText('Add a name')
  await page.locator('#synapse-automation-name').fill('Research weekly')
  await page.locator('#synapse-automation-goal').fill('Research weekly product updates from official sources.')
  await page.locator('#synapse-automation-save').click()
  const card = page.locator('#synapse-automation-list .skill-card').filter({hasText:'Research weekly'}).first()
  await card.getByRole('button',{name:'Edit'}).click()
  await page.locator('#synapse-automation-name').fill('Research product updates')
  await page.locator('#synapse-automation-save').click()
  await expect(card).toContainText('Research product updates')
  await card.getByRole('button',{name:'Delete'}).click()
  await expect(page.locator('#synapse-automation-list')).toContainText('No saved automations yet')
  await page.close()
})
