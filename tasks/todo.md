# Goal Bingo - Annual Goal Tracking App

## Project Overview
A gamified annual goal-tracking application with a dynamic Bingo grid interface, 3D animations, AI-powered reflections, and social media export capabilities.

---

## Tech Stack (Implemented)

```
Frontend:        Next.js 15 (App Router) + React 19
Styling:         Tailwind CSS v4 + shadcn/ui
Animations:      Framer Motion
Icons:           Lucide React
Database:        PostgreSQL (via Prisma 7 + @prisma/adapter-pg)
Auth:            NextAuth.js v5 (Beta) + Google OAuth
File Storage:    Uploadthing (configured)
AI:              Vercel AI SDK + Google Gemini 2.5 Flash
Export:          html-to-image
Package Manager: pnpm
```

---

## Implementation Plan

### Phase 1: Project Setup
- [x] Initialize Next.js 15 with pnpm
- [x] Configure Tailwind CSS + shadcn/ui
- [x] Set up Prisma + PostgreSQL schema
- [x] Configure environment variables

### Phase 2: Core Database Schema
- [x] User model
- [x] Board model (year-based, configurable grid)
- [x] Goal model (bingo cells)
- [x] Reflection model (journey entries)
- [x] Snapshot model (for time-lapse)

### Phase 3: Bingo Grid Interface
- [x] Create responsive configurable grid layout (3x3 to 7x7)
- [x] Implement goal cell component with progress ring
- [x] Add progress update functionality (0-100%)
- [x] Style cells based on completion state

### Phase 4: Journey Modal
- [x] Create modal component
- [x] Add reflection form (obstacles, victories, notes)
- [x] Photo upload capability
- [x] Icon selector with 25 Lucide icons

### Phase 5: 3D Flip Animation
- [x] Implement CSS 3D flip with Framer Motion
- [x] Front face: progress ring + percentage
- [x] Back face: photo or Lucide icon
- [x] Smooth transition on completion

### Phase 6: Milestone Celebrations
- [x] Detect row completion
- [x] Detect column completion
- [x] Detect diagonal completion
- [x] Detect corner completion
- [x] Detect full board (BLACKOUT!)
- [x] Create confetti/particle animations
- [x] Milestone banner notifications

### Phase 7: AI Caption Generator
- [x] Set up Vercel AI SDK
- [x] Create API route for narrative synthesis
- [x] Generate personalized year-in-review narrative
- [x] Copy and regenerate functionality

### Phase 8: Vision Board Mode
- [x] Create toggle for aesthetic view
- [x] Strip UI to minimal design
- [x] Polaroid-style layout for completed goals
- [x] Smooth transition between modes

### Phase 9: Export Features
- [x] Instagram square export (1080x1080)
- [x] X/Twitter export (1200x675)
- [x] HD Poster export (1920x1080)
- [x] Preview generation
- [x] Native share API support

### Phase 10: Polish
- [x] Mobile-first responsive design
- [x] Custom "Golden Memories" theme
- [x] Playfair Display + DM Sans typography
- [x] Gold/cream color palette with noise texture
- [x] Loading states and animations

---

## Decisions Made

1. **Database**: Prisma + PostgreSQL
2. **Grid Size**: Configurable (3x3 to 7x7)
3. **Auth**: Google OAuth only
4. **Design**: Mobile-first, responsive to desktop

---

## Bug Fix: Goal Persistence (LocalStorage)

### Problem
Goals are only stored in React state and lost on page refresh. The `use-board.ts` hook uses `useState` without any persistence layer.

### Solution
Add localStorage persistence to `use-board.ts`:
- [x] Load board from localStorage after component mounts (to avoid hydration mismatch)
- [x] Save board to localStorage whenever it changes
- [x] Use a consistent storage key based on year (`bingoals-board-{year}`)

### Files Modified
- `src/hooks/use-board.ts` - Added localStorage read/write with hydration-safe loading

### Changes Made
1. Added `loadBoard()` function - reads from localStorage, restores Date objects
2. Added `saveBoard()` function - writes board to localStorage
3. Added `isLoaded` state to track when localStorage data has been loaded
4. Used `useEffect` to load from localStorage after mount (avoids SSR hydration mismatch)
5. Only save to localStorage after initial load completes (prevents overwriting with empty board)

---

## Feature: Google Authentication

### Plan
Add Google OAuth sign-in to the app. Auth is already configured in `src/lib/auth.ts`, just need to wire up the UI.

### Tasks
- [x] Create SessionProvider wrapper for client components
- [x] Add user avatar and sign-in/sign-out button to header
- [x] Create login page for sign-in redirect

### Files Created/Modified
- `src/components/providers.tsx` - SessionProvider wrapper (new)
- `src/app/layout.tsx` - Wrapped app with Providers
- `src/components/header.tsx` - Added user avatar dropdown with sign-out
- `src/app/login/page.tsx` - Login page with Google sign-in (new)

### Changes Made
1. Created `providers.tsx` with SessionProvider from next-auth/react
2. Wrapped layout children with Providers component
3. Added useSession hook to Header component
4. Added user avatar with dropdown menu (shows email, sign out option)
5. Added "Sign in" button for unauthenticated users
6. Created login page at `/login` with Google OAuth button

---

## Fix: Prisma 7 Configuration

### Problem
Prisma 7 removed support for `url` in the datasource block of schema.prisma. Database connection must now be configured in `prisma.config.ts`.

### Solution
- [x] Create `prisma.config.ts` with datasource URL configuration
- [x] Remove `url` from datasource block in schema.prisma
- [x] Install `dotenv` package (required for env vars in prisma.config.ts)

### Files Created/Modified
- `prisma.config.ts` - New Prisma 7 config file with DATABASE_URL
- `prisma/schema.prisma` - Removed url from datasource block

---

## Recent Session Changes (January 2026)

### 1. Prisma 7 Adapter Migration
**Problem:** Prisma 7 requires an adapter for the new client engine.
**Solution:**
- [x] Installed `@prisma/adapter-pg` and `pg` packages
- [x] Updated `prisma/schema.prisma` generator to use `prisma-client` with custom output
- [x] Modified `src/lib/db.ts` to use `PrismaPg` adapter
- [x] Fixed import path for generated Prisma client

### 2. Goal Persistence on Logout
**Problem:** Goals persisted in localStorage after user logged out.
**Solution:**
- [x] Updated localStorage key to include userId: `bingoals-board-{year}-{userId}`

### 3. Database Storage Instead of LocalStorage
**Problem:** Goals were stored in localStorage, not persisted to database.
**Solution:**
- [x] Created `/api/board` route (GET to fetch/create board)
- [x] Created `/api/board/goals` route (POST to upsert, DELETE to remove)
- [x] Created `/api/board/goals/complete` route (POST to complete with reflection)
- [x] Rewrote `use-board.ts` hook to use API calls instead of localStorage

### 4. Sample Goals with Seed Script
- [x] Created `prisma/seed.ts` with 25 sample goals (8 completed with reflections)
- [x] Added sample Unsplash images for completed goals
- [x] Added `db:seed` script to package.json

### 5. Edit Completed Goals Feature
- [x] Created PATCH endpoint at `/api/board/goals/[position]`
- [x] Added `isEditing` prop to JourneyModal for edit mode
- [x] Added `updateCompletedGoal` function to useBoard hook
- [x] Updated GoalModal with completed goal view and "Edit Journey" button
- [x] Added `handleEditJourney` to Dashboard component

### 6. Switch to Gemini 2.5 Flash
**Problem:** User wanted to use Gemini instead of OpenAI for AI narratives.
**Solution:**
- [x] Replaced `@ai-sdk/openai` with `@ai-sdk/google`
- [x] Updated `/api/ai/narrative/route.ts` to use `google("gemini-2.5-flash")`
- [x] Updated `.env` with `GOOGLE_GENERATIVE_AI_API_KEY`

### 7. Fixed 500 Error on Narrative
**Problem:** Wrong Gemini model ID caused 500 error.
**Solution:**
- [x] Changed model ID from `gemini-2.5-flash-preview-05-20` to `gemini-2.5-flash`
- [x] Added better error logging to narrative route

---

## Review Section

### Summary of Implementation

Successfully built a complete gamified goal-tracking application with the following key features:

**Core UI Components:**
- `BingoGrid` - Configurable grid (3x3 to 7x7) with staggered animation entrance
- `BingoCell` - Individual cells with circular progress, 3D flip animation
- `CircularProgress` - SVG-based progress ring with gold gradient
- `Header` - Stats, view toggle, grid size selector, export/narrative buttons

**Modals:**
- `GoalModal` - Add/edit goals with title, description, progress slider
- `JourneyModal` - Reflection form with obstacles, victories, icon/photo selection

**Celebration System:**
- `Confetti` - Golden confetti animation on goal completion
- `MilestoneBanner` - Notification banners for row/column/diagonal/corner/blackout

**Vision Board:**
- `VisionBoard` - Aesthetic masonry layout with polaroid-style cards
- Random rotation and scale for organic feel

**Export:**
- `ExportTools` - Instagram, Twitter, HD poster formats
- Preview generation with html-to-image
- Native Web Share API support

**AI Integration:**
- `NarrativeDisplay` - AI-generated year-in-review stories
- `/api/ai/narrative` - Gemini 2.5 Flash-powered narrative synthesis

**Theme: "Golden Memories"**
- Warm, luxurious aesthetic
- Playfair Display (serif) + DM Sans (sans-serif)
- Color palette: Deep charcoal (#1a1814), Gold (#d4a853), Rose (#c4918e), Cream (#faf8f5)
- Noise texture overlay, card emboss effects, progress ring glow

### Files Created

```
src/
├── app/
│   ├── page.tsx                        # Main dashboard
│   ├── layout.tsx                      # Root layout with fonts
│   ├── globals.css                     # Custom theme + animations
│   └── api/
│       ├── auth/[...nextauth]/route.ts # NextAuth routes
│       └── ai/narrative/route.ts       # AI narrative API
├── components/
│   ├── header.tsx                      # App header
│   ├── dashboard.tsx                   # Main dashboard component
│   ├── ui/                             # shadcn components
│   ├── bingo/
│   │   ├── bingo-grid.tsx             # Configurable grid
│   │   ├── bingo-cell.tsx             # Individual cell
│   │   └── circular-progress.tsx       # Progress ring
│   ├── modals/
│   │   ├── goal-modal.tsx             # Add/edit goals
│   │   └── journey-modal.tsx          # Completion reflection
│   ├── celebration/
│   │   └── confetti.tsx               # Confetti + milestone banner
│   ├── vision-board/
│   │   └── vision-board.tsx           # Aesthetic view
│   ├── narrative/
│   │   └── narrative-display.tsx      # AI story display
│   └── export/
│       └── export-tools.tsx           # Social media export
├── hooks/
│   ├── use-board.ts                   # Board state management
│   └── use-narrative.ts               # AI narrative hook
├── lib/
│   ├── utils.ts                       # Utility functions
│   ├── db.ts                          # Prisma client
│   └── auth.ts                        # NextAuth config
└── types/
    ├── index.ts                       # Type definitions
    └── next-auth.d.ts                 # NextAuth type extensions
prisma/
└── schema.prisma                      # Database schema
```

### To Run the Application

1. Set up environment variables in `.env`:
   ```
   DATABASE_URL="postgresql://..."
   AUTH_SECRET="your-secret"
   AUTH_GOOGLE_ID="your-google-client-id"
   AUTH_GOOGLE_SECRET="your-google-client-secret"
   GOOGLE_GENERATIVE_AI_API_KEY="your-gemini-key"
   ```

2. Push database schema:
   ```bash
   pnpm db:push
   ```

3. Start development server:
   ```bash
   pnpm dev
   ```

4. Open http://localhost:3000

---

## Feature: Mini-Goals System (Replace Progress Slider)

### Problem
The current progress slider is too simplistic - users just drag a slider from 0-100%. We want to replace this with mini-goals (sub-tasks) where:
- Each mini-goal has a user-assigned percentage weight
- When a mini-goal is marked complete, its percentage adds to the parent goal's progress
- When total progress reaches 100%, the completion flow triggers

### Options

**Option A: Embedded Mini-Goals (Recommended)**
- Store mini-goals as a JSON array field on the Goal model
- Simpler database schema (no new table)
- Mini-goals: `[{ id, title, percentage, isComplete }]`
- Progress calculated from completed mini-goals

**Option B: Separate MiniGoal Table**
- Create a new `MiniGoal` model with relation to `Goal`
- More normalized database design
- More complex queries but better for future features (due dates, notes per mini-goal, etc.)

**Option C: Hybrid - JSON Array with Migration Path**
- Start with JSON array (simpler)
- Design API to allow future migration to separate table if needed

### Chosen Approach: Option B (Separate Table)

**User Decisions:**
1. Separate `MiniGoal` table (for future extensibility)
2. No maximum number of mini-goals (unlimited)
3. Mini-goal percentages must total exactly 100%

### Implementation Plan

- [ ] **1. Database Schema Update**
  - Add `MiniGoal` model with relation to `Goal`
  - Fields: id, goalId, title, percentage, isComplete
  - Run migration

- [ ] **2. Update Types**
  - Add `MiniGoal` interface
  - Update `Goal` interface to include `miniGoals?: MiniGoal[]`

- [ ] **3. Create API Routes for Mini-Goals**
  - POST `/api/board/goals/[position]/mini-goals` - Create mini-goal
  - PATCH `/api/board/goals/[position]/mini-goals/[id]` - Toggle complete
  - DELETE `/api/board/goals/[position]/mini-goals/[id]` - Delete mini-goal

- [ ] **4. Update Goal Modal UI**
  - Remove the progress slider
  - Add mini-goals section with:
    - List of existing mini-goals with checkbox + percentage + delete
    - Form to add new mini-goal (title + percentage)
    - Show total percentage allocated (must equal 100%)
    - Show current progress (sum of completed)
  - Validation: can't save if total != 100%

- [ ] **5. Update Progress Calculation**
  - Progress = sum of completed mini-goal percentages
  - When progress = 100%, trigger completion flow
  - Update `use-board.ts` to calculate from mini-goals

- [ ] **6. Update Existing API Routes**
  - Include miniGoals in goal queries
  - Update goal progress when mini-goals change

- [ ] **7. Test Everything**
  - Create goal, add mini-goals totaling 100%
  - Mark mini-goals complete one by one
  - Verify progress updates correctly
  - Verify completion triggers at exactly 100%

### Files to Modify/Create
1. `prisma/schema.prisma` - Add MiniGoal model
2. `src/types/index.ts` - Add MiniGoal interface
3. `src/app/api/board/goals/[position]/mini-goals/route.ts` - New API route
4. `src/components/modals/goal-modal.tsx` - Replace slider with mini-goals UI
5. `src/hooks/use-board.ts` - Add mini-goal functions, update progress calc
6. `src/app/api/board/goals/route.ts` - Include miniGoals in queries

---

## Implementation Review

### Mini-Goals Feature - Completed

**Summary of Changes:**

1. **Database Schema** (`prisma/schema.prisma`)
   - Added `MiniGoal` model with fields: id, goalId, title, percentage, isComplete
   - Added relation from Goal to MiniGoal (one-to-many)

2. **TypeScript Types** (`src/types/index.ts`)
   - Added `MiniGoal` interface
   - Updated `Goal` interface to include optional `miniGoals` array

3. **API Routes** (`src/app/api/board/goals/[position]/mini-goals/route.ts`)
   - POST: Create new mini-goal
   - PATCH: Toggle mini-goal completion (also updates parent goal progress)
   - DELETE: Remove mini-goal

4. **Goal Modal UI** (`src/components/modals/goal-modal.tsx`)
   - Removed progress slider
   - Added mini-goals list with checkbox, title, percentage badge, delete button
   - Added inline form to add new mini-goals
   - Shows allocated percentage vs completed progress
   - Dual progress bar visualization
   - Triggers completion flow when progress reaches 100%

5. **Board Hook** (`src/hooks/use-board.ts`)
   - Added `addMiniGoal`, `toggleMiniGoal`, `deleteMiniGoal` functions
   - Updated `transformApiBoard` to include miniGoals
   - Progress now calculated from completed mini-goals

6. **Existing API Routes**
   - Updated `/api/board` and `/api/board/goals` to include miniGoals in queries

7. **Dashboard** (`src/components/dashboard.tsx`)
   - Wired up mini-goal handlers to GoalModal

### Bug Fixes - Completed

1. **Story Modal** (`src/components/narrative/narrative-display.tsx`)
   - Fixed scrolling by using flex layout with overflow-y-auto
   - Improved paragraph rendering with proper spacing
   - Made action buttons sticky at bottom

2. **Export Feature** (`src/components/export/export-tools.tsx`)
   - Fixed image capture by targeting the bingo-card element directly
   - Improved scaling calculation for different export formats
   - Changed background color to match app theme (#fafafa)

3. **Export 3D Flip Issue** (January 2026)
   - **Problem**: Export was capturing the back face of 3D-flipped completed cards (showing green "DONE") instead of the front face (progress circles)
   - **Root Cause**: `html-to-image` doesn't properly handle CSS 3D transforms with `backfaceVisibility`
   - **Solution**: Added `exportMode` prop that disables the flip animation during capture
   - **Files Modified**:
     - `src/components/bingo/bingo-cell.tsx` - Added `exportMode` prop, conditionally disable flip
     - `src/components/bingo/bingo-grid.tsx` - Pass through `exportMode` prop
     - `src/components/dashboard.tsx` - Added `isExporting` state, passed to BingoGrid
     - `src/components/export/export-tools.tsx` - Added `onExportStart`/`onExportEnd` callbacks with small delay for state propagation

---

## Feature: Edit Mini-Goals (January 2026)

### Problem
Currently, mini-goals can be added, toggled (complete/incomplete), and deleted, but **cannot be edited** after creation. Users need to be able to edit the title and percentage of existing mini-goals.

### Current State
- **Add**: POST `/api/board/goals/[position]/mini-goals` - Works
- **Toggle**: PATCH `/api/board/goals/[position]/mini-goals` - Only toggles `isComplete`
- **Delete**: DELETE `/api/board/goals/[position]/mini-goals?id=xxx` - Works
- **Edit**: NOT IMPLEMENTED

### Options for UI Approach

**Option A: Inline Edit (Click to Edit)**
- User clicks on mini-goal title/percentage to enter edit mode
- Inline input fields replace text
- Save on Enter or blur, Cancel on Escape
- Minimal UI changes, feels natural

**Option B: Edit Modal**
- Add edit button (pencil icon) to each mini-goal
- Opens small modal/popover with title and percentage fields
- More explicit but adds another layer of UI

**Option C: Swipe/Long-press for Mobile**
- Edit action revealed on swipe or long-press
- Good for mobile but not discoverable on desktop

### Recommended: Option A (Inline Edit)
- Simplest implementation
- Best UX - just click to edit
- No additional modals or complexity

### Implementation Plan

- [ ] **1. Update API Route**
  - Modify PATCH endpoint to accept optional `title` and `percentage` fields
  - Keep existing `isComplete` toggle functionality
  - Validate percentage changes (recalculate total)

- [ ] **2. Update use-board.ts Hook**
  - Add `updateMiniGoal` function for editing title/percentage

- [ ] **3. Update Goal Modal UI**
  - Add edit state for each mini-goal (which one is being edited)
  - Replace title display with input when editing
  - Replace percentage display with input when editing
  - Add save/cancel controls or handle Enter/Escape/blur
  - Add pencil icon button to trigger edit mode

- [ ] **4. Test**
  - Edit mini-goal title
  - Edit mini-goal percentage
  - Verify percentage validation still works
  - Verify progress calculation updates correctly

### Files to Modify
1. `src/app/api/board/goals/[position]/mini-goals/route.ts` - Extend PATCH
2. `src/hooks/use-board.ts` - Add `updateMiniGoal` function
3. `src/components/modals/goal-modal.tsx` - Add inline edit UI
4. `src/components/dashboard.tsx` - Wire up edit handler

### Implementation Review - Completed

**Summary of Changes:**

1. **API Route** (`src/app/api/board/goals/[position]/mini-goals/route.ts`)
   - Extended PATCH endpoint to accept optional `title` and `percentage` fields
   - Kept backward compatibility with existing `isComplete` toggle
   - Progress recalculated when percentage changes

2. **Hook** (`src/hooks/use-board.ts`)
   - Added `updateMiniGoal(position, miniGoalId, updates)` function
   - Optimistic UI update for instant feedback
   - Exported from hook return

3. **Goal Modal UI** (`src/components/modals/goal-modal.tsx`)
   - Added edit state tracking (`editingMiniGoalId`, `editingTitle`, `editingPercentage`)
   - Inline edit mode: when editing, shows input fields for title and percentage
   - Pencil icon button appears on hover to trigger edit mode
   - Save with Enter or checkmark button, cancel with Escape or X button
   - State resets when modal closes

4. **Dashboard** (`src/components/dashboard.tsx`)
   - Added `handleUpdateMiniGoal` callback
   - Passed `onUpdateMiniGoal` prop to GoalModal

**How to Use:**
1. Open a goal with mini-goals
2. Hover over any mini-goal to see the pencil icon
3. Click pencil to enter edit mode
4. Modify title and/or percentage
5. Press Enter or click checkmark to save
6. Press Escape or click X to cancel