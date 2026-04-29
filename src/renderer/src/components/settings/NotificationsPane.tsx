import { type ReactNode } from 'react'
import { toast } from 'sonner'
import type { GlobalSettings } from '../../../../shared/types'
import { Button } from '../ui/button'
import { Input } from '../ui/input'
import { Label } from '../ui/label'
import { Separator } from '../ui/separator'
import { BellRing, Bot, MessageCircle, Send, Siren, Smartphone } from 'lucide-react'
import type { SettingsSearchEntry } from './settings-search'

export const NOTIFICATIONS_PANE_SEARCH_ENTRIES: SettingsSearchEntry[] = [
  {
    title: 'Enable Notifications',
    description: 'Master switch for Orca desktop notifications.',
    keywords: ['notifications', 'desktop', 'system', 'native']
  },
  {
    title: 'Agent Task Complete',
    description: 'Notify when a coding agent transitions from working to idle.',
    keywords: ['notifications', 'agent', 'complete', 'idle', 'task']
  },
  {
    title: 'Agent Needs Input',
    description: 'Notify when a coding agent is blocked or waiting for user input.',
    keywords: ['notifications', 'agent', 'blocked', 'waiting', 'input', 'permission']
  },
  {
    title: 'Terminal Bell',
    description: 'Notify when a background terminal emits a bell character.',
    keywords: ['notifications', 'terminal', 'bell', 'attention']
  },
  {
    title: 'External Notifications',
    description: 'Send agent notifications to Telegram or Pushover.',
    keywords: ['notifications', 'external', 'telegram', 'pushover', 'mobile']
  },
  {
    title: 'Suppress While Focused',
    description: 'Avoid notifying when Orca is focused on the active worktree.',
    keywords: ['notifications', 'focused', 'suppress', 'filtering']
  },
  {
    title: 'Send Test Notification',
    description: 'Trigger a sample desktop notification using the native delivery path.',
    keywords: ['notifications', 'test']
  }
]

type NotificationsPaneProps = {
  settings: GlobalSettings
  updateSettings: (updates: Partial<GlobalSettings>) => void
}

export function NotificationsPane({
  settings,
  updateSettings
}: NotificationsPaneProps): React.JSX.Element {
  const notificationSettings = settings.notifications

  const updateNotificationSettings = (updates: Partial<GlobalSettings['notifications']>): void => {
    updateSettings({
      notifications: {
        ...notificationSettings,
        ...updates
      }
    })
  }

  const handleSendTestNotification = async (): Promise<void> => {
    const result = await window.api.notifications.dispatch({ source: 'test' })
    if (result.delivered) {
      toast.success('Test notification sent')
    }
  }

  return (
    <div className="space-y-1">
      <SettingToggle
        label="Enable Notifications"
        description="Native system notifications for background events."
        checked={notificationSettings.enabled}
        onToggle={() => updateNotificationSettings({ enabled: !notificationSettings.enabled })}
      />

      <Separator />

      <SettingToggle
        icon={<Bot className="size-4" />}
        label="Agent Task Complete"
        description="A coding agent finishes and becomes idle."
        checked={notificationSettings.agentTaskComplete}
        disabled={!notificationSettings.enabled}
        onToggle={() =>
          updateNotificationSettings({
            agentTaskComplete: !notificationSettings.agentTaskComplete
          })
        }
      />

      <SettingToggle
        icon={<MessageCircle className="size-4" />}
        label="Agent Needs Input"
        description="A coding agent is blocked or waiting for input."
        checked={notificationSettings.agentNeedsInput}
        disabled={!notificationSettings.enabled}
        onToggle={() =>
          updateNotificationSettings({
            agentNeedsInput: !notificationSettings.agentNeedsInput
          })
        }
      />

      <SettingToggle
        icon={<Siren className="size-4" />}
        label="Terminal Bell"
        description="A background terminal emits a bell character."
        checked={notificationSettings.terminalBell}
        disabled={!notificationSettings.enabled}
        onToggle={() =>
          updateNotificationSettings({
            terminalBell: !notificationSettings.terminalBell
          })
        }
      />

      <Separator />

      <SettingToggle
        icon={<Smartphone className="size-4" />}
        label="External Notifications"
        description="Send agent notifications through Telegram or Pushover."
        checked={notificationSettings.externalEnabled}
        onToggle={() =>
          updateNotificationSettings({
            externalEnabled: !notificationSettings.externalEnabled
          })
        }
      />

      <SettingToggle
        icon={<Bot className="size-4" />}
        label="External Task Complete"
        description="Send external notifications when an agent finishes."
        checked={notificationSettings.externalTaskComplete}
        disabled={!notificationSettings.externalEnabled}
        onToggle={() =>
          updateNotificationSettings({
            externalTaskComplete: !notificationSettings.externalTaskComplete
          })
        }
      />

      <SettingToggle
        icon={<MessageCircle className="size-4" />}
        label="External Needs Input"
        description="Send external notifications when an agent needs input."
        checked={notificationSettings.externalNeedsInput}
        disabled={!notificationSettings.externalEnabled}
        onToggle={() =>
          updateNotificationSettings({
            externalNeedsInput: !notificationSettings.externalNeedsInput
          })
        }
      />

      <ProviderSettings
        title="Telegram"
        icon={<Send className="size-4" />}
        enabled={notificationSettings.telegramEnabled}
        disabled={!notificationSettings.externalEnabled}
        fields={[
          {
            label: 'Bot Token',
            value: notificationSettings.telegramBotToken,
            placeholder: '123456:ABC-DEF...',
            type: 'password',
            onChange: (value) => updateNotificationSettings({ telegramBotToken: value })
          },
          {
            label: 'Chat ID',
            value: notificationSettings.telegramChatId,
            placeholder: '123456789',
            onChange: (value) => updateNotificationSettings({ telegramChatId: value })
          }
        ]}
        onToggle={() =>
          updateNotificationSettings({
            telegramEnabled: !notificationSettings.telegramEnabled
          })
        }
      />

      <ProviderSettings
        title="Pushover"
        icon={<Smartphone className="size-4" />}
        enabled={notificationSettings.pushoverEnabled}
        disabled={!notificationSettings.externalEnabled}
        fields={[
          {
            label: 'Application Token',
            value: notificationSettings.pushoverAppToken,
            placeholder: 'Application API token',
            type: 'password',
            onChange: (value) => updateNotificationSettings({ pushoverAppToken: value })
          },
          {
            label: 'User Key',
            value: notificationSettings.pushoverUserKey,
            placeholder: 'User or group key',
            type: 'password',
            onChange: (value) => updateNotificationSettings({ pushoverUserKey: value })
          }
        ]}
        onToggle={() =>
          updateNotificationSettings({
            pushoverEnabled: !notificationSettings.pushoverEnabled
          })
        }
      />

      <Separator />

      <SettingToggle
        label="Suppress While Focused"
        description="Skip notifications when the triggering worktree is already visible."
        checked={notificationSettings.suppressWhenFocused}
        disabled={!notificationSettings.enabled}
        onToggle={() =>
          updateNotificationSettings({
            suppressWhenFocused: !notificationSettings.suppressWhenFocused
          })
        }
      />

      <div className="px-1 pt-3">
        <Button
          variant="outline"
          size="sm"
          disabled={!notificationSettings.enabled && !notificationSettings.externalEnabled}
          onClick={() => void handleSendTestNotification()}
          className="gap-2"
        >
          <BellRing className="size-3.5" />
          Send Test Notification
        </Button>
      </div>
    </div>
  )
}

type ProviderField = {
  label: string
  value: string
  placeholder: string
  type?: 'text' | 'password'
  onChange: (value: string) => void
}

type ProviderSettingsProps = {
  title: string
  icon: ReactNode
  enabled: boolean
  disabled: boolean
  fields: ProviderField[]
  onToggle: () => void
}

function ProviderSettings({
  title,
  icon,
  enabled,
  disabled,
  fields,
  onToggle
}: ProviderSettingsProps): React.JSX.Element {
  return (
    <div className="space-y-2 px-1 py-2">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          {icon}
          <Label>{title}</Label>
        </div>
        <button
          role="switch"
          aria-checked={enabled}
          aria-label={title}
          disabled={disabled}
          onClick={onToggle}
          className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full border border-transparent transition-colors ${
            enabled ? 'bg-foreground' : 'bg-muted-foreground/30'
          } ${disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'}`}
        >
          <span
            className={`pointer-events-none block size-3.5 rounded-full bg-background shadow-sm transition-transform ${
              enabled ? 'translate-x-4' : 'translate-x-0.5'
            }`}
          />
        </button>
      </div>
      <div className="grid gap-2 pl-6 md:grid-cols-2">
        {fields.map((field) => (
          <label key={field.label} className="space-y-1">
            <span className="text-xs text-muted-foreground">{field.label}</span>
            <Input
              value={field.value}
              type={field.type ?? 'text'}
              placeholder={field.placeholder}
              disabled={disabled || !enabled}
              onChange={(e) => field.onChange(e.target.value)}
              className="h-8 text-xs"
            />
          </label>
        ))}
      </div>
    </div>
  )
}

type SettingToggleProps = {
  label: string
  description: string
  checked: boolean
  onToggle: () => void
  disabled?: boolean
  icon?: ReactNode
}

function SettingToggle({
  label,
  description,
  checked,
  onToggle,
  disabled = false,
  icon
}: SettingToggleProps): React.JSX.Element {
  return (
    <div className="flex items-center justify-between gap-4 px-1 py-2">
      <div className="space-y-0.5">
        <div className="flex items-center gap-2">
          {icon}
          <Label>{label}</Label>
        </div>
        <p className="text-xs text-muted-foreground">{description}</p>
      </div>
      <button
        role="switch"
        aria-checked={checked}
        aria-label={label}
        disabled={disabled}
        onClick={onToggle}
        className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full border border-transparent transition-colors ${
          checked ? 'bg-foreground' : 'bg-muted-foreground/30'
        } ${disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'}`}
      >
        <span
          className={`pointer-events-none block size-3.5 rounded-full bg-background shadow-sm transition-transform ${
            checked ? 'translate-x-4' : 'translate-x-0.5'
          }`}
        />
      </button>
    </div>
  )
}
