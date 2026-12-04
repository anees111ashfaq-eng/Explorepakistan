# Explore Pakistan

Full-stack luxury tourism platform built with **React + Vite** on the frontend, **Node.js + Express** on the backend, **MongoDB** for persistence, and the official **Google Gen AI SDK (`@google/genai`)** for AI travel planning.

## Project Structure

```
c:\project ai\
├── backend/
│   ├── .env.example
│   ├── package.json
│   └── src/
│       ├── app.js
│       ├── server.js
│       ├── config/          # Environment loader & Mongoose DB connection
│       ├── constants/       # Region & category constants
│       ├── controllers/     # Auth, Admin, AI, Destination, Hotel, Package, Booking, Review, Inquiry
│       ├── middleware/      # JWT Auth & RBAC, Rate limiter, DB guard, Validation, Error handler
│       ├── models/          # User, Destination, TourPackage, Hotel, Booking, Review, Inquiry, ChatSession, TravelPlan
│       ├── routes/          # Modular /api/v1 Express routers
│       ├── scripts/         # Live Gemini connection test (testGemini.js)
│       ├── seed/            # 8 Pakistan destinations, hotels, tours, reviews & admin bootstrap
│       ├── services/        # Official Google Gemini AI service (geminiService.js)
│       └── utils/           # ApiError, apiResponse, authTokens (scrypt + HS256 JWT)
└── frontend/
    ├── .env.example
    ├── vite.config.js       # Proxies /api to http://127.0.0.1:5000
    ├── package.json
    └── src/
        ├── assets/images/   # Curated photorealistic Pakistan landscape & hotel imagery
        ├── styles/          # Design tokens, global styles, animations
        ├── services/        # API client & typed service modules
        ├── hooks/           # useAsync, useDebounce
        ├── data/            # Region & filter metadata
        ├── utils/           # Frontend booking validation
        ├── components/      # Reusable UI primitives, layout, cards & Admin dashboard tabs
        └── pages/           # Home, Destinations, Detail, Hotels, Tours, Book, AI Assistant, About, Contact, Admin
```

## Environment Configuration

### Backend (`backend/.env`)
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://127.0.0.1:27017/explore_pakistan
CLIENT_ORIGIN=http://localhost:5173
AUTO_SEED=true
GEMINI_API_KEY=your_google_ai_studio_api_key
GEMINI_MODEL=gemini-2.5-flash
ADMIN_KEY=explore-admin-2026
JWT_SECRET=replace_with_strong_secret
JWT_EXPIRES_HOURS=12
ADMIN_EMAIL=admin@explorepakistan.travel
ADMIN_PASSWORD=Admin@ExplorePK2026
```

### Frontend (`frontend/.env`)
```env
VITE_API_BASE_URL=/api/v1
VITE_APP_NAME=Explore Pakistan
```

## API Endpoints (`/api/v1`)
- `GET /health` — Service, MongoDB & Gemini status
- `POST /auth/login` & `GET /auth/me` — Admin/staff JWT login & profile
- `GET /destinations` & `GET /destinations/:slug` — 8 featured Pakistan destinations, search & filters
- `GET /hotels` & `GET /hotels/:slug` — Luxury hotels & palaces
- `GET /packages` & `GET /packages/:slug` — Guided tour packages
- `POST /bookings` & `GET /bookings/reference/:reference` — Booking submission & status lookup
- `GET/POST /reviews` & `POST /inquiries` — Customer reviews & custom trip inquiries
- `GET /ai/health`, `POST /ai/chat`, `GET /ai/chat/:sessionId`, `POST /ai/plan`, `POST /ai/compare` — Real Google Gemini AI endpoints
- `GET/POST/PATCH/DELETE /admin/*` — Role-protected admin analytics & CRUD (destinations, packages, hotels, bookings, reviews)

## Running Locally (Windows PowerShell)

1. **Install dependencies** (if not already installed):
   ```powershell
   cd "c:\project ai\backend"
   npm.cmd install
   cd "c:\project ai\frontend"
   npm.cmd install
   ```

2. **Start MongoDB**:
   Ensure a local `mongod` service is running on `127.0.0.1:27017` OR set `MONGODB_URI` in `backend/.env` to your MongoDB Atlas connection string.

3. **Test Gemini API connection**:
   Set `GEMINI_API_KEY` in `backend/.env`, then run:
   ```powershell
   cd "c:\project ai\backend"
   npm.cmd run test:gemini
   ```

4. **Start Backend & Frontend**:
   ```powershell
   # Terminal 1 (Backend on http://localhost:5000)
   cd "c:\project ai\backend"
   npm.cmd run dev

   # Terminal 2 (Frontend on http://localhost:5173)
   cd "c:\project ai\frontend"
   npm.cmd run dev
   ```
