import type { NotificationSettings } from '../../shared/types'

const EXTERNAL_NOTIFICATION_TIMEOUT_MS = 10000

export type ExternalNotificationMessage = {
  title: string
  body: string
}

export function hasEnabledExternalProvider(settings: NotificationSettings): boolean {
  return hasTelegramConfig(settings) || hasPushoverConfig(settings)
}

export async function dispatchExternalNotifications(
  settings: NotificationSettings,
  message: ExternalNotificationMessage
): Promise<boolean> {
  const deliveries: Promise<boolean>[] = []

  if (hasTelegramConfig(settings)) {
    deliveries.push(sendTelegramNotification(settings, message))
  }
  if (hasPushoverConfig(settings)) {
    deliveries.push(sendPushoverNotification(settings, message))
  }
  if (deliveries.length === 0) {
    return false
  }

  const results = await Promise.allSettled(deliveries)
  for (const result of results) {
    if (result.status === 'fulfilled' && result.value) {
      return true
    }
  }
  for (const result of results) {
    if (result.status === 'rejected') {
      console.warn('[notifications] External notification failed:', result.reason)
    }
  }
  return false
}

function hasTelegramConfig(settings: NotificationSettings): boolean {
  return (
    settings.telegramEnabled &&
    settings.telegramBotToken.trim().length > 0 &&
    settings.telegramChatId.trim().length > 0
  )
}

function hasPushoverConfig(settings: NotificationSettings): boolean {
  return (
    settings.pushoverEnabled &&
    settings.pushoverAppToken.trim().length > 0 &&
    settings.pushoverUserKey.trim().length > 0
  )
}

async function sendTelegramNotification(
  settings: NotificationSettings,
  message: ExternalNotificationMessage
): Promise<boolean> {
  const token = settings.telegramBotToken.trim()
  const body = new URLSearchParams({
    chat_id: settings.telegramChatId.trim(),
    text: `${message.title}\n${message.body}`,
    disable_web_page_preview: 'true'
  })
  const response = await fetchWithTimeout(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: 'POST',
    body
  })
  return response.ok
}

async function sendPushoverNotification(
  settings: NotificationSettings,
  message: ExternalNotificationMessage
): Promise<boolean> {
  const body = new URLSearchParams({
    token: settings.pushoverAppToken.trim(),
    user: settings.pushoverUserKey.trim(),
    title: message.title,
    message: message.body
  })
  const response = await fetchWithTimeout('https://api.pushover.net/1/messages.json', {
    method: 'POST',
    body
  })
  return response.ok
}

async function fetchWithTimeout(url: string, init: RequestInit): Promise<Response> {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), EXTERNAL_NOTIFICATION_TIMEOUT_MS)
  try {
    return await fetch(url, { ...init, signal: controller.signal })
  } finally {
    clearTimeout(timer)
  }
}
