# 💰 Finance & Growth Tracker

A full-stack personal finance and growth tracking dashboard — built for a client to track their journey to financial independence. Manage income, expenses, investments, side hustles, social media growth, content planning, goals, and more — all in one place.

![Dashboard](docs/screenshots/dashboard.png)

---

## ✨ Features

### 📊 Dashboard
At-a-glance view of net worth progress, monthly income vs expenses, portfolio value, side hustle count, social followers, and a 6-month trend chart.

### 💵 Income & Expenses
Track all income streams and expenses with category breakdowns, monthly summaries, and transaction history.

![Income](docs/screenshots/income.png)

### 📈 Investments
Monitor your portfolio — stocks, ETFs, index funds, crypto, retirement accounts (401k/IRA), bonds, and real estate. Track invested amount vs current value with gain/loss calculations.

![Investments](docs/screenshots/investments.png)

### 🚀 Side Hustles
Catalog all side income sources with status tracking (active, paused, idea), platform info, and monthly targets.

![Side Hustles](docs/screenshots/hustles.png)

### 🎯 Goals
Set financial and personal goals with progress tracking, deadlines, and visual progress bars.

![Goals](docs/screenshots/goals.png)

### 📱 Social Media
Track follower growth, engagement rates, and posting metrics across platforms with sparkline trend charts.

![Social](docs/screenshots/social.png)

### 📝 Content Calendar
Plan and schedule content across platforms with status tracking (planned, published, recorded).

![Content](docs/screenshots/content.png)

### 📅 Calendar
Monthly calendar view of all financial events, bill due dates, and personal reminders.

![Calendar](docs/screenshots/calendar.png)

### 📉 Reports
Visual monthly reports with income vs expense charts, savings rate trends, and financial summaries.

![Reports](docs/screenshots/reports.png)

### 🤖 Ava (AI Assistant)
Built-in AI financial assistant that understands your data and can answer questions about budgeting, investments, tax strategies, and more.

![Ava](docs/screenshots/ava.png)

### ⚙️ Settings
Configure currency, retirement target, net worth, and personal preferences.

![Settings](docs/screenshots/settings.png)

---

## 🛠 Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | React 19, Vite, Tailwind CSS v4, Recharts, Wouter |
| **Backend** | Hono (API framework) |
| **Database** | Cloudflare D1 (SQLite), Drizzle ORM |
| **AI** | AI SDK (Vercel) for Ava assistant |
| **Runtime** | Cloudflare Workers |
| **UI Components** | shadcn/ui, Lucide Icons |

---

## 📁 Project Structure

```
src/
├── web/                    # React frontend
│   ├── pages/              # 11 page components
│   │   ├── Dashboard.tsx
│   │   ├── Income.tsx
│   │   ├── Investments.tsx
│   │   ├── Hustles.tsx
│   │   ├── Social.tsx
│   │   ├── Content.tsx
│   │   ├── Goals.tsx
│   │   ├── CalendarPage.tsx
│   │   ├── Reports.tsx
│   │   ├── Ava.tsx
│   │   └── SettingsPage.tsx
│   ├── components/         # Shared components & UI
│   ├── lib/                # Utilities
│   ├── app.tsx             # Router & layout
│   └── styles.css          # Tailwind v4 theme
│
├── api/                    # Hono backend
│   ├── routes/             # API endpoints
│   ├── database/           # Drizzle schema
│   ├── migrations/         # SQL migrations
│   ├── agent/              # Ava AI agent
│   └── index.ts            # API entry point
```

---

## 🚀 Getting Started

### Prerequisites
- [Bun](https://bun.sh/) runtime
- [Wrangler](https://developers.cloudflare.com/workers/wrangler/) CLI (for Cloudflare D1)

### Install & Run

```bash
# Clone the repo
git clone https://github.com/vanshD23/finance-growth-tracker.git
cd finance-growth-tracker

# Install dependencies
bun install

# Generate types and run migrations
bun cf-typegen
bun db:generate
bun db:migrate

# Start dev server
bun dev
```

The app will be running at `http://localhost:5173`.

### Environment Variables

Create a `.env.local` file:

```env
# AI Gateway (for Ava assistant)
AI_GATEWAY_BASE_URL=your_gateway_url
AI_GATEWAY_API_KEY=your_api_key
```

---

## 🔧 Key Commands

```bash
bun dev              # Start development server
bun build            # Build for production
bun db:generate      # Generate migrations from schema
bun db:migrate       # Apply migrations locally
bun cf-typegen       # Generate Cloudflare types
```

---

## 📝 Notes

- Built as a **client project** — a personal command center for tracking the journey to financial independence
- Default currency is USD with K/M/B formatting
- All data is stored in Cloudflare D1 (SQLite at the edge)
- Ava AI assistant provides context-aware financial advice (US-focused: 401k, Roth IRA, S&P 500, HSA)
- Tailwind CSS v4 — no `tailwind.config.js`, all config via `@theme` in CSS

---

Built with ❤️ using [Runable](https://runable.com)
