# Specification

## Summary
**Goal:** Build GreenGrid Exchange, a full-stack renewable energy marketplace on the Internet Computer with three distinct role-based portals (Investor, Buyer, Seller), a dark financial-dashboard UI, and canister-backed data persistence.

**Planned changes:**

### Design System & Layout
- Dark theme: `#1E1E1E`/`#242424` backgrounds, `#2C2C2C` card surfaces, `#3FAF7F` green and `#4A90E2` blue accents, no gradients or glow effects, 12–16px rounded corners
- Inter or Poppins font via Google Fonts applied globally
- Authenticated layout shell: left vertical sidebar + top navigation bar + main content area
- Fully responsive (desktop-first); sidebar collapses to hamburger drawer on mobile < 768px

### Landing Page
- Centered card with title "GreenGrid Exchange", subtitle "Decentralized Renewable Energy Marketplace"
- Radio button role selection (Investor / Buyer / Seller) + Continue button
- Continue navigates to `/auth/investor`, `/auth/buyer`, or `/auth/seller` based on selection

### Authentication
- Registration and login pages per role
- Common fields: Full Name, Email, Password, Phone Number
- Investor-only additional field: PAN Number with verification status badge
- Session (user id + role) persisted in frontend state and local storage
- Unauthenticated users redirected to landing page

### Role-Based Routing & Guards
- `/investor/*` restricted to Investor role; `/buyer/*` to Buyer; `/seller/*` to Seller
- Cross-role access redirects to the user's own dashboard

### Backend (Motoko single actor)
- Data schemas: Users, Projects, Investments, EnergyListings, EnergyTransactions, WalletTransactions stored as stable variables
- CRUD query/update methods for all six entities
- Atomic wallet balance updates; investment creation decrements investor wallet and increments project funded_amount

### Investor Portal
- **Dashboard** (`/investor/dashboard`): Total Portfolio Value, Total Invested, P&L (green/red), Available Funds, Carbon Impact cards; auto-calculated risk profile badge (Conservative/Moderate/Aggressive); sidebar nav
- **Portfolio** (`/investor/portfolio`): investments table (Project Name, Amount Invested, Current Value, ROI%, Duration, Status); portfolio allocation pie chart; performance line graph
- **Discover Projects** (`/investor/discover`): grid of project cards (Name, Type, ROI%, Risk Rating with color, Duration, Carbon Offset, funding progress bar); Invest modal deducts wallet and creates Investment record
- **Funds** (`/investor/funds`): wallet balance display; Add Funds and Withdraw Funds forms; transaction history table
- **Transactions** (`/investor/transactions`): table of investments (Amount, Project Name, Date, Status)

### Buyer Portal
- **Dashboard** (`/buyer/dashboard`): Total Energy Purchased, CO₂ Reduced, Money Saved, Green Score cards; sidebar nav
- **Marketplace** (`/buyer/marketplace`): energy listing cards (Seller Name, Energy Type, Available kWh, Price/unit, CO₂ Saved/unit, Buy button); filters by energy type and price range; sort by availability; Buy action updates balances and creates EnergyTransaction
- **Orders** (`/buyer/orders`): table of EnergyTransactions (Seller, Units, Cost, CO₂ Saved, Date)
- **Impact Analytics** (`/buyer/impact`): bar/line charts for Monthly Energy Usage and CO₂ Reduction; Trees Equivalent display (CO₂ saved / 21 kg)
- **Subscription** (`/buyer/subscription`): form to set up fixed monthly kWh purchase by energy type; stored in backend

### Seller Portal
- **Dashboard** (`/seller/dashboard`): Energy Available, Energy Sold, Revenue Earned, Active Listings cards; sidebar nav
- **Add Listing** (`/seller/add-listing`): form (Energy Type dropdown, Quantity kWh, Price/unit, Availability Period); creates EnergyListing visible on Buyer Marketplace
- **Sales** (`/seller/sales`): table of seller's EnergyTransactions (Buyer Name, Units Sold, Revenue, Date)
- **Revenue Analytics** (`/seller/analytics`): charts for Monthly Revenue, Units Sold per Month, Average Price Trend
- **Forecast** (`/seller/forecast`): projected next-month revenue computed from active listings and historical sales rate

### Shared Features
- Profile page per role (`/[role]/profile`): edit Full Name and Phone Number; Investor sees PAN and verification badge; changes saved to backend
- Notifications panel in top nav: unread count badge; dropdown list of system notifications
- All charts (Recharts or similar) use `#2C2C2C` background, `#3FAF7F`/`#4A90E2` series colors, light axis labels, no gridline glow

**User-visible outcome:** Users can visit GreenGrid Exchange, select a role, register/log in, and access a fully functional role-specific dashboard — investors can discover and fund renewable projects and manage their portfolio; buyers can browse and purchase green energy and track their environmental impact; sellers can list energy, view sales, and forecast revenue — all persisted in the Internet Computer canister with no external database.
