'use client'

import { ApprovalState } from '@/lib/types'

interface ApprovalModalProps {
    approval: ApprovalState
    onApprove: () => void
    onReject: () => void
    isLoading: boolean
}

export default function ApprovalModal({
    approval,
    onApprove,
    onReject,
    isLoading,
}: ApprovalModalProps) {
    if (!approval.requires_approval) return null

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
                <h2 className="text-xl font-semibold text-gray-800 mb-4">
                    Booking Approval Required
                </h2>

                <div className="bg-gray-50 rounded-lg p-4 mb-6">
                    <p className="text-sm text-gray-600 mb-2">
                        <span className="font-medium">Action:</span> {approval.tool_name}
                    </p>
                    {approval.tool_args && (
                        <>
                            {approval.tool_args.flight_id && (
                                <p className="text-sm text-gray-600 mb-2">
                                    <span className="font-medium">Flight ID:</span>{' '}
                                    {approval.tool_args.flight_id}
                                </p>
                            )}
                            {approval.tool_args.user_name && (
                                <p className="text-sm text-gray-600">
                                    <span className="font-medium">Passenger:</span>{' '}
                                    {approval.tool_args.user_name}
                                </p>
                            )}
                        </>
                    )}
                </div>

                <p className="text-gray-600 mb-6">
                    Do you want to proceed with this booking?
                </p>

                <div className="flex gap-3">
                    <button
                        onClick={onApprove}
                        disabled={isLoading}
                        className="flex-1 bg-green-500 hover:bg-green-600 disabled:bg-green-300 text-white font-medium py-2 px-4 rounded-lg transition-colors"
                    >
                        {isLoading ? 'Processing...' : 'Approve'}
                    </button>
                    <button
                        onClick={onReject}
                        disabled={isLoading}
                        className="flex-1 bg-red-500 hover:bg-red-600 disabled:bg-red-300 text-white font-medium py-2 px-4 rounded-lg transition-colors"
                    >
                        {isLoading ? 'Processing...' : 'Reject'}
                    </button>
                </div>
            </div>
        </div>
    )
}
