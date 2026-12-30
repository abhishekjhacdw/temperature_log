// Formats dates, timestamps, and reporting periods for prototype screens.
const dateFormatter = new Intl.DateTimeFormat('en-US', {
  day: 'numeric',
  month: 'short',
  timeZone: 'UTC',
  year: 'numeric',
})

const dateTimeFormatter = new Intl.DateTimeFormat('en-US', {
  day: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
  month: 'short',
  timeZone: 'UTC',
  timeZoneName: 'short',
  year: 'numeric',
})

function parseDateOnly(value) {
  const [year, month, day] = value.split('-').map(Number)
  return new Date(Date.UTC(year, month - 1, day))
}

export function formatDate(value) {
  return dateFormatter.format(parseDateOnly(value))
}

export function formatDateTime(value) {
  return dateTimeFormatter.format(new Date(value))
}

export function formatPeriod([year, quarter]) {
  return `Q${quarter} ${year}`
}
