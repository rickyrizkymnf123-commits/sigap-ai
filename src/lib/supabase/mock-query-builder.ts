interface Filter {
  column: string
  operator: "eq" | "neq"
  value: any
}

export class MockQueryBuilder {
  private table: string
  private executeFn: (payload: any) => Promise<any>
  private action: "SELECT" | "INSERT" | "UPDATE" | "DELETE" = "SELECT"
  private filters: Filter[] = []
  private data: any = null
  private orderField?: string
  private orderAscending = true
  private isSingle = false
  private isMaybeSingle = false
  private limitCount?: number

  constructor(table: string, executeFn: (payload: any) => Promise<any>) {
    this.table = table
    this.executeFn = executeFn
  }

  select(columns?: string) {
    return this
  }

  insert(data: any) {
    this.action = "INSERT"
    this.data = data
    return this
  }

  update(data: any) {
    this.action = "UPDATE"
    this.data = data
    return this
  }

  delete() {
    this.action = "DELETE"
    return this
  }

  eq(column: string, value: any) {
    this.filters.push({ column, operator: "eq", value })
    return this
  }

  neq(column: string, value: any) {
    this.filters.push({ column, operator: "neq", value })
    return this
  }

  order(column: string, { ascending = true } = {}) {
    this.orderField = column
    this.orderAscending = ascending
    return this
  }

  limit(count: number) {
    this.limitCount = count
    return this
  }

  single() {
    this.isSingle = true
    return this
  }

  maybeSingle() {
    this.isMaybeSingle = true
    return this
  }

  async then(onfulfilled?: (value: any) => any, onrejected?: (reason: any) => any) {
    try {
      const res = await this.execute()
      if (onfulfilled) return onfulfilled(res)
      return res
    } catch (err) {
      if (onrejected) return onrejected(err)
      throw err
    }
  }

  private async execute() {
    return this.executeFn({
      action: this.action,
      table: this.table,
      filters: this.filters,
      data: this.data,
      orderField: this.orderField,
      orderAscending: this.orderAscending,
      isSingle: this.isSingle,
      isMaybeSingle: this.isMaybeSingle,
      limitCount: this.limitCount
    })
  }
}
