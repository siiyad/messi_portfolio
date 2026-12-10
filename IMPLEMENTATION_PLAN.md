# Messi Legacy - Implementation Plan

## Phase 1: Foundation & Metadata Fix
- [ ] Fix index.html metadata (title, description, OG tags)
- [ ] Install React Router for multi-page routing
- [ ] Create routing structure in App.tsx
- [ ] Add SEO metadata per route

## Phase 2: Data Layer - Comprehensive Messi Database
- [ ] Create `src/data/messi.ts` with complete career data
- [ ] Argentina achievements (World Cup, Copa America, etc.)
- [ ] Barcelona achievements (La Liga, UCL, etc.)
- [ ] PSG achievements
- [ ] Inter Miami achievements
- [ ] Individual awards (Ballon d'Or, Golden Shoe, etc.)
- [ ] Career statistics by club/season
- [ ] Career timeline events
- [ ] Authentic social media links

## Phase 3: Club-Specific Pages
- [ ] Create `src/pages/ArgentinaPage.tsx` (landing)
- [ ] Create `src/pages/BarcelonaPage.tsx`
- [ ] Create `src/pages/PSGPage.tsx`
- [ ] Create `src/pages/InterMiamiPage.tsx`
- [ ] Each page: Hero with club jersey, achievements, stats, timeline, gallery

## Phase 4: Navigation & Transitions
- [ ] Update Navbar with club navigation
- [ ] Smooth page transitions (GSAP + React Router)
- [ ] Active state indicators
- [ ] Mobile-responsive navigation

## Phase 5: Component Enhancements
- [ ] Make RopeCarousel club-specific (filter items by club)
- [ ] Enhance MessiCarousel with more comprehensive gallery
- [ ] Expand MessiStats with club-filterable statistics
- [ ] Reorganize FallingImages by era/club
- [ ] Curate VideoSection with club-specific videos
- [ ] Add Siyad watermark to Footer

## Phase 6: Gemini Integration (Safe)
- [ ] Create Gemini service with client-side restrictions
- [ ] Add interactive career assistant component
- [ ] Ensure API key not exposed in bundle

## Phase 7: Polish & QA
- [ ] Test all routes directly accessible
- [ ] Verify mobile responsiveness
- [ ] Check performance
- [ ] Run lint, build, preview
- [ ] Deploy to Vercel