# Payload CMS Jobs Queue Demo - Cryptocurrency Price Tracker

A comprehensive demonstration application showcasing Payload CMS 3.x's advanced features, particularly the **Jobs Queue system** for scheduled background processing. This project serves as a practical example of building real-world applications with Payload's powerful scheduling and task management capabilities.

[See YouTube Video](https://youtu.be/obCRDtkiaGo)

## 🎯 Why This Project?

This cryptocurrency price tracker was specifically designed to demonstrate Payload CMS's most powerful and often underutilized features. While the use case is practical, the primary goal is educational:

- **Jobs Queue System**: Shows how to build reliable, scheduled background processing
- **Complex Collections**: Demonstrates advanced field configurations and validation
- **Real-World Patterns**: Provides production-ready code examples
- **Best Practices**: Implements proper error handling, logging, and documentation

## 🎯 Educational Purpose

This application demonstrates key Payload CMS functionality including:

- **[Jobs Queue System](https://payloadcms.com/docs/jobs-queue/overview)** - Scheduled background tasks and automated processing
- **Collection Configuration** - Complex field types, validation, and access control
- **Hooks & Lifecycle Events** - Data transformation and business logic integration
- **User Authentication** - Role-based access control and user management
- **Admin Interface** - Custom field configurations and UI enhancements
- **API Integration** - External service integration within Payload workflows

## 🚀 Features Demonstrated

- **Scheduled Job Processing**: Automated price monitoring every minute using Payload's job queue
- **Complex Field Types**: Radio buttons, conditional fields, and custom validation
- **Data Hooks**: Automatic base price fetching and user assignment
- **Access Control**: User-specific data isolation and security
- **Custom Admin UI**: Enhanced field styling and user experience
- **External API Integration**: CoinGecko API integration within scheduled tasks

## 🏗️ Architecture

### Tech Stack

- **Backend**: Payload CMS 3.x with PostgreSQL
- **Frontend**: Next.js 15 with React 19
- **Database**: PostgreSQL with Neon
- **API**: CoinGecko API for price data
- **Job Queue**: Payload's built-in job scheduling system

### Collections

- **Users**: Authentication and user management
- **Trackers**: Price tracking configurations and trigger settings
- **Media**: File uploads and asset management

## 📚 Payload CMS Features Demonstrated

### 1. Jobs Queue System

This application showcases Payload's powerful job queue capabilities:

- **Scheduled Tasks**: Automated price monitoring every minute using cron expressions
- **Task Configuration**: Custom task handlers with error handling and logging
- **Queue Management**: Background job processing with retry mechanisms
- **Auto-run Jobs**: Automatic job execution based on schedule configuration

**Key Documentation**: [Jobs Queue Overview](https://payloadcms.com/docs/jobs-queue/overview)

### 2. Collection Configuration

Demonstrates advanced collection setup:

- **Complex Field Types**: Radio buttons, conditional fields, and textarea with custom styling
- **Field Validation**: Custom validation functions and required field logic
- **Access Control**: User-specific data isolation and security permissions
- **Admin UI Customization**: Custom field styling and user experience enhancements

**Key Documentation**: [Collections](https://payloadcms.com/docs/configuration/collections)

### 3. Hooks & Lifecycle Events

Shows data transformation and business logic integration:

- **beforeChange Hooks**: Automatic user assignment and base price fetching
- **Data Transformation**: Dynamic field population based on external API calls
- **Business Logic**: Complex trigger condition handling and email notifications

**Key Documentation**: [Hooks](https://payloadcms.com/docs/hooks/overview)

### 4. Authentication & Access Control

Demonstrates user management and security:

- **User Authentication**: Email-based login system
- **Access Control**: Row-level security for user-specific data
- **Permission Management**: Create, read, update, delete permissions

**Key Documentation**: [Authentication](https://payloadcms.com/docs/authentication/overview)

## 🔄 Jobs Queue Architecture

The following diagram illustrates how Payload's Jobs Queue system components work together:

```mermaid
graph TB
    subgraph "Payload CMS Jobs Queue System"
        A[Task Definition] --> B[Schedule Configuration]
        B --> C[Auto-run Jobs]
        C --> D[Queue Manager]
        D --> E[Job Execution]
        E --> F[Task Handler]
        F --> G[External API Calls]
        F --> H[Database Operations]
        F --> I[Email Notifications]
    end

    subgraph "Task Definition"
        A1[processTrackersTask]
        A2[TaskConfig with Handler]
        A3[Cron Schedule: * * * * *]
    end

    subgraph "Queue Processing"
        D1[tracker-queue]
        D2[Job Status Tracking]
        D3[Retry Logic]
    end

    subgraph "Task Execution"
        F1[Fetch Active Trackers]
        F2[Get CoinGecko Prices]
        F3[Process Trigger Logic]
        F4[Send Alerts & Update Status]
    end

    A1 --> A2
    A2 --> A3
    A3 --> B
    B --> C
    C --> D1
    D1 --> D2
    D2 --> D3
    D3 --> E
    E --> F1
    F1 --> F2
    F2 --> F3
    F3 --> F4
    F4 --> G
    F4 --> H
    F4 --> I
```

### Component Breakdown

- **Task Definition**: Defines what work needs to be done (`processTrackersTask`)
- **Schedule Configuration**: When the task should run (`cron: '* * * * *'`)
- **Auto-run Jobs**: Automatically queues jobs based on schedule
- **Queue Manager**: Manages job execution and status tracking
- **Task Handler**: Executes the actual business logic
- **External Integration**: Calls CoinGecko API and sends emails

## 📊 Process Flow

```mermaid
graph TD
    A[User Creates Tracker] --> B[Tracker Configuration]
    B --> C{Trigger Type?}
    C -->|Price| D[Set Upper/Lower Bounds]
    C -->|Percentage| E[Set Percentage Targets & Base Price]
    D --> F[Save Tracker]
    E --> F
    F --> G[Tracker Status: Active]

    G --> H[Scheduled Task Every Minute]
    H --> I[Fetch Current Prices from CoinGecko]
    I --> J[Process Each Active Tracker]
    J --> K{Check Trigger Conditions}
    K -->|Triggered| L[Send Email Alert]
    K -->|Not Triggered| M[Continue Monitoring]
    L --> N[Update Tracker Status: Triggered]
    M --> O[Wait for Next Minute]
    O --> H
    N --> P[End]
```

## 🏊‍♂️ System Swimlane Diagram

```mermaid
sequenceDiagram
    participant U as User
    participant A as Admin Panel
    participant P as Payload CMS
    participant J as Job Queue
    participant T as Task Handler
    participant C as CoinGecko API
    participant E as Email Service

    Note over U,E: Tracker Creation Flow
    U->>A: Create New Tracker
    A->>P: Save Tracker Data
    P->>P: Set Base Price (if percentage)
    P-->>A: Tracker Created
    A-->>U: Success Confirmation

    Note over U,E: Price Monitoring Flow
    loop Every Minute
        J->>T: Queue Price Check Job
        T->>P: Fetch Active Trackers
        P-->>T: Return Trackers List
        T->>C: Request Current Prices
        C-->>T: Return Price Data

        loop For Each Tracker
            T->>T: Calculate Price Change
            alt Trigger Condition Met
                T->>E: Send Alert Email
                T->>P: Update Tracker Status
                P-->>T: Status Updated
            else No Trigger
                T->>T: Continue Monitoring
            end
        end
    end
```

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- PostgreSQL database
- pnpm package manager

### Installation

1. **Clone the repository**

   ```bash
   git clone <repository-url>
   cd price-checker-queue-demo
   ```

2. **Install dependencies**

   ```bash
   pnpm install
   ```

3. **Environment Setup**

   ```bash
   cp .env.example .env
   ```

   Configure your `.env` file:

   ```env
   DATABASE_URI=postgresql://username:password@host:port/database
   PAYLOAD_SECRET=your-secret-key
   ```

4. **Database Setup**

   ```bash
   pnpm run migrate:up
   ```

5. **Start Development Server**

   ```bash
   pnpm run dev
   ```

6. **Access Admin Panel**
   - Open `http://localhost:3000/admin`
   - Create your first admin user
   - Start creating price trackers!

## 📋 Usage

### Creating a Price Tracker

1. **Login to Admin Panel**
   - Navigate to `http://localhost:3000/admin`
   - Use your admin credentials

2. **Create New Tracker**
   - Go to "Trackers" collection
   - Click "Create New"
   - Fill in the required fields:

#### Price-Based Triggers

- **CoinGecko Coin ID**: e.g., `bitcoin`, `ethereum`, `solana`
- **Trigger Type**: Select "Price"
- **Upper Bound**: Price threshold for upward movement
- **Lower Bound**: Price threshold for downward movement

#### Percentage-Based Triggers

- **CoinGecko Coin ID**: e.g., `bitcoin`, `ethereum`, `solana`
- **Trigger Type**: Select "Percentage Change (%)"
- **Upper Percentage**: % increase to trigger alert
- **Lower Percentage**: % decrease to trigger alert
- **Base Price**: Starting price (auto-set if not provided)

3. **Save Tracker**
   - Click "Save" to activate the tracker
   - The system will automatically start monitoring

### Monitoring Trackers

- **Active Trackers**: View all active price monitors
- **Triggered Trackers**: See completed alerts
- **Real-time Updates**: Trackers update every minute
- **Email Alerts**: Receive notifications when triggers activate

## 🔧 Configuration

### Job Queue Settings

The system demonstrates Payload's [Jobs Queue system](https://payloadcms.com/docs/jobs-queue/overview) with the following configuration:

```typescript
// src/payload.config.ts
jobs: {
  tasks: [processTrackersTask],
  autoRun: [
    {
      cron: '* * * * *', // Every minute
      queue: 'tracker-queue',
    },
  ],
}
```

**Key Features Demonstrated:**

- [Task Configuration](https://payloadcms.com/docs/jobs-queue/tasks) - Custom task handlers
- [Scheduling](https://payloadcms.com/docs/jobs-queue/schedules) - Cron-based job scheduling
- [Auto-run Jobs](https://payloadcms.com/docs/jobs-queue/auto-run) - Automatic job execution

### Task Configuration

```typescript
// src/tasks/process-trackers.ts
export const processTrackersTask: TaskConfig<'process-trackers'> = {
  slug: 'process-trackers',
  schedule: [
    {
      cron: '* * * * *', // Run every minute
      queue: 'tracker-queue',
    },
  ],
  handler: async (): Promise<TaskHandlerResult<'process-trackers'>> => {
    // Price monitoring logic
  },
}
```

**Implementation Highlights:**

- **Error Handling**: Comprehensive error handling with individual tracker isolation
- **External API Integration**: CoinGecko API integration within scheduled tasks
- **Data Processing**: Complex business logic for price trigger calculations
- **Logging**: Detailed logging for monitoring and debugging

## 📊 API Endpoints

### Public Endpoints

- `GET /api/trackers` - List trackers (with authentication)
- `POST /api/trackers` - Create tracker (with authentication)

### Admin Endpoints

- `GET /admin` - Admin panel interface
- `GET /api/users/me` - Current user info

### Job Queue Endpoints

- `GET /api/payload-jobs/run` - Manual job execution
- `POST /api/payload-jobs/queue` - Queue new jobs

## 🛠️ Development

### Available Scripts

```bash
# Development
pnpm run dev              # Start development server
pnpm run build           # Build for production
pnpm run start           # Start production server

# Database
pnpm run migrate:create  # Create new migration
pnpm run migrate:up      # Run pending migrations
pnpm run migrate:down    # Rollback last migration
pnpm run migrate:status  # Check migration status

# Code Quality
pnpm run lint            # Run ESLint
pnpm run generate:types  # Generate TypeScript types
```

### Project Structure

```
src/
├── app/                 # Next.js app directory
│   ├── (frontend)/     # Public frontend pages
│   └── (payload)/      # Payload admin interface
├── collections/         # Payload collections
│   ├── Users.ts        # User management
│   └── Trackers.ts     # Price tracker configuration
├── tasks/              # Background job handlers
│   └── process-trackers.ts
├── payload.config.ts   # Main Payload configuration
└── payload-types.ts    # Generated TypeScript types
```

## 🔒 Security

- **Authentication**: Secure user authentication via Payload
- **Access Control**: User-specific tracker access
- **API Rate Limiting**: CoinGecko API rate limit compliance
- **Data Validation**: Input validation and sanitization

## 📈 Monitoring

### Logs

The system provides detailed logging for monitoring:

```
[TASK] Processing all active price trackers...
[TASK] Found 2 active trackers to process.
[TASK] Fetching prices for coins: bitcoin,solana
[TASK] Received price data: { bitcoin: { usd: 50000 }, solana: { usd: 100 } }
[TASK] Processing tracker 1 for bitcoin: $50000
[TASK] 🚨 TRIGGER: Tracker for user@example.com on BITCOIN
```

### Health Checks

- Job queue status monitoring
- Database connection health
- API endpoint availability

## 🚀 Deployment

### Production Build

```bash
pnpm run build
pnpm run start
```

### Environment Variables

```env
# Required
DATABASE_URI=postgresql://...
PAYLOAD_SECRET=your-secret-key

# Optional
NODE_ENV=production
PORT=3000
```

### Database Migration

```bash
pnpm run migrate:up
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## Author

Created by Aaron K. Saunders

- 🎥 [YouTube Channel](https://www.youtube.com/channel/UCMCcqbJpyL3LAv3PJeYz2bg/)
- 🐦 [Twitter](https://x.com/aaronksaunders)
- 💼 [LinkedIn](https://www.linkedin.com/in/aaronksaunders/)
- 🌐 [GitHub](https://github.com/aaronksaunders)

## 📖 Additional Resources

- [Payload CMS Documentation](https://payloadcms.com/docs)
- [Jobs Queue Guide](https://payloadcms.com/docs/jobs-queue/overview)
- [Collection Configuration](https://payloadcms.com/docs/configuration/collections)
- [Hooks & Lifecycle Events](https://payloadcms.com/docs/hooks/overview)
- [Authentication & Access Control](https://payloadcms.com/docs/authentication/overview)

---

**Built with ❤️ using Payload CMS 3.x**  
_Demonstrating the power of modern headless CMS with scheduled background processing_
