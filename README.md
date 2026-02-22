# HITL Flight Booking Frontend

A Next.js frontend for the Human-in-the-Loop Flight Booking Agent.

## Prerequisites

- Node.js 18 or higher
- npm or yarn
- Backend API running on port 8000

## Setup

1. Install dependencies:

```bash
npm install
```

2. Configure environment variables:

```bash
cp .env.local.example .env.local
```

Edit `.env.local` if your backend runs on a different URL:

```
NEXT_PUBLIC_API_URL=http://localhost:8000
```

## Running the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Building for Production

```bash
npm run build
npm start
```

## Backend Requirements

The backend FastAPI server must be running on `http://localhost:8000` with the following endpoints:

- `POST /chat` - Send a message to the agent
- `POST /approve` - Approve or reject a booking
- `GET /health` - Health check endpoint

### CORS Configuration

If you encounter CORS errors, ensure your backend has CORS configured to allow requests from `http://localhost:3000`. Add this to your FastAPI backend:

```python
from fastapi.middleware.cors import CORSMiddleware

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

## Features

- Real-time chat interface with the flight booking agent
- Human-in-the-loop approval workflow for bookings
- Persistent thread ID stored in localStorage
- Responsive design for mobile and desktop
- Loading states and error handling

> ⚠️ **Important:** This is a demonstration/POC project. The booking functionality only returns a success string and does **not** perform actual payment processing or real flight reservations. No payment integration has been implemented.

## Project Structure

```
src/
├── app/
│   ├── globals.css    # Global styles with Tailwind
│   ├── layout.tsx     # Root layout
│   └── page.tsx       # Main chat page
├── components/
│   ├── ApprovalModal.tsx  # Booking approval popup
│   └── ChatMessage.tsx    # Individual message component
└── lib/
    ├── api.ts         # API client functions
    └── types.ts       # TypeScript interfaces
```
