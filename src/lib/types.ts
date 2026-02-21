export interface FlightInfo {
    flight_id: string
    origin: string
    destination: string
    date: string
    details: string
    source: string
}

export interface ChatRequest {
    message: string
    thread_id?: string
}

export interface ChatResponse {
    response: string
    requires_approval: boolean
    approval_id: string | null
    tool_name: string | null
    tool_args: { flight_id?: string; user_name?: string } | null
    flights: FlightInfo[] | null
}

export interface ApprovalRequest {
    approval_id: string
    approved: boolean
    thread_id?: string
}

export interface ApprovalResponse {
    result: string
}

export interface Message {
    id: string
    role: 'user' | 'agent'
    content: string
    timestamp: Date
    flights?: FlightInfo[]
}

export interface ApprovalState {
    requires_approval: boolean
    approval_id: string | null
    tool_name: string | null
    tool_args: { flight_id?: string; user_name?: string } | null
}
