import { format, addDays } from 'date-fns'

function icsDate(d: Date): string {
  return format(d, "yyyyMMdd'T'HHmmss")
}
function uid(label: string): string {
  return `${label}-bpt@body-progress-tracker`
}

export function generateICS(): string {
  const now = new Date()
  const dtStamp = icsDate(now)
  const start = addDays(now, 1)
  const startStr = format(start, 'yyyyMMdd')
  const events = [
    ['BEGIN:VEVENT',`UID:${uid('weight')}`,`DTSTAMP:${dtStamp}`,`DTSTART;VALUE=DATE:${startStr}`,'RRULE:FREQ=DAILY','SUMMARY:Log body weight','DESCRIPTION:Morning weight after using the toilet and before eating.','END:VEVENT'].join('\r\n'),
    ['BEGIN:VEVENT',`UID:${uid('waist')}`,`DTSTAMP:${dtStamp}`,`DTSTART;VALUE=DATE:${startStr}`,'RRULE:FREQ=WEEKLY;BYDAY=SU','SUMMARY:Measure waist','DESCRIPTION:Waist circumference measurement.','END:VEVENT'].join('\r\n'),
    ['BEGIN:VEVENT',`UID:${uid('limbs')}`,`DTSTAMP:${dtStamp}`,`DTSTART;VALUE=DATE:${startStr}`,'RRULE:FREQ=WEEKLY;INTERVAL=2','SUMMARY:Measure limbs and chest','DESCRIPTION:Thigh, calf, upper arm, and chest circumference measurements.','END:VEVENT'].join('\r\n'),
    ['BEGIN:VEVENT',`UID:${uid('full')}`,`DTSTAMP:${dtStamp}`,`DTSTART;VALUE=DATE:${startStr}`,'RRULE:FREQ=MONTHLY','SUMMARY:Full measurements + body fat','DESCRIPTION:All circumferences, skinfold measurements, and body fat calculation.','END:VEVENT'].join('\r\n'),
  ]
  return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Body Progress Tracker//EN','CALSCALE:GREGORIAN','METHOD:PUBLISH',...events,'END:VCALENDAR'].join('\r\n')
}
