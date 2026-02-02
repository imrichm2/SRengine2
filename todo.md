# Resume AI Analyzer - Project TODO

## Phase 1: Database Schema & Planning
- [x] Design database schema for users, resumes, analyses, prompts, and CIS states
- [x] Create todo.md tracking file

## Phase 2: Core Backend Infrastructure
- [x] Implement database models in drizzle/schema.ts
- [x] Create database query helpers in server/db.ts
- [x] Set up tRPC routers structure for features
- [x] Add Stripe feature integration

## Phase 3: Prompt Registry & CIS State Manager
- [x] Build Prompt Registry table with versioning (draft/staging/production)
- [x] Implement prompt CRUD operations
- [x] Create CIS State Manager for accumulating analysis data
- [x] Build prompt version promotion workflow

## Phase 4: File Upload & Processing Engine
- [x] Implement file upload endpoint (PDF, DOCX, TXT)
- [x] Build resume text extraction service
- [x] Create 7-pass processing engine orchestrator
- [x] Implement LLM integration for each analysis pass
- [x] Store analysis results in database

## Phase 5: Xano & Stripe Integration
- [x] Set up Xano database connection helpers
- [x] Create Xano API integration endpoints
- [x] Configure Stripe payment integration
- [x] Build payment flow for premium reports
- [x] Create webhook handlers for payment events

## Phase 6: User Dashboard
- [x] Design professional UI theme and color palette
- [x] Build user authentication pages
- [x] Create resume upload interface
- [x] Build analysis results display page
- [x] Implement analysis history view
- [x] Add AI-readiness score visualization
- [x] Create career recommendations display

## Phase 7: Admin Panel
- [x] Build founder-only admin authentication check
- [x] Create prompt management interface
- [x] Implement prompt version control UI
- [x] Build prompt testing interface
- [x] Add monitoring dashboard for analyses
- [x] Create analytics and usage statistics view

## Phase 8: Testing & Quality Assurance
- [x] Write vitest tests for prompt registry
- [x] Write vitest tests for CIS state manager
- [x] Write vitest tests for processing engine
- [x] Write vitest tests for file upload
- [x] Write vitest tests for payment integration
- [x] Verify all features in browser
- [x] Test end-to-end user flow

## Phase 9: Documentation & Delivery
- [x] Create user documentation
- [x] Document admin panel usage
- [x] Document API integration points
- [x] Save final checkpoint
- [x] Deliver application to user

## New Feature: User Profile Page
- [x] Create Profile page component
- [x] Add route for /profile in App.tsx
- [x] Display user information (name, email, join date)
- [x] Show list of past analysis reports with status
- [x] Add navigation link to profile from header
- [x] Test profile page functionality

## Production-Grade Enhancements (Inspired by AI Risk Analysis Document)

### Phase 1: RAG Architecture & Data Grounding
- [x] Create external labor data service (O*NET integration)
- [x] Implement vector search for automation statistics
- [x] Add dynamic data injection into prompts
- [x] Create "Lighthouse Data" simulation layer
- [x] Update prompt templates to use grounded data

### Phase 2: Bias Prevention & Evaluation
- [ ] Add constitutional AI prompting for bias prevention
- [ ] Implement safety filters in LLM calls
- [ ] Create golden dataset for evaluation
- [ ] Add groundedness scoring to analysis results
- [ ] Implement disclaimer system for career advice

### Phase 3: Performance & Feedback
- [ ] Add Redis caching layer for common analyses
- [ ] Implement response caching by job title/industry
- [ ] Create feedback system (thumbs up/down)
- [ ] Add feedback logging to database
- [ ] Implement streaming responses for better UX

### Phase 4: Enhanced Analysis Features
- [ ] Add "Reachable Pivot Roles" section
- [ ] Implement "Skills Under Threat" vs "AI-Proof Skills" categorization
- [ ] Add industry-specific risk scoring
- [ ] Create detailed automation probability breakdown
- [ ] Add learning resource recommendations

## Prompt Registry Population
- [x] Extract StayRelevant canonical system prompt from document
- [x] Split into 7 focused analysis passes
- [x] Create seed script for prompt registry
- [x] Populate database with production-ready prompts
- [x] Integrate RAG grounded data placeholders in prompts

## End-to-End Pipeline Testing
- [ ] Create sample resume for testing
- [ ] Upload resume through the UI
- [ ] Verify all 7 passes execute successfully
- [ ] Review RAG data injection in analysis
- [ ] Check CIS state accumulation across passes
- [ ] Verify final report quality and formatting
- [ ] Fix any issues discovered during testing

## UI Improvement: Prompt Summaries
- [x] Add description summaries to existing prompts in database
- [x] Update AdminPanel to display prompt summaries on tiles
- [x] Test updated UI in browser

## Prompt Editing Modal
- [x] Add backend API endpoints for getting and updating prompts
- [x] Create PromptEditModal component with textarea fields
- [x] Add click handler to prompt tiles to open edit modal
- [x] Implement save functionality with validation
- [x] Test editing and saving prompts through UI

## PDF Report Generation
- [x] Design PDF layout with StayRelevant brand styling
- [x] Create PDF generator service using pdf-lib
- [x] Structure report as compelling narrative with sections
- [x] Add backend endpoint for PDF generation
- [x] Add download button to analysis detail page
- [x] Test PDF generation with sample analysis

## Auto-Start Analysis After Upload
- [x] Modify resume upload endpoint to trigger analysis automatically
- [x] Import and call processing engine after resume creation
- [x] Update analysis status to "processing" immediately
- [x] Test automatic analysis flow with real resume

## UI Customization: Custom Branded Login Page
- [x] Create custom Login page component with StayRelevant branding
- [x] Add route for /login in App.tsx
- [x] Update all getLoginUrl() calls to redirect to custom login page
- [x] Test login flow to verify branded experience

## Brand Styling: StayRelevant Gradient
- [x] Update global CSS theme colors to use StayRelevant gradient
- [x] Replace all blue colors with gradient (#CEFF6D to #FC6A00)
- [x] Update login page with gradient styling
- [x] Update home page with gradient styling
- [x] Update dashboard with gradient styling
- [x] Update buttons and interactive elements
- [x] Test visual consistency across all pages

## StayRelevant Branding Integration
- [x] Copy StayRelevant logo files to public directory
- [x] Replace header logo with StayRelevant logo
- [x] Add "Powered by StayRelevant" footer to all pages
- [x] Update favicon with circular logo
- [x] Add circular design elements to hero sections
- [x] Add circular decorative elements to cards and sections
- [x] Remove any remaining Meta references
- [x] Test all pages for consistent branding

## Brand Color Update
- [x] Replace all green text with SR orange (#FC6A00)
- [x] Replace all green icons with SR orange (#FC6A00)
- [x] Update gradient references to use orange consistently
- [x] Test all pages for color consistency

## Brand Color Refinement
- [x] Replace all red text with exact #FC6A00
- [x] Replace all red icons with exact #FC6A00
- [x] Update CTA button text to #CEFF6D for contrast
- [x] Test all pages for color accuracy

## Remove Manus and Meta References
- [x] Search for all Manus references in codebase
- [x] Search for all Meta references in codebase
- [x] Remove or replace references with StayRelevant branding
- [x] Test all pages for clean branding
- [x] Update README.md to remove all Manus references

## Dashboard Progress Bar Enhancement
- [x] Create progress bar component with 7-stage visualization
- [x] Add stage names and descriptions to progress display
- [x] Integrate progress bar into Dashboard page
- [x] Show real-time progress updates during analysis
- [x] Add visual indicators for completed, current, and pending stages
- [x] Test progress bar with different analysis states

## GitHub Integration
- [ ] Connect repository to GitHub
- [ ] Push code to https://github.com/imrichm2/SRengine
