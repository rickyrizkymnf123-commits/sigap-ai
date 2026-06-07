import { MockQueryBuilder } from "./mock-query-builder"

const browserExecuteFn = async (payload: any) => {
  const response = await fetch("/api/mock-db", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  })
  if (!response.ok) {
    throw new Error(`Mock DB request failed with status ${response.status}`)
  }
  return response.json()
}

export class MockSupabaseClient {
  auth = {
    getSession: async () => {
      return {
        data: {
          session: {
            user: {
              id: "00000000-0000-0000-0000-000000000000",
              email: "toko@kopi.com",
              user_metadata: {
                full_name: "Pemilik Toko"
              }
            }
          }
        },
        error: null
      }
    },
    getUser: async () => {
      return {
        data: {
          user: {
            id: "00000000-0000-0000-0000-000000000000",
            email: "toko@kopi.com",
            user_metadata: {
              full_name: "Pemilik Toko"
            }
          }
        },
        error: null
      }
    },
    signOut: async () => {
      if (typeof window !== "undefined") {
        document.cookie = "sb-mock-session=; path=/; expires=Thu, 01 Jan 1970 00:00:01 GMT;"
        window.location.href = "/login"
      }
      return { error: null }
    }
  }

  from(table: string) {
    return new MockQueryBuilder(table, browserExecuteFn)
  }

  channel(name: string) {
    return {
      on(event: string, filter: any, callback: (payload: any) => void) {
        if (typeof window !== "undefined") {
          const intervalId = setInterval(() => {
            callback({ new: {} })
          }, 3000)
          const win = window as any
          win._mockChannels = win._mockChannels || {}
          win._mockChannels[name] = intervalId
        }
        return this
      },
      subscribe() {
        return this
      }
    }
  }

  removeChannel(channel: any) {
    if (typeof window !== "undefined") {
      const win = window as any
      if (win._mockChannels) {
        for (const name of Object.keys(win._mockChannels)) {
          clearInterval(win._mockChannels[name])
          delete win._mockChannels[name]
        }
      }
    }
    return Promise.resolve()
  }
}
