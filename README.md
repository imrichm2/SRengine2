# Resume AI Analyzer

A comprehensive resume analysis platform powered by AI that helps professionals stay relevant in the age of AI through 7-pass Career Intelligence State (CIS) analysis.

## Features

### 🎯 Core Capabilities

- **Multi-User Authentication**: Secure user accounts with role-based access control (user/admin)
- **Resume Upload**: Support for PDF, DOCX, and TXT file formats (up to 10MB)
- **7-Pass Analysis Pipeline**: Comprehensive career intelligence through sequential AI analysis
- **Versioned Prompt Registry**: Draft → Staging → Production workflow for prompt management
- **CIS State Manager**: Accumulates insights across all 7 analysis passes
- **Admin Panel**: Founder-only interface for prompt management and monitoring
- **Stripe Integration**: Payment processing for premium analysis reports
- **Xano Integration**: External database connectivity for advanced data operations

### 📊 7-Pass Analysis System

1. **Skills Extraction**: Comprehensive analysis of technical and soft skills
2. **Experience Analysis**: Deep dive into career trajectory, roles, and industries
3. **AI-Readiness Assessment**: Evaluation of preparedness for AI-driven industries (0-100 score)
4. **Gap Analysis**: Identification of missing skills, experience, and certifications
5. **Industry Trends Alignment**: Analysis of alignment with emerging opportunities and risks
6. **Career Recommendations**: Personalized short-term and long-term action plans
7. **Final Synthesis**: Executive summary with prioritized next steps and confidence level

## Architecture

### Backend Stack

- **Framework**: Express.js with tRPC for type-safe API
- **Database**: MySQL/TiDB with Drizzle ORM
- **Authentication**: Manus OAuth with session management
- **File Storage**: AWS S3 for resume storage
- **AI Integration**: Built-in LLM service with structured output support
- **Payment**: Stripe for premium features

### Frontend Stack

- **Framework**: React 19 with TypeScript
- **Routing**: Wouter for client-side navigation
- **UI Components**: shadcn/ui with Tailwind CSS 4
- **State Management**: TanStack Query (via tRPC)
- **Theme**: Professional blue with warm accents (light/dark mode support)

### Database Schema

- **users**: User accounts with role-based access
- **prompts**: Versioned analysis prompts with status workflow
- **resumes**: Uploaded resume files with extracted text
- **analyses**: Analysis sessions with status tracking
- **cisStates**: Career Intelligence State data for all 7 passes
- **xanoConfigs**: External database configuration

## Getting Started

### Prerequisites

- Node.js 22+
- pnpm package manager
- MySQL/TiDB database

### Installation

```bash
# Install dependencies
pnpm install

# Push database schema
pnpm db:push

# Start development server
pnpm dev
```

### Environment Variables

The following environment variables are automatically configured:

- `DATABASE_URL`: MySQL/TiDB connection string
- `JWT_SECRET`: Session cookie signing secret
- `STRIPE_SECRET_KEY`: Stripe API secret key
- `STRIPE_WEBHOOK_SECRET`: Stripe webhook signing secret
- `BUILT_IN_FORGE_API_KEY`: Manus LLM API key
- `OWNER_OPEN_ID`: Admin user identifier

## Usage Guide

### For Users

1. **Sign In**: Click "Sign In" to authenticate with Manus OAuth
2. **Upload Resume**: Go to Dashboard and upload your resume (PDF, DOCX, or TXT)
3. **Start Analysis**: Analysis begins automatically after upload
4. **View Results**: Monitor progress and view detailed results when complete
5. **Review Insights**: Explore skills, gaps, recommendations, and action plans

### For Administrators

1. **Access Admin Panel**: Navigate to `/admin` (admin role required)
2. **Create Prompts**: Define new prompts for each of the 7 analysis passes
3. **Version Control**: Promote prompts from draft → staging → production
4. **Monitor Analyses**: View analysis statistics and system health

## API Endpoints

### tRPC Routers

- `auth.*`: Authentication and user management
- `prompts.*`: Prompt registry operations (admin only)
- `resumes.*`: Resume upload and management
- `analyses.*`: Analysis creation and retrieval
- `xano.*`: External database integration (admin only)
- `payment.*`: Stripe checkout session creation

### Webhook Endpoints

- `POST /api/stripe/webhook`: Stripe payment event handler
- `POST /api/oauth/callback`: Manus OAuth callback

## Development

### Running Tests

```bash
# Run all tests
pnpm test

# Type checking
pnpm check

# Format code
pnpm format
```

### Project Structure

```
server/
  routers.ts          ← tRPC API definitions
  db.ts               ← Database query helpers
  cisStateManager.ts  ← CIS state management
  processingEngine.ts ← 7-pass analysis orchestrator
  resumeParser.ts     ← File parsing service
  stripeWebhook.ts    ← Payment webhook handler
  xanoClient.ts       ← External database client

client/src/
  pages/              ← Page components
    Home.tsx          ← Landing page
    Dashboard.tsx     ← User dashboard
    AnalysisDetail.tsx ← Analysis results
    AdminPanel.tsx    ← Admin interface
  components/         ← Reusable UI components
  lib/trpc.ts         ← tRPC client setup

drizzle/
  schema.ts           ← Database schema definitions
```

## Deployment

### Manus Hosting (Recommended)

1. Create a checkpoint: The application automatically saves checkpoints
2. Click "Publish" in the Management UI
3. Configure custom domain in Settings → Domains
4. Set up Stripe live keys in Settings → Payment

### External Hosting

If deploying to external platforms (Railway, Render, etc.), note that compatibility issues may arise. Manus provides built-in hosting with custom domain support.

## Stripe Integration

### Test Mode

- Use card number: `4242 4242 4242 4242`
- Any future expiry date and CVC
- Claim your Stripe sandbox at the provided URL

### Production Mode

1. Complete Stripe KYC verification
2. Enter live keys in Settings → Payment
3. Use 99% discount promo code for testing (minimum $0.50 USD)

## Xano Integration

### Setup

1. Navigate to Admin Panel
2. Go to Xano Integration section
3. Add Xano API base URL and API key
4. Mark configuration as active

### Usage

The Xano client automatically stores analysis results to the configured external database for backup and advanced querying.

## Security Considerations

- All user authentication is handled by Manus OAuth
- Session cookies are HTTP-only and secure
- Admin access is restricted by role-based checks
- File uploads are validated for type and size
- Stripe webhooks use signature verification
- Database credentials are never exposed to frontend

## Troubleshooting

### Common Issues

**Analysis stuck in "processing" state**
- Check that all 7 production prompts are configured in Admin Panel
- Verify LLM API credentials are valid
- Check server logs for error messages

**File upload fails**
- Ensure file is under 10MB
- Verify file format is PDF, DOCX, or TXT
- Check S3 storage configuration

**Stripe webhook not receiving events**
- Verify webhook endpoint is registered in Stripe Dashboard
- Check webhook secret matches environment variable
- Review Stripe Dashboard → Developers → Webhooks for delivery logs

## Contributing

This is a production application. For feature requests or bug reports, please contact the development team.

## License

Proprietary - All rights reserved

## Support

For technical support or questions, visit https://help.manus.im
