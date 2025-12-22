# Drip UI

A mobile, onchain coffee ordering platform that rewards users, farmers, and coffee shops.

> "But why crypto? Why USDC?"

- Eliminate 3.5% credit card fees ❌
- Universal loyalty program. $DRIP token is _actually_ cash in your pocket 💵
- Tip a coffee grower, or _drip_ them your saved credit card fees 👨‍🌾

## Architecture Video

[Walkthrough video 🔗](https://www.loom.com/share/12ff3ea9625f43d580f18ae0e89a110d?sid=433837d6-5371-4204-879c-c1b94077654e)

[![architecture video](https://github.com/user-attachments/assets/af4ea6ac-924f-4fce-b835-9c53af3bffc4)](https://www.loom.com/share/12ff3ea9625f43d580f18ae0e89a110d?sid=433837d6-5371-4204-879c-c1b94077654e)

## Walkthrough Video

[![walkthrough video](https://markdown-videos-api.jorgenkh.no/youtube/8GKjd1fyFA8.gif?width=480&height=320&duration=500)](https://youtu.be/8GKjd1fyFA8)

## 🚀 Features

- **Shop Discovery**: Find nearby coffee shops on an interactive map
- **Digital Menu**: Browse items, customize orders, and apply discounts
- **Crypto Payments**: User-friendly USDC payments on Base
- **Gasless Transactions**: Smart account support via Unicorn/Thirdweb
- **Farmer Support**: Direct rewards to coffee growers
- **Order Tracking**: Track order status in real-time

## 🔐 Wallet Integration

Drip uses [@unicorn.eth/autoconnect](https://www.npmjs.com/package/@unicorn.eth/autoconnect) for wallet connections, providing multiple ways for users to connect:

| Connector           | Description                                                                    |
| ------------------- | ------------------------------------------------------------------------------ |
| **Unicorn**         | Auto-connects via Unicorn community links. Gasless smart account transactions. |
| **WalletConnect**   | QR code / mobile wallet connection                                             |
| **Coinbase Wallet** | Smart Wallet with gasless transactions                                         |
| **Injected**        | Browser wallets (MetaMask, Brave, etc.)                                        |

### How It Works

1. **Unicorn Community Users**: Arrive via a link with auth cookie, auto-connect on page load
2. **External Wallets**: Click "Connect Wallet" and choose from available options
3. **Smart Accounts**: Unicorn and Coinbase Wallet users get gasless transactions

## 💸 Payment Flow

The Drip platform uses USDC for payments:

1. **Lower Fees**: Eliminates the 3-3.5% credit card processing fees
2. **Direct Rewards**: Enables direct microtips to coffee growers
3. **Transparent Transactions**: All payments are verifiable onchain

### Payment Process

1. User connects wallet via Unicorn, WalletConnect, Coinbase, or browser extension
2. Order total is calculated in USDC
3. User approves transaction (gasless for smart account users)
4. Payment is processed on Base
5. Coffee shop receives payment notification
6. Optional: Portion of savings automatically "drips" to farmer

## 🌱 Farmer Reward System

Drip connects coffee drinkers directly with the farmers who grow their beans:

1. **Direct Tipping**: Users can send tips directly to verified farmers
2. **Fee Sharing**: Portion of saved credit card fees can be directed to farmers
3. **Transparent Impact**: All contributions are trackable on-chain

## 🔧 Tech Stack

- **Framework**: Next.js 14 (Pages Router)
- **Styling**: Tailwind CSS, Shadcn UI
- **State Management**: React Query
- **Type Safety**: TypeScript, Effect Schema
- **Web3**: Wagmi, Viem, @unicorn.eth/autoconnect, Thirdweb
- **Payments**: USDC, Square integration
- **Database**: Vercel Postgres

### ~~Legacy: Privy~~ (Deprecated)

> ~~**Web3**: Viem, Privy, Slice~~
>
> The app previously used Privy for wallet authentication and embedded wallets. This has been replaced with Wagmi + @unicorn.eth/autoconnect for better smart account support and gasless transactions.

## 📋 Project Structure

```markdown
src/
├── components/ # UI components
├── data-model/ # Domain models and business logic
├── lib/ # Utility functions
├── pages/ # Next.js page components
├── queries/ # React Query hooks
├── services/ # Backend services
└── styles/ # Global styles
```

## 🏗️ Architecture

- **Domain-Driven Design**: Business logic isolated in data-model directory
- **Functional Programming**: Using Effect.js for rust-like type-safe pipelines
- **Branded Types**: For strong typing of IDs and special strings
- **React Query**: For data fetching and state management

## 🔄 App Lifecycle

1. Merchant syncs their shop, pulling in store data
2. User lands on the page is identified by a JWT in their cookies
3. User selects a shop and browses the menu
4. User adds items to cart (stored in local storage)
5. User places an order via `/order/pay`
6. Payment is executed on-chain, and the order is sent to an external POS service provider
7. Barista marks the order as complete
8. External order is synced with Drip, and order is now complete
9. User can view order history

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ and pnpm
- Vercel account (for deployment)
- Square developer account (for payment processing)
- Slice account (for on-chain POS)

### Installation

```bash
# Clone the repository
git clone https://github.com/your-username/drip-ui.git
cd drip-ui

# Install dependencies
pnpm install

# Set up environment variables
cp .env.example .env.local
# Edit .env.local with your API keys and configuration

# Start the development server
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) to see the application.

## 🔑 Environment Variables

Required environment variables for wallet integration:

```bash
# Autoconnect / Unicorn Wallet (get from thirdweb.com/dashboard)
NEXT_PUBLIC_THIRDWEB_CLIENT_ID=your_thirdweb_client_id
NEXT_PUBLIC_THIRDWEB_FACTORY_ADDRESS=0xD771615c873ba5a2149D5312448cE01D677Ee48A

# WalletConnect (get from cloud.walletconnect.com)
NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID=your_walletconnect_project_id

# Unicorn Community (for new user onboarding)
NEXT_PUBLIC_UNICORN_COMMUNITY_URL=https://unicorn.eth.community/your-community-slug
```

## 🗄️ Database Setup

The app uses Vercel Postgres. The schema is defined in `src/infrastructures/sql/sql-db.ts`.

### Database Tables

| Table                | Purpose                        |
| -------------------- | ------------------------------ |
| `users`              | User accounts with wallet info |
| `shops`              | Coffee shop data               |
| `items`              | Menu items                     |
| `orders`             | Order history with payments    |
| `farmers`            | Farmer profiles                |
| `farmerposts`        | Farmer blog posts              |
| `farmermessages`     | Donation messages to farmers   |
| `csrf_tokens`        | CSRF protection                |
| `square_connections` | Square POS OAuth tokens        |
| `shop_configs`       | Shop configuration             |

### Initialize the Database

The database is bootstrapped via an API endpoint at `/api/db/seed`:

```bash
# Create tables (safe - uses CREATE IF NOT EXISTS)
curl "http://localhost:3000/api/db/seed?secret=YOUR_DB_ADMIN_SECRET"

# Reset and recreate tables (DESTRUCTIVE - drops all data)
curl "http://localhost:3000/api/db/seed?secret=YOUR_DB_ADMIN_SECRET&reset=true"
```

The `DB_ADMIN_SECRET` is defined in your `.env.local` file.

### What the Seed Endpoint Does

1. Creates all tables (if they don't exist)
2. Saves shop configurations from `ONBOARDED_SHOPS` in `src/lib/static-data.ts`
3. Syncs stores from external sources (Square POS)
4. Syncs farmer data from `STATIC_FARMER_DATA`
5. Revalidates Next.js cache for updated pages

### Required Environment Variables for Database

```bash
# Vercel Postgres
POSTGRES_URL=postgres://username:password@host/database?sslmode=require
POSTGRES_URL_NON_POOLING=postgres://username:password@host/database?sslmode=require

# Admin secret for seed endpoint
DB_ADMIN_SECRET=your_admin_secret_here
```

## 📚 Resources

- [Effect.js Documentation](https://effect.website/)
- [Next.js Documentation](https://nextjs.org/docs)
- [Wagmi Documentation](https://wagmi.sh/)
- [@unicorn.eth/autoconnect](https://www.npmjs.com/package/@unicorn.eth/autoconnect)
- [Thirdweb Documentation](https://portal.thirdweb.com/)
- [Slice Kit Documentation](https://docs.slice.so/)

### ~~Legacy Resources~~ (Deprecated)

> - ~~[Privy Auth Documentation](https://docs.privy.io/)~~

## 📝 License

© 2024 Drip Software LLC. All rights reserved.
