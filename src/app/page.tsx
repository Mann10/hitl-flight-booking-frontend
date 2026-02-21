'use client'

import { useState, useEffect, useRef, FormEvent } from 'react'
import { Message, ApprovalState, FlightInfo } from '@/lib/types'
import { sendMessage, sendApproval } from '@/lib/api'
import ChatMessage from '@/components/ChatMessage'
import ApprovalModal from '@/components/ApprovalModal'

function generateThreadId(): string {
    return `thread_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`
}

function getOrCreateThreadId(): string {
    if (typeof window === 'undefined') return 'default'

    let threadId = localStorage.getItem('thread_id')
    if (!threadId) {
        threadId = generateThreadId()
        localStorage.setItem('thread_id', threadId)
    }
    return threadId
}

export default function Home() {
    const [messages, setMessages] = useState<Message[]>([])
    const [input, setInput] = useState('')
    const [isLoading, setIsLoading] = useState(false)
    const [threadId, setThreadId] = useState<string>('default')
    const [approval, setApproval] = useState<ApprovalState>({
        requires_approval: false,
        approval_id: null,
        tool_name: null,
        tool_args: null,
    })
    const [error, setError] = useState<string | null>(null)
    const [currentFlights, setCurrentFlights] = useState<FlightInfo[]>([])
    const messagesEndRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        setThreadId(getOrCreateThreadId())
    }, [])

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }, [messages])

    const addMessage = (role: 'user' | 'agent', content: string, flights?: FlightInfo[]) => {
        const message: Message = {
            id: `${Date.now()}_${Math.random().toString(36).substring(2, 9)}`,
            role,
            content,
            timestamp: new Date(),
            flights,
        }
        setMessages((prev) => [...prev, message])
    }

    const handleBookFlight = async (flight: FlightInfo) => {
        const userName = prompt('Please enter passenger name for booking:')
        if (!userName) return

        setIsLoading(true)
        addMessage('user', `Book flight ${flight.flight_id} for ${userName}`)

        try {
            const response = await sendMessage({
                message: `Book flight ${flight.flight_id} for ${userName}`,
                thread_id: threadId,
            })

            if (response.requires_approval && response.approval_id) {
                setApproval({
                    requires_approval: true,
                    approval_id: response.approval_id,
                    tool_name: response.tool_name,
                    tool_args: response.tool_args,
                })
            } else {
                addMessage('agent', response.response)
            }
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'Failed to book flight'
            setError(errorMessage)
            addMessage('agent', `Sorry, I encountered an error: ${errorMessage}`)
        } finally {
            setIsLoading(false)
            setCurrentFlights([])
        }
    }

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault()
        if (!input.trim() || isLoading) return

        const userMessage = input.trim()
        setInput('')
        setError(null)
        addMessage('user', userMessage)
        setIsLoading(true)

        try {
            const response = await sendMessage({
                message: userMessage,
                thread_id: threadId,
            })

            if (response.requires_approval && response.approval_id) {
                setApproval({
                    requires_approval: true,
                    approval_id: response.approval_id,
                    tool_name: response.tool_name,
                    tool_args: response.tool_args,
                })
            } else {
                addMessage('agent', response.response, response.flights || undefined)
                if (response.flights && response.flights.length > 0) {
                    setCurrentFlights(response.flights)
                }
            }
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'Failed to send message'
            setError(errorMessage)
            addMessage('agent', `Sorry, I encountered an error: ${errorMessage}`)
        } finally {
            setIsLoading(false)
        }
    }

    const handleApproval = async (approved: boolean) => {
        if (!approval.approval_id) return

        setIsLoading(true)
        setApproval((prev) => ({ ...prev, requires_approval: false }))

        try {
            const response = await sendApproval({
                approval_id: approval.approval_id!,
                approved,
                thread_id: threadId,
            })
            addMessage('agent', response.result)
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'Failed to process approval'
            setError(errorMessage)
            addMessage('agent', `Sorry, I encountered an error: ${errorMessage}`)
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <div className="min-h-screen flex flex-col">
            <header className="bg-blue-600 text-white py-4 px-6 shadow-md">
                <h1 className="text-xl font-semibold">Flight Booking Agent</h1>
                <p className="text-blue-100 text-sm">Human-in-the-Loop Assistant</p>
            </header>

            <main className="flex-1 flex flex-col max-w-4xl mx-auto w-full">
                <div className="flex-1 overflow-y-auto p-4 space-y-2">
                    {messages.length === 0 && (
                        <div className="text-center text-gray-500 mt-10">
                            <p className="text-lg">Welcome to the Flight Booking Agent!</p>
                            <p className="mt-2">Ask me to search for flights or book a trip.</p>
                        </div>
                    )}

                    {messages.map((message) => (
                        <ChatMessage key={message.id} message={message} onBookFlight={handleBookFlight} />
                    ))}

                    {isLoading && (
                        <div className="flex justify-start mb-4">
                            <div className="bg-gray-200 text-gray-800 rounded-lg px-4 py-2">
                                <div className="flex items-center gap-2">
                                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-gray-600"></div>
                                    <span>Thinking...</span>
                                </div>
                            </div>
                        </div>
                    )}

                    <div ref={messagesEndRef} />
                </div>

                {error && (
                    <div className="px-4 py-2 bg-red-100 text-red-700 text-sm">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="border-t bg-white p-4">
                    <div className="flex gap-2">
                        <input
                            type="text"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            placeholder="Ask about flights..."
                            className="flex-1 border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            disabled={isLoading}
                        />
                        <button
                            type="submit"
                            disabled={isLoading || !input.trim()}
                            className="bg-blue-500 hover:bg-blue-600 disabled:bg-blue-300 text-white font-medium px-6 py-2 rounded-lg transition-colors"
                        >
                            Send
                        </button>
                    </div>
                </form>
            </main>

            <ApprovalModal
                approval={approval}
                onApprove={() => handleApproval(true)}
                onReject={() => handleApproval(false)}
                isLoading={isLoading}
            />
        </div>
    )
}
