'use client'
import type { Profile } from '@/types'

const ALARM_KEY = 'reminder_alarm'

function minutesUntilNext(hh: number, mm: number): number {
  const now = new Date()
  const target = new Date(now)
  target.setHours(hh, mm, 0, 0)
  if (target <= now) target.setDate(target.getDate() + 1)
  return Math.round((target.getTime() - now.getTime()) / 60_000)
}

export async function requestNotificationPermission(): Promise<NotificationPermission> {
  if (!('Notification' in window)) return 'denied'
  if (Notification.permission === 'granted') return 'granted'
  return Notification.requestPermission()
}

export function scheduleReminder(profile: Profile): void {
  if (typeof window === 'undefined') return
  clearReminder()

  const { reminderTimeHH: hh, reminderTimeMM: mm } = profile
  if (hh === null || mm === null) return
  if (!('Notification' in window) || Notification.permission !== 'granted') return

  const msUntil = minutesUntilNext(hh, mm) * 60_000
  const timerId = window.setTimeout(() => {
    new Notification('💪 Body Progress Tracker', {
      body: "Time to log today's check-in.",
      icon: '/icons/icon-192.png',
      tag: 'daily-reminder',
    })
    // Reschedule for the next day
    scheduleReminder(profile)
  }, msUntil)

  // Store the timer id so it can be cleared on profile change
  sessionStorage.setItem(ALARM_KEY, String(timerId))
}

export function clearReminder(): void {
  if (typeof window === 'undefined') return
  const id = sessionStorage.getItem(ALARM_KEY)
  if (id) {
    window.clearTimeout(Number(id))
    sessionStorage.removeItem(ALARM_KEY)
  }
}
