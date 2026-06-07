import fs from "fs"
import path from "path"

const DB_FILE_PATH = path.join(process.cwd(), "mock_db.json")

interface Filter {
  column: string
  operator: "eq" | "neq"
  value: any
}

interface QueryParams {
  action: "SELECT" | "INSERT" | "UPDATE" | "DELETE"
  table: string
  filters?: Filter[]
  data?: any
  orderField?: string
  orderAscending?: boolean
  isSingle?: boolean
  isMaybeSingle?: boolean
  limitCount?: number
}

// Default mock data to populate if db doesn't exist
const DEFAULT_DB = {
  profiles: [
    {
      id: "00000000-0000-0000-0000-000000000000",
      full_name: "Pemilik Toko",
      email: "toko@kopi.com",
      role: "super_admin",
      plan: "pro",
      credits_balance: 187,
      avatar_url: null,
      two_factor_enabled: false,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    }
  ],
  subscriptions: [
    {
      id: "sub_mock_1",
      user_id: "00000000-0000-0000-0000-000000000000",
      plan: "pro",
      status: "active",
      messages_quota: 700,
      messages_used: 142,
      started_at: new Date().toISOString(),
      expires_at: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
      created_at: new Date().toISOString()
    }
  ],
  wa_numbers: [],
  ai_agents: [
    {
      id: "agent_mock_default",
      user_id: "00000000-0000-0000-0000-000000000000",
      wa_number_id: null,
      name: "Asisten Kopi Nusantara",
      ai_model: "gemini-1.5-flash",
      system_prompt: "Kamu adalah asisten penjualan Kopi Nusantara. Jawab pertanyaan pembeli tentang menu kopi, harga, dan lokasi outlet dengan ramah, sopan, dan dalam Bahasa Indonesia.",
      is_active: true,
      temperature: 0.7,
      max_tokens: 500,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    }
  ],
  conversations: [],
  messages: [],
  credit_transactions: [],
  notifications: []
}

function readDb(): any {
  try {
    if (!fs.existsSync(DB_FILE_PATH)) {
      fs.writeFileSync(DB_FILE_PATH, JSON.stringify(DEFAULT_DB, null, 2))
      return DEFAULT_DB
    }
    const content = fs.readFileSync(DB_FILE_PATH, "utf8")
    return JSON.parse(content)
  } catch (err) {
    console.error("Error reading mock DB file:", err)
    return DEFAULT_DB
  }
}

function writeDb(data: any) {
  try {
    fs.writeFileSync(DB_FILE_PATH, JSON.stringify(data, null, 2))
  } catch (err) {
    console.error("Error writing mock DB file:", err)
  }
}

function matchesFilters(row: any, filters: Filter[] = []): boolean {
  for (const filter of filters) {
    const rowVal = row[filter.column]
    const targetVal = filter.value
    if (filter.operator === "eq") {
      if (rowVal !== targetVal) return false
    } else if (filter.operator === "neq") {
      if (rowVal === targetVal) return false
    }
  }
  return true
}

export async function executeLocalQuery(params: QueryParams): Promise<{ data: any; error: any }> {
  const db = readDb()
  const table = params.table

  // Ensure table exists in JSON
  if (!db[table]) {
    db[table] = []
  }

  const rows = db[table]

  try {
    if (params.action === "SELECT") {
      if (table === "wa_numbers") {
        try {
          const wahaBaseUrl = process.env.WAHA_BASE_URL || ""
          const isWahaMock = !wahaBaseUrl || wahaBaseUrl.includes("localhost")
          if (!isWahaMock) {
            const wahaApiKey = process.env.WAHA_API_KEY || ""
            const response = await fetch(`${wahaBaseUrl}/api/sessions`, {
              headers: { "X-Api-Key": wahaApiKey },
              cache: "no-store"
            })
            if (response.ok) {
              const sessions = await response.json()
              const sessionMap = new Map()
              sessions.forEach((s: any) => sessionMap.set(s.name, s))

              let changed = false
              db.wa_numbers = db.wa_numbers.map((row: any) => {
                const session = sessionMap.get(row.waha_session_id)
                if (session) {
                  let status: "connected" | "disconnected" | "scanning" = "disconnected"
                  if (session.status === "WORKING" || session.status === "CONNECTED") {
                    status = "connected"
                  } else if (session.status === "SCAN_QR_CODE" || session.status === "STARTING") {
                    status = "scanning"
                  }

                  const rawPhone = session.me?.id || ""
                  const phone = rawPhone.split("@")[0] || row.phone_number

                  if (row.status !== status || (status === "connected" && row.phone_number !== phone)) {
                    changed = true
                    return {
                      ...row,
                      status,
                      phone_number: phone,
                      connected_at: status === "connected" && !row.connected_at ? new Date().toISOString() : row.connected_at
                    }
                  }
                }
                return row
              })

              if (changed) {
                writeDb(db)
              }
            }
          }
        } catch (err) {
          console.warn("Auto-healing wa_numbers status failed:", err)
        }
      }

      let filtered = rows.filter((row: any) => matchesFilters(row, params.filters))

      // Sorting
      if (params.orderField) {
        const field = params.orderField
        const asc = params.orderAscending ?? true
        filtered.sort((a: any, b: any) => {
          if (a[field] < b[field]) return asc ? -1 : 1
          if (a[field] > b[field]) return asc ? 1 : -1
          return 0
        })
      }

      // Limit
      if (params.limitCount !== undefined) {
        filtered = filtered.slice(0, params.limitCount)
      }

      if (params.isSingle) {
        if (filtered.length === 0) {
          return { data: null, error: { message: "No rows found", code: "PGRST116" } }
        }
        return { data: filtered[0], error: null }
      }

      if (params.isMaybeSingle) {
        return { data: filtered.length > 0 ? filtered[0] : null, error: null }
      }

      return { data: filtered, error: null }
    }

    if (params.action === "INSERT") {
      const toInsert = Array.isArray(params.data) ? params.data : [params.data]
      const insertedRows = toInsert.map((item: any) => {
        const row = {
          id: item.id || `mock-id-${Math.random().toString(36).substr(2, 9)}`,
          created_at: new Date().toISOString(),
          ...item
        }
        rows.push(row)
        return row
      })

      writeDb(db)

      if (params.isSingle || !Array.isArray(params.data)) {
        return { data: insertedRows[0], error: null }
      }
      return { data: insertedRows, error: null }
    }

    if (params.action === "UPDATE") {
      let updatedCount = 0
      const updatedRows: any[] = []

      db[table] = rows.map((row: any) => {
        if (matchesFilters(row, params.filters)) {
          const updated = {
            ...row,
            ...params.data,
            updated_at: new Date().toISOString()
          }
          updatedRows.push(updated)
          updatedCount++
          return updated
        }
        return row
      })

      if (updatedCount > 0) {
        writeDb(db)
      }

      if (params.isSingle) {
        return { data: updatedRows[0] || null, error: null }
      }
      return { data: updatedRows, error: null }
    }

    if (params.action === "DELETE") {
      const beforeCount = rows.length
      const remaining = rows.filter((row: any) => !matchesFilters(row, params.filters))
      const deleted = rows.filter((row: any) => matchesFilters(row, params.filters))

      if (beforeCount !== remaining.length) {
        db[table] = remaining
        writeDb(db)
      }

      return { data: deleted, error: null }
    }

    return { data: null, error: "Unsupported operation" }
  } catch (err: any) {
    console.error("Local database error:", err)
    return { data: null, error: err.message || err }
  }
}
