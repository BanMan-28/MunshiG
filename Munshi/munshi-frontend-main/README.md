# Munshiji Frontend

This frontend now uses **Supabase** for authentication and data persistence.

## Setup

1. Copy `.env.example` to `.env` and fill your Supabase values.
2. Install dependencies:
   - `npm install`
3. Start the app:
   - `npm run dev`

## Required Supabase Tables

Use these table names (or override names in `.env`):

- `users` with fields: `id (text/uuid primary key)`, `userId`, `dob`, `monthlyIncome`, `monthlyBudget`, `type`, `moneyInPocket`
- `transactions` with fields: `id (text/uuid primary key)`, `userId`, `title`, `amount`, `category`, `paymentMethod`, `type`, `description`, `date`
- `chat_history` with fields: `id (text/uuid primary key)`, `userId`, `content`, `sender`, `date`
- `stocks` with fields: `id (text/uuid primary key)`, `userId`, `code`, `amount`

Enable Google auth in Supabase and configure the redirect URL to your frontend URL.
