# Implementation Checklist

## ✅ Phase 1: Core Setup (Completed)
- [x] Integrate Edunexus `User` model (updated roles to lowercase for frontend compatibility)
- [x] Integrate Edunexus `Class` model (added `capacity`, unique index)
- [x] Integrate Edunexus `Subject` model (added `teachers`, `isActive`)
- [x] Integrate Edunexus `AcademicYear` model (verified)
- [x] Integrate Edunexus `Exam` model (added `questions` schema, `dueDate`, `isActive`)
- [x] Create Edunexus `Submission` model (new)
- [x] Update `Timetable` model to match Edunexus AI logic (structure change)

## ✅ Phase 2: Logic & AI (Completed)
- [x] Install `@ai-sdk/google` and `ai` dependencies
- [x] Port `generateTimeTable` Inngest function (Edunexus logic)
- [x] Port `generateExam` Inngest function (Edunexus logic)
- [x] Port `handleExamSubmission` Inngest function (Edunexus logic)
- [x] Update `aiController` to trigger Inngest events
- [x] Register new Inngest functions
- [x] Update `app.ts` to mount API at `/api` and use new Inngest handler

## ✅ Phase 3: Features & Backend (Completed)
- [x] Implement Dashboard Statistics (`/api/dashboard/stats`)
- [x] Create `dashboardController` with role-based logic
- [x] Create `dashboardRoutes`
- [x] Mount `dashboardRoutes` in main router

## ✅ Phase 4: Frontend Integration (Completed)
- [x] Copy all Edunexus Frontend Components, Pages, Hooks, Lib
- [x] Update `vite.config.ts` for Tailwind 4 (`@tailwindcss/vite`)
- [x] Update `main.tsx` to use Edunexus Router and Providers
- [x] Install all missing dependencies (React Router v7, Radix UI, Recharts, Zod, etc.)
- [x] Add `Outfit` font to `index.html`
- [x] Update Backend `User` model roles to match frontend expectations (lowercase)
- [x] Update `inngest/functions.ts` to use new correct `UserRole`

## 🚧 Pending / Future Enhancements
- [ ] Manual verification of UI flows
- [ ] Add CRUD API routes for metadata if needed
