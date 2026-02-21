'use client'

import { Message, FlightInfo } from '@/lib/types'

interface ChatMessageProps {
    message: Message
    onBookFlight?: (flight: FlightInfo) => void
}

export default function ChatMessage({ message, onBookFlight }: ChatMessageProps) {
    const isUser = message.role === 'user'

    return (
        <div className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-4`}>
            <div
                className={`max-w-[80%] md:max-w-[70%] rounded-lg px-4 py-2 ${isUser
                    ? 'bg-blue-500 text-white'
                    : 'bg-gray-200 text-gray-800'
                    }`}
            >
                <p className="whitespace-pre-wrap break-words">{message.content}</p>

                {message.flights && message.flights.length > 0 && onBookFlight && (
                    <div className="mt-3 space-y-2">
                        {message.flights.map((flight) => (
                            <div
                                key={flight.flight_id}
                                className="bg-white border border-gray-300 rounded-lg p-3 text-gray-800"
                            >
                                <div className="font-semibold text-blue-600">{flight.flight_id}</div>
                                <div className="text-sm mt-1">
                                    {flight.origin} to {flight.destination}
                                </div>
                                <div className="text-sm text-gray-500">{flight.date}</div>
                                <div className="text-xs text-gray-400 mt-1 truncate">{flight.details}</div>
                                <button
                                    onClick={() => onBookFlight(flight)}
                                    className="mt-2 bg-green-500 hover:bg-green-600 text-white text-sm px-3 py-1 rounded"
                                >
                                    Book This Flight
                                </button>
                            </div>
                        ))}
                    </div>
                )}

                <p
                    className={`text-xs mt-1 ${isUser ? 'text-blue-100' : 'text-gray-500'
                        }`}
                >
                    {message.timestamp.toLocaleTimeString()}
                </p>
            </div>
        </div>
    )
}

