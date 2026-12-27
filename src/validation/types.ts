export type Result =
  | { status: 'invalid'; errors: string[]; ranges: [number, number][] }
  | { status: 'valid'; kind: 'LLPIN'; series: string; sequence: string }
  | {
      status: 'valid' | 'review'
      kind: 'CIN'
      listed: boolean
      industry: string
      state: string
      year: number
      companyType: string
      registration: string
      warnings: string[]
    }

export type Position = { line: number; column: number }
export type Row = Position & { id: string; result: Result; duplicateOf?: Position }


