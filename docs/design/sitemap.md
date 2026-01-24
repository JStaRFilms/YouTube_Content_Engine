# Visual Sitemap - YouTube Content Engine

| Page | Purpose | Key Components | User Flow |
|:---|:---|:---|:---|
| **Home/Landing** | Product introduction & sign-up | Hero, Features, Pricing, Testimonials, CTA | Visitor → Sign Up |
| **Dashboard** | Project hub & overview | Project list, Stats, Quick actions, Navigation | User → Manage Projects |
| **New Project Wizard** | Guided project creation | Step indicators, Forms, Progress, Preview | User → Create Project |
| **Strategy Phase** | Topic research & validation | Research inputs, Validation results, Topic selection | User → Validate Topics |
| **Packaging Phase** | Title & thumbnail generation | Title options, Thumbnail concepts, Synergy check | User → Select Packaging |
| **Scripting Phase** | Script writing & structure | Avatar builder, Hook generator, Script editor, Visual cues | User → Write Script |
| **Shorts Phase** | Shorts content planning | Topic shorts, Extract shorts, Schedule calendar | User → Plan Shorts |
| **Production Phase** | Pre-filming preparation | Checklist, Edit plan, Sound design, QC tools | User → Prepare Production |
| **Distribution Phase** | Cross-platform posting | SEO metadata, Calendar, LinkedIn posts, Export | User → Distribute |
| **Project Detail** | Single project view | Phase navigation, Content display, Export options | User → Review/Edit |
| **Settings** | Account & preferences | Profile, Subscription, Templates, AI voice | User → Configure |
| **Billing** | Subscription management | Plans, Payment method, Usage, Invoices | User → Manage Billing |
| **Help/Docs** | Support & documentation | FAQ, Guides, Contact, Tutorials | User → Get Help |

## Page Hierarchy

```
├── Public Pages
│   ├── Home/Landing
│   ├── Pricing
│   ├── Help/Docs
│   └── Login/Signup
├── Authenticated App
│   ├── Dashboard (Home)
│   ├── Projects
│   │   ├── New Project Wizard
│   │   ├── Project Detail
│   │   │   ├── Strategy Phase
│   │   │   ├── Packaging Phase
│   │   │   ├── Scripting Phase
│   │   │   ├── Shorts Phase
│   │   │   ├── Production Phase
│   │   │   └── Distribution Phase
│   │   └── Project List
│   ├── Settings
│   │   ├── Profile
│   │   ├── Subscription
│   │   ├── Templates
│   │   └── AI Preferences
│   └── Billing
└── Modals/Overlays
    ├── AI Generation Loading
    ├── Option Selection
    ├── Export Dialog
    └── Confirmation Modals
```

## Key User Journeys

### 1. New User Onboarding
Home → Sign Up → Dashboard → New Project Wizard → Strategy Phase

### 2. Project Creation Flow
Dashboard → New Project → Wizard → Strategy → Packaging → Scripting → Shorts → Production → Distribution

### 3. Project Management
Dashboard → Project List → Project Detail → Edit Phase → Export

### 4. Subscription Management
Settings → Billing → Plan Selection → Payment

## Responsive Considerations

- **Desktop**: Full dashboard with sidebar navigation
- **Tablet**: Collapsible sidebar, vertical phase navigation
- **Mobile**: Bottom navigation, full-screen phase views
- **Modals**: Centered on desktop, bottom sheet on mobile