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

---

## Feature: Enhanced BinGoals Experience (January 2026)

### Overview
Transform BinGoals into a more engaging, customizable, and social goal-tracking app inspired by Vision Board & Goal Tracker apps. The features include:

1. **iPhone-sized card** - Mobile-first bingo card dimensions
2. **Grace Square** - Auto-complete center square (customizable)
3. **Shared Square** - Collaborative goals with another user
4. **Goal Gems** - Rename mini-goals with gem theming
5. **Goal-den Moment** - Proof photo uploads with reflection prompts
6. **Your Goal-den Year** - End-of-year highlight review
7. **Visual Styles** - User-selectable themes

---

### Feature 1: iPhone-Sized Card

**Current State:** Card scales responsively but uses available space.

**Options:**

**Option A: Fixed iPhone Aspect Ratio (Recommended)**
- Lock card to iPhone 14 Pro dimensions (393×852 or similar 9:19.5 ratio)
- Card floats centered on larger screens
- Natural mobile feel even on desktop
- Export already optimized for this size

**Option B: Responsive with Max Width**
- Keep responsive but cap max-width at ~400px
- Less dramatic change, still scales on very small screens

**Option C: Device Detection**
- iPhone dimensions on mobile, larger on desktop
- More complex, different UX per device

**Recommended: Option A** - Consistent mobile-first experience

**Implementation:**
- [ ] Update `bingo-grid.tsx` to use fixed width (393px) and aspect ratio
- [ ] Add centered container styling in dashboard
- [ ] Ensure grid cells scale proportionally within fixed card
- [ ] Update export dimensions to match

---

### Feature 2: Grace Square (Auto-Complete Center)

**Current State:** Center cell (position 12 on 5x5) is a regular goal cell.

**Options:**

**Option A: Special "Grace" Goal Type (Recommended)**
- Add `isGraceSquare` boolean to Goal model
- Center cell auto-marked complete at year start
- User can customize title ("Grace", "Free", custom text)
- Shows special icon/design (star, heart, etc.)

**Option B: Board-Level Grace Setting**
- Add `graceSquareText` field to Board model
- No Goal record needed - rendered differently
- Simpler data model but less flexible

**Option C: Optional Grace Toggle**
- User can enable/disable grace square per board
- Add toggle in settings
- More control but more complexity

**Recommended: Option A** - Flexible and data-consistent

**Implementation:**
- [ ] Add `isGraceSquare` boolean to Goal model (default false)
- [ ] Add `graceSquareTitle` to Board model (default "Grace")
- [ ] Auto-create grace goal at center when board created
- [ ] Special UI for grace cell (different background, icon)
- [ ] Allow editing grace square title in settings
- [ ] Grace square counts toward milestones

---

### Feature 3: Shared Square (Collaborative Goals)

**Current State:** Goals are single-user only.

**Options:**

**Option A: Simple Partner Field (Recommended for MVP)**
- Add `sharedWithEmail` field to Goal model
- Partner sees shared goals on their board (read-only or collaborative)
- Both users can contribute mini-goals
- Simple implementation, no complex permissions

**Option B: Full Collaboration System**
- Create `SharedGoal` junction table
- Multiple contributors per goal
- Complex permission system
- Notifications for contributions
- More robust but much more complex

**Option C: External Sharing Only**
- Just display partner name "Save money with __"
- No actual system integration
- Partner doesn't need account
- Simplest but least functional

**Recommended: Option A** - Balance of functionality and simplicity

**Implementation:**
- [ ] Add `sharedWithEmail` and `sharedWithName` to Goal model
- [ ] Add "Shared Square" toggle in goal modal
- [ ] Input for partner's name/email
- [ ] Special UI indicator for shared goals
- [ ] API to fetch goals shared with current user
- [ ] Display shared goals on partner's board (separate section or overlay)

---

### Feature 4: Goal Gems (Rename Mini-Goals)

**Current State:** Called "mini-goals" throughout the app.

**Options:**

**Option A: Simple Rename (Recommended)**
- Find/replace "mini-goal" with "Goal Gem" in UI text
- Add gem icon (💎) in UI elements
- No data model changes
- Quick win, immediate branding improvement

**Option B: Themed Gem Types**
- Different gem types (Ruby, Emerald, Diamond) for different percentages
- Visual variety based on percentage weight
- More fun but more complex

**Option C: Collectible System**
- Track total gems earned across all goals
- Gem counter in header
- Gamification layer
- Adds complexity but increases engagement

**Recommended: Option A for now** - Quick branding win, Option C as future enhancement

**Implementation:**
- [ ] Update all UI strings: "mini-goal" → "Goal Gem"
- [ ] Add gem icon (💎 or Lucide gem icon) next to Goal Gems
- [ ] Update modal headers and labels
- [ ] Update any tooltips or help text

---

### Feature 5: Goal-den Moment (Proof Photos with Prompts)

**Current State:** Photo upload exists in Journey Modal but no reflection prompts.

**Options:**

**Option A: Randomized Prompt System (Recommended)**
- Array of reflection prompts (10-15 questions)
- Randomly select one when user uploads photo
- Store prompt + answer in Reflection model
- Display in year review

Example prompts:
- "What made this possible?"
- "How do you feel right now?"
- "Who helped you achieve this?"
- "What would you tell yourself from the start?"
- "What surprised you most?"

**Option B: User-Selected Prompt**
- Show all prompts, user picks one to answer
- More control but slower flow

**Option C: AI-Generated Prompt**
- Use Gemini to generate context-aware prompt based on goal
- Most personalized but adds API calls

**Recommended: Option A** - Balanced surprise and simplicity

**Implementation:**
- [ ] Create prompts array in constants file
- [ ] Add `reflectionPrompt` and `reflectionAnswer` fields to Reflection model
- [ ] Update Journey Modal to show random prompt after photo upload
- [ ] Add text input for prompt answer
- [ ] Display prompt/answer in completed goal view
- [ ] Include in year review

---

### Feature 6: Your Goal-den Year (Year-End Review)

**Current State:** AI narrative exists but basic text format.

**Options:**

**Option A: Enhanced Visual Review (Recommended)**
- Slideshow/carousel of completed goals
- Each slide shows: goal title, Goal-den Moment photo, reflection answer
- Stats summary (goals completed, gems earned, milestones hit)
- AI-generated narrative as intro/outro
- Shareable as image or video

**Option B: Printable PDF Report**
- Generate PDF with all completed goals
- Include photos, reflections, stats
- More formal, less interactive

**Option C: Social Story Format**
- Instagram Stories-style format
- Multiple slides auto-advancing
- More trendy but more complex to build

**Recommended: Option A** - Rich but achievable

**Implementation:**
- [ ] Create `YearReview` component with carousel/slideshow
- [ ] Calculate year stats (goals, gems, milestones)
- [ ] Display Goal-den Moments with prompts/answers
- [ ] Integrate AI narrative as intro
- [ ] Export as shareable image
- [ ] Only available when year is complete or manually triggered

---

### Feature 7: Visual Styles (Themes)

**Current State:** Single "Golden Memories" B&W theme.

**Options:**

**Option A: Preset Theme Selection (Recommended)**
- 3-5 preset themes stored in CSS variables
- User selects in settings, stored in localStorage or User model
- Themes: Classic B&W, Rose Gold, Ocean Blue, Forest Green, Midnight

**Option B: Full Color Customization**
- Color pickers for primary, secondary, accent colors
- Preview before applying
- More flexible but overwhelming for most users

**Option C: Seasonal Auto-Themes**
- Theme changes based on season/month
- Automatic, no user choice
- Fun but removes personalization

**Recommended: Option A** - Curated choices, simple implementation

**Implementation:**
- [ ] Create theme definitions (CSS custom properties)
- [ ] Add `theme` field to User model (or localStorage)
- [ ] Create ThemeSelector component
- [ ] Apply theme on app load
- [ ] Update globals.css to use CSS variables consistently

---

### Implementation Priority Order

**Phase 1 (Quick Wins):**
1. Goal Gems rename (Option A) - 30 min
2. iPhone card size (Option A) - 1 hour

**Phase 2 (Core Features):**
3. Grace Square (Option A) - 2 hours
4. Goal-den Moment prompts (Option A) - 2 hours
5. Visual Styles (Option A) - 3 hours

**Phase 3 (Advanced):**
6. Your Goal-den Year review (Option A) - 4 hours
7. Shared Square (Option A) - 4 hours

---

### Decisions Made

1. **Grace Square**: Always centered (for odd grids). Even grids (4x4, 6x6) skip grace square.
2. **Shared Square**: Partner needs BinGoals account - full collaboration.
3. **Visual Styles**: 5 preset themes (see below).
4. **Goal-den Year**: Available anytime as "Your Progress So Far".

---

### Proposed Theme Options

| Theme | Primary | Accent | Background | Vibe |
|-------|---------|--------|------------|------|
| **Classic Noir** | #171717 | #d4d4d4 | #fafafa | Current B&W, minimal |
| **Rose Gold** | #b76e79 | #f4e4e4 | #fdf8f8 | Warm, feminine |
| **Ocean Breeze** | #0369a1 | #7dd3fc | #f0f9ff | Cool, calming |
| **Forest Moss** | #166534 | #86efac | #f0fdf4 | Earthy, natural |
| **Midnight Luxe** | #1e1b4b | #a78bfa | #0f0f23 | Dark mode, premium |

---

### Final Implementation Plan (Prioritized)

#### Phase 1: Core Experience (High Impact)
- [ ] **1.1** iPhone-sized card (393px, centered)
- [ ] **1.2** Goal Gems rename (mini-goals → Goal Gems)
- [ ] **1.3** Grace Square (auto-complete center, customizable title)

#### Phase 2: Engagement Features
- [ ] **2.1** Goal-den Moment (proof photos + random prompts)
- [ ] **2.2** Visual Styles (5 preset themes)
- [ ] **2.3** Your Goal-den Year / Progress So Far (slideshow review)

#### Phase 3: Social Features
- [ ] **3.1** Shared Square (collaborative goals with partner account)

---

### Detailed Task Breakdown

#### 1.1 iPhone-Sized Card
- [ ] Set bingo card max-width to 393px
- [ ] Center card in viewport on all screen sizes
- [ ] Adjust cell sizing to fit proportionally
- [ ] Update export to match new dimensions

#### 1.2 Goal Gems Rename
- [ ] Update goal-modal.tsx: "Mini-Goals" → "Goal Gems"
- [ ] Add Gem icon (💎) to section header
- [ ] Update placeholder text and labels

#### 1.3 Grace Square
- [ ] Add `isGraceSquare` to Goal model
- [ ] Add `graceSquareTitle` to Board model (default: "Grace")
- [ ] Auto-create grace goal on board creation (center position)
- [ ] Special UI: star icon, gold/highlighted background
- [ ] Settings to customize grace square title
- [ ] Handle odd grids only (3x3, 5x5, 7x7)

#### 2.1 Goal-den Moment
- [ ] Create prompts constant array (10+ questions)
- [ ] Add `reflectionPrompt` and `reflectionAnswer` to Reflection model
- [ ] Show random prompt when photo uploaded in Journey Modal
- [ ] Text input for user's answer
- [ ] Display in completed goal view

#### 2.2 Visual Styles
- [ ] Create theme definitions object
- [ ] Add theme CSS variables to globals.css
- [ ] Create ThemeSelector component (dropdown in header)
- [ ] Store preference in localStorage
- [ ] Apply theme class to body on load

#### 2.3 Your Goal-den Year
- [ ] Create YearReview component
- [ ] Stats calculation (goals, gems, milestones)
- [ ] Carousel/slideshow of completed goals
- [ ] Show Goal-den Moment photos + prompt answers
- [ ] AI narrative integration
- [ ] Export as shareable image
- [ ] Rename button to "Your Progress So Far"

#### 3.1 Shared Square
- [ ] Add `sharedWithUserId` to Goal model
- [ ] Add "Share with partner" toggle in goal modal
- [ ] Email input to find partner by account
- [ ] Special UI indicator (👥 icon)
- [ ] API to fetch goals shared with current user
- [ ] Show shared goals in separate section
- [ ] Both users can add/complete Goal Gems

---

## Implementation Review - January 2026

### Phase 1 & 2 Features Completed

#### 1. iPhone-Sized Card
- **File**: `src/components/bingo/bingo-grid.tsx:81`
- Set max-width to 393px (iPhone 14 Pro width)
- Card floats centered on all screen sizes
- Uses `flex justify-center` for centering

#### 2. Goal Gems Rename
- **File**: `src/components/modals/goal-modal.tsx`
- Replaced all "Mini-Goals" text with "Goal Gems"
- Added Gem icon from Lucide to section headers
- Updated placeholder text and helper messages

#### 3. Grace Square
- **Schema**: Added `isGraceSquare` to Goal model, `graceSquareTitle` to Board model
- **API**: Auto-creates Grace Square at center (position 12) when board is created
- **UI**: Special golden gradient design in bingo-cell.tsx
- **Modal**: Custom read-only view for Grace Square with sparkles icon
- Only works on odd grids (3x3, 5x5, 7x7)

#### 4. Goal-den Moment
- **File**: `src/lib/constants.ts` - Created 12 reflection prompts
- **Schema**: Added `reflectionPrompt` and `reflectionAnswer` to Reflection model
- **UI**: Random prompt appears after photo upload in Journey Modal
- **Display**: Shows prompt/answer in completed goal view

#### 5. Visual Styles (5 Themes)
- **File**: `src/lib/constants.ts` - Theme definitions
- **Hook**: `src/hooks/use-theme.ts` - Theme state management
- **Component**: `src/components/theme-selector.tsx` - Dropdown in header
- **Provider**: `src/components/theme-provider.tsx` - Applies theme on load
- **CSS**: Updated `globals.css` to use CSS variables
- **Themes**: Classic Noir, Rose Gold, Ocean Breeze, Forest Moss, Midnight Luxe

#### 6. Your Progress So Far (Year Review)
- **Component**: `src/components/year-review/year-review.tsx`
- Slideshow carousel of completed goals
- Stats summary: Goals done, Gems earned, Total goals
- Displays Goal-den Moment photos with prompts/answers
- Integrates AI narrative as final slide
- Header button renamed from "Story" to "My Progress"

### Files Created
```
src/lib/constants.ts              - Prompts and themes
src/hooks/use-theme.ts            - Theme hook
src/components/theme-selector.tsx - Theme dropdown
src/components/theme-provider.tsx - Theme initialization
src/components/year-review/year-review.tsx - Progress slideshow
```

### Files Modified
```
prisma/schema.prisma              - Added isGraceSquare, graceSquareTitle, reflectionPrompt, reflectionAnswer
src/types/index.ts                - Updated interfaces
src/app/globals.css               - CSS variables for theming
src/app/api/board/route.ts        - Auto-create Grace Square
src/app/api/board/goals/complete/route.ts - Handle reflection prompts
src/components/bingo/bingo-grid.tsx - iPhone sizing
src/components/bingo/bingo-cell.tsx - Grace Square styling
src/components/modals/goal-modal.tsx - Goal Gems rename, Grace Square view
src/components/modals/journey-modal.tsx - Goal-den Moment prompts
src/components/header.tsx         - Theme selector, My Progress button
src/components/providers.tsx      - Theme provider
src/components/dashboard.tsx      - Year review integration
src/hooks/use-board.ts            - Updated types
```

### Remaining (Phase 3 - Future)
- Shared Square (collaborative goals with partner accounts)

### How to Test
1. Run `npx prisma db push` to update schema
2. Start app with `pnpm dev`
3. Create a new account (old boards won't have Grace Square)
4. Click theme palette icon to change themes
5. Complete a goal with photo to see Goal-den Moment prompt
6. Click "My Progress" to see the year review slideshow

---

## Feature: Multiple Boards (January 2026)

### Problem
Currently, users can only have ONE board per year due to the `@@unique([userId, year])` constraint. Users want to create multiple boards for different goal categories (e.g., "Career Goals", "Health Goals", "Personal Goals").

### Current Architecture
- Board model has `@@unique([userId, year])` - one board per user per year
- `use-board.ts` fetches the single board for current year
- All API routes assume one board per year
- Dashboard shows single board

### Options

**Option A: Remove Year Constraint (Recommended)**
- Remove `@@unique([userId, year])` constraint
- Allow unlimited boards per user
- Add board name as required field
- Add board selector dropdown in header
- Store "active board" in localStorage or URL

**Option B: Board "Categories" within Year**
- Keep year constraint but add categories
- Each year can have multiple categories
- More restrictive but maintains year organization

**Option C: Board "Workspace" Model**
- Create separate Workspace model
- Boards belong to workspaces
- More complex, good for teams
- Overkill for personal use

### Chosen: Option A - Simple Multiple Boards

### Implementation Plan

- [ ] **1. Database Schema Update**
  - Remove `@@unique([userId, year])` from Board model
  - Add `isDefault` boolean field to mark primary board
  - Keep `year` field for organization (optional use)
  - Run `prisma db push`

- [ ] **2. API Updates**
  - `GET /api/boards` - List all user's boards
  - `POST /api/boards` - Create new board
  - `DELETE /api/boards/[id]` - Delete board
  - `PATCH /api/boards/[id]` - Update board (rename, set default)
  - Update `GET /api/board` to accept `boardId` query param
  - Update goal routes to use `boardId` instead of finding by year

- [ ] **3. Types Update**
  - Update `Board` interface with `isDefault`
  - Add `BoardSummary` interface for board list

- [ ] **4. Hook Updates**
  - Add `useBoards` hook for board list management
  - Update `useBoard` to accept `boardId` parameter
  - Add functions: `createBoard`, `deleteBoard`, `renameBoard`, `setDefaultBoard`

- [ ] **5. UI Components**
  - Create `BoardSelector` component (dropdown in header)
  - Create `CreateBoardModal` for new board creation
  - Create `BoardSettings` for rename/delete
  - Update dashboard to switch boards

- [ ] **6. State Management**
  - Store active `boardId` in URL query param or localStorage
  - Remember last active board per user

- [ ] **7. Testing**
  - Create multiple boards
  - Switch between boards
  - Verify goals stay separate
  - Delete board and verify cascade
  - Set default board

### Files to Create/Modify

**Create:**
- `src/app/api/boards/route.ts` - List and create boards
- `src/app/api/boards/[id]/route.ts` - Update and delete board
- `src/hooks/use-boards.ts` - Board list management
- `src/components/board-selector.tsx` - Board switcher dropdown
- `src/components/modals/create-board-modal.tsx` - New board modal

**Modify:**
- `prisma/schema.prisma` - Remove unique constraint, add isDefault
- `src/types/index.ts` - Update Board type
- `src/app/api/board/route.ts` - Accept boardId param
- `src/app/api/board/goals/route.ts` - Use boardId
- `src/app/api/board/goals/[position]/mini-goals/route.ts` - Use boardId
- `src/app/api/board/goals/complete/route.ts` - Use boardId
- `src/hooks/use-board.ts` - Accept boardId param
- `src/components/header.tsx` - Add board selector
- `src/components/dashboard.tsx` - Handle board switching

---

## Implementation Review - Multiple Boards (January 2026)

### Summary of Changes

Successfully implemented the ability to create and manage multiple boards per user.

### Key Changes

**1. Database Schema** (`prisma/schema.prisma`)
- Removed `@@unique([userId, year])` constraint
- Added `isDefault` boolean field to Board model
- Added `@@index([userId])` for performance

**2. New API Routes**
- `GET /api/boards` - List all user's boards with summary info
- `POST /api/boards` - Create a new board (first board is default)
- `PATCH /api/boards/[id]` - Update board (rename, set default)
- `DELETE /api/boards/[id]` - Delete board (prevents deleting last board)

**3. Updated API Routes**
- All existing routes now accept `boardId` parameter
- Routes fallback to default board if no boardId provided
- Removed dependency on `userId_year` unique constraint

**4. New Hooks**
- `useBoards` hook - Manages board list, active board selection, CRUD operations
- Updated `useBoard` to accept optional `boardId` parameter

**5. New Components**
- `BoardSelector` - Dropdown in header for switching boards
  - Shows all boards with completion stats
  - Star indicator for default board
  - Inline actions: rename, set default, delete
  - Create new board dialog

**6. Updated Components**
- `Header` - Integrated BoardSelector
- `Dashboard` - Wired up board management hooks

### Files Created
```
src/app/api/boards/route.ts           - List and create boards API
src/app/api/boards/[id]/route.ts      - Update and delete board API
src/hooks/use-boards.ts               - Board list management hook
src/components/board-selector.tsx     - Board switcher UI component
```

### Files Modified
```
prisma/schema.prisma                  - Schema changes
src/types/index.ts                    - Added isDefault, BoardSummary
src/app/api/board/route.ts            - Accept boardId param
src/app/api/board/goals/route.ts      - Use boardId
src/app/api/board/goals/[position]/route.ts - Use boardId
src/app/api/board/goals/[position]/mini-goals/route.ts - Use boardId
src/app/api/board/goals/complete/route.ts - Use boardId
src/hooks/use-board.ts                - Accept boardId, pass to API calls
src/components/header.tsx             - BoardSelector integration
src/components/dashboard.tsx          - Board management wiring
```

### How to Use

1. **Switch Boards**: Click the board dropdown in the header
2. **Create Board**: Click "Create new board" in dropdown
3. **Rename Board**: Click the 3-dot menu → Rename
4. **Delete Board**: Click the 3-dot menu → Delete (can't delete last board)
5. **Set Default**: Click the 3-dot menu → Set as default

### Technical Notes

- Active board ID stored in localStorage (`bingoals-active-board`)
- First created board is automatically set as default
- When deleting the default board, another board becomes default
- All goals, mini-goals, and reflections stay properly associated with their board

### UI Improvement: Board Actions Accessibility (January 2026)

**Problem:** Board management actions (rename, set default, delete) were hidden in a nested dropdown menu that was hard to discover and problematic with Radix UI's nested DropdownMenu components.

**Solution:** Replaced nested dropdown with visible action buttons that appear on hover:
- Pencil icon → Rename board
- Star icon → Set as default (only shown for non-default boards)
- Trash icon → Delete board (only shown when multiple boards exist)

**Files Modified:**
- `src/components/board-selector.tsx` - Replaced nested DropdownMenu with hover-visible action buttons

**Result:** Board actions are now more discoverable and reliable. Users can see the action buttons when hovering over any board in the dropdown list.

---

## Code Cleanup: Remove Unnecessary Comments (January 2026)

### Task
Remove unnecessary code comments from all staged files while preserving:
- JSX structure comments (useful for navigation)
- Function documentation comments
- Inline comments explaining non-obvious logic

### Files Cleaned

**API Routes:**
- `src/app/api/board/route.ts` - Removed route documentation comments
- `src/app/api/board/goals/route.ts` - Removed route documentation comments
- `src/app/api/board/goals/complete/route.ts` - Removed comments
- `src/app/api/board/goals/[position]/route.ts` - Removed inline comments
- `src/app/api/board/goals/[position]/mini-goals/route.ts` - Removed comments

**Hooks:**
- `src/hooks/use-board.ts` - Cleaned by linter (auto-formatted)

**Components:**
- `src/components/dashboard.tsx` - Removed inline code comments
- `src/components/modals/goal-modal.tsx` - Removed code comments, kept JSX structure comments
- `src/components/modals/journey-modal.tsx` - Removed code comments, kept JSX structure comments

### Files Preserved (comments are useful)
- `src/components/bingo/bingo-grid.tsx` - Milestone detection algorithm comments
- `src/components/bingo/bingo-cell.tsx` - 3D transform explanation comments
- `src/hooks/use-boards.ts` - Function documentation comments
- `src/components/year-review/year-review.tsx` - Slides structure explanation

### Summary
Removed unnecessary comments while preserving:
1. JSX comments like `{/* Header */}` that help navigate component structure
2. Algorithm explanation comments (milestone detection, 3D transforms)
3. Function documentation comments for public APIs

---

## Feature: UI Enhancement - Dashboard, Board List, and Better Backgrounds (January 2026)

### Overview
Improve the UI with:
1. A dedicated dashboard page with overview/stats
2. A board list page to manage all boards
3. Better, non-plain backgrounds using animated gradients or patterns

---

### Feature 1: Dashboard Page (Landing/Overview)

**Current State:** Homepage (`/`) directly renders the bingo grid dashboard.

**Options:**

**Option A: Welcome Dashboard with Quick Stats (Recommended)**
- New landing page at `/` with overview stats across ALL boards
- Shows: Total goals completed, Active boards count, Overall progress
- Quick access cards for each board with preview
- "Continue where you left off" - links to last active board
- Clean, minimal design with theme-aware styling

**Option B: Board Gallery Dashboard**
- Grid of board cards showing previews
- Each card shows board name, completion %, mini preview of grid
- More visual, like a portfolio
- Slower to navigate to actual goals

**Option C: Keep Current Structure, Add Stats Banner**
- Keep homepage as board view
- Add collapsible stats banner at top
- Minimal change, least disruption

**Recommended: Option A** - Gives users a clear overview before diving into a specific board

---

### Feature 2: Board List/Management Page

**Current State:** Board management is in a dropdown in the header.

**Options:**

**Option A: Dedicated `/boards` Page (Recommended)**
- Full page listing all boards
- Card layout with board name, progress, goal count
- Actions: Edit, Delete, Set Default, Open
- Create new board button prominent
- Better for users with many boards

**Option B: Sidebar Navigation**
- Collapsible sidebar with board list
- Always accessible while viewing a board
- More complex layout changes

**Option C: Enhanced Dropdown (Keep Current)**
- Improve existing dropdown with better visuals
- Add board previews in dropdown
- Least disruptive but limited space

**Recommended: Option A** - Cleaner separation of concerns, scalable

---

### Feature 3: Better Backgrounds (Non-Plain)

**Current State:** Simple gradient background via `.noise-bg` class.

**Options:**

**Option A: Animated Gradient Mesh (Recommended)**
- Soft, animated gradient blobs/mesh in background
- Uses CSS `@keyframes` for subtle movement
- Theme-aware colors (uses theme primary/accent)
- Modern, premium feel without being distracting
- Performance-friendly CSS-only animation

**Option B: Geometric Pattern Overlay**
- SVG pattern overlay (dots, lines, hexagons)
- Static but adds texture
- Very subtle, more corporate feel

**Option C: Glassmorphism with Blur**
- Frosted glass effect on cards
- Colorful blurred shapes in background
- Trendy but can be overwhelming
- May have performance impact

**Option D: Subtle Particle/Noise Texture**
- Add animated noise or particles
- Very subtle background movement
- Canvas-based or CSS animation

**Recommended: Option A** - Best balance of visual interest and performance

---

### Proposed Implementation Plan

#### Phase 1: Background Enhancement (Quick Win)
- [ ] **1.1** Create animated gradient mesh background CSS
- [ ] **1.2** Add theme-aware gradient colors
- [ ] **1.3** Apply to main layout, ensure performance

#### Phase 2: Dashboard Page
- [ ] **2.1** Create `/dashboard` route (or keep `/` as dashboard)
- [ ] **2.2** Build stats overview component (total goals, boards, progress)
- [ ] **2.3** Create board preview cards component
- [ ] **2.4** Add "Continue" quick action to last active board

#### Phase 3: Board List Page
- [ ] **3.1** Create `/boards` route
- [ ] **3.2** Build board cards with full details
- [ ] **3.3** Add create, edit, delete actions
- [ ] **3.4** Update navigation in header

#### Phase 4: Route Restructure
- [ ] **4.1** `/` - Dashboard overview
- [ ] **4.2** `/boards` - All boards list
- [ ] **4.3** `/board/[id]` - Individual board view (bingo grid)
- [ ] **4.4** Update all navigation links

---

### Files to Create
```
src/app/dashboard/page.tsx       - Dashboard overview page
src/app/boards/page.tsx          - Board list page
src/app/board/[id]/page.tsx      - Individual board view
src/components/dashboard-stats.tsx    - Stats overview component
src/components/board-card.tsx         - Board preview card
```

### Files to Modify
```
src/app/globals.css              - Add animated background styles
src/app/page.tsx                 - Redirect to dashboard or become dashboard
src/components/header.tsx        - Update navigation
src/app/layout.tsx               - Apply background globally
```

---

### User Decision

User chose all recommended options:
1. **Dashboard Page**: Option A - Welcome + Stats
2. **Board List**: Option A - Dedicated Page
3. **Background**: Option A - Animated Gradient Mesh

---

## Implementation Review - UI Enhancement (January 2026)

### Summary of Changes

Successfully implemented a complete UI overhaul with dashboard, board list pages, and animated gradient backgrounds.

### Key Features Implemented

**1. Animated Gradient Mesh Background**
- Soft, animated aurora-like gradient blobs using CSS keyframes
- Theme-aware colors (uses `--theme-primary` and `--theme-accent`)
- Two layers of gradients with opposite animation directions for depth
- Subtle 25-30 second animation cycle for non-distracting movement
- Applied via `.noise-bg` and `.gradient-mesh-bg` CSS classes

**2. Dashboard Page (`/`)**
- Welcome message with personalized greeting
- Stats overview cards showing: Goals Complete, Overall Progress, Gems Earned, Active Boards
- Board preview cards with circular progress and mini-grid preview
- Glass morphism card effect (`glass-card` class)
- "View All Boards" link for users with 6+ boards
- Landing page for non-authenticated users with feature highlights

**3. Board List Page (`/boards`)**
- Dedicated page for managing all boards
- Board cards with progress circles and mini-grid previews
- Inline rename, delete, and set-default actions
- Create new board dialog
- Back navigation to dashboard

**4. Individual Board Page (`/board/[id]`)**
- Moved bingo grid view to dedicated route
- BoardHeader component with back navigation
- All existing functionality preserved (grid, vision board, export, etc.)
- Theme selector and user menu in header

**5. Glass Card Effect**
- New `.glass-card` CSS class with:
  - Semi-transparent background with backdrop blur
  - Subtle border and shadow
  - Hover effect with lift animation
  - Theme-aware colors

**6. New Components**
- `DashboardStats` - Stats overview with animated entry
- `BoardCard` - Board preview card with progress and mini-grid
- `BoardHeader` - Simplified header for individual board view

### Files Created
```
src/app/boards/page.tsx              - Board list page
src/app/board/[id]/page.tsx          - Individual board view
src/components/dashboard/index.ts    - Dashboard components barrel
src/components/dashboard/dashboard-stats.tsx - Stats cards
src/components/dashboard/board-card.tsx      - Board preview card
src/components/board-header.tsx      - Header for board view
```

### Files Modified
```
src/app/globals.css    - Added animated gradient mesh, glass-card, stat-glow, header-glass
src/app/page.tsx       - Complete rewrite as dashboard overview
```

### Route Structure
- `/` - Dashboard with stats and board list
- `/boards` - Full board management page
- `/board/[id]` - Individual bingo grid view
- `/login` - Authentication page

### CSS Classes Added
- `.gradient-mesh-bg` / `.noise-bg` - Animated gradient background
- `.glass-card` - Glassmorphism card effect
- `.header-glass` - Header with backdrop blur
- `.stat-glow` - Subtle glow behind stat cards
- `.mini-grid-preview` - 5x5 mini grid preview
- `.dashboard-progress-ring` - Circular progress for cards
- `.fab` - Floating action button (for future use)

### How to Test
1. Start the app with `pnpm dev`
2. Visit `/` - see dashboard with stats and board cards
3. Click "All Boards" or visit `/boards` - see full board list
4. Click "Open Board" on any card - go to `/board/[id]`
5. Change themes - see gradient colors update
6. Resize window - verify responsive design