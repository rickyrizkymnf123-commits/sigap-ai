import { MockQueryBuilder } from "./mock-query-builder"
import { executeLocalQuery } from "./mock-db"

const serverExecuteFn = async (payload: any) => {
  return executeLocalQuery(payload)
}

export class MockSupabaseServerClient {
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
      return { error: null }
    }
  }

  from(table: string) {
    return new MockQueryBuilder(table, serverExecuteFn)
  }

  channel(name: string) {
    return {
      on(event: string, filter: any, callback: (payload: any) => void) {
        return this
      },
      subscribe() {
        return this
      }
    }
  }

  removeChannel(channel: any) {
    return Promise.resolve()
  }
}
