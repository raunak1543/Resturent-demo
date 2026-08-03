import { createClient } from "@supabase/supabase-js"

// Server-side Supabase client using the service role key.
// The service role key bypasses Row Level Security and must NEVER be exposed to the browser.
const supabaseUrl = process.env.SUPABASE_URL
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

// Basic validation helpers
function isNonEmptyString(value) {
  return typeof value === "string" && value.trim().length > 0
}

function isValidDate(value) {
  // Expect YYYY-MM-DD
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const date = new Date(`${value}T00:00:00`)
  return !Number.isNaN(date.getTime())
}

function isValidTime(value) {
  // Expect HH:MM or HH:MM:SS
  return /^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/.test(value)
}

function isValidPhone(value) {
  // Allow digits, spaces, +, -, parentheses; require at least 7 digits
  const digits = (value.match(/\d/g) || []).length
  return /^[\d\s+\-()]+$/.test(value) && digits >= 7 && digits <= 15
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST")
    return res.status(405).json({ error: "Method not allowed" })
  }

  if (!supabaseUrl || !supabaseServiceKey) {
    console.log("[v0] Missing Supabase environment variables")
    return res.status(500).json({ error: "Server is not configured correctly." })
  }

  // req.body may be a string depending on runtime; normalize it.
  let body = req.body
  if (typeof body === "string") {
    try {
      body = JSON.parse(body)
    } catch {
      return res.status(400).json({ error: "Invalid JSON body." })
    }
  }
  body = body || {}

  const name = typeof body.name === "string" ? body.name.trim() : ""
  const phone = typeof body.phone === "string" ? body.phone.trim() : ""
  const date = typeof body.date === "string" ? body.date.trim() : ""
  const time = typeof body.time === "string" ? body.time.trim() : ""
  const guests = Number.parseInt(body.guests, 10)

  // Validation
  const errors = []
  if (!isNonEmptyString(name) || name.length > 100) errors.push("A valid name is required.")
  if (!isValidPhone(phone)) errors.push("A valid phone number is required.")
  if (!isValidDate(date)) errors.push("A valid date is required.")
  if (!isValidTime(time)) errors.push("A valid time is required.")
  if (!Number.isInteger(guests) || guests < 1 || guests > 50) {
    errors.push("Guests must be between 1 and 50.")
  }

  // Reject reservations in the past
  if (isValidDate(date) && isValidTime(time)) {
    const when = new Date(`${date}T${time.length === 5 ? `${time}:00` : time}`)
    if (when.getTime() < Date.now()) {
      errors.push("Reservation must be in the future.")
    }
  }

  if (errors.length > 0) {
    return res.status(400).json({ error: errors.join(" ") })
  }

  const supabase = createClient(supabaseUrl, supabaseServiceKey, {
    auth: { persistSession: false },
  })

  const { data, error } = await supabase
    .from("reservations")
    .insert({
      name,
      phone,
      reservation_date: date,
      reservation_time: time,
      guests,
    })
    .select("id")
    .single()

  if (error) {
    console.log("[v0] Supabase insert error:", error.message)
    return res.status(500).json({ error: "Could not save your reservation. Please try again." })
  }

  return res.status(201).json({ id: data.id, message: "Reservation created successfully." })
}
