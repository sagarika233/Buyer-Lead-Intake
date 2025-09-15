# Buyer Lead Intake System

A comprehensive lead management system for real estate professionals to capture, track, and manage buyer leads efficiently.

## 🚀 Features

- **Lead Management**: Create, view, edit, and delete buyer leads
- **Advanced Filtering**: Search and filter leads by city, property type, status, timeline, and more
- **CSV Import/Export**: Bulk import leads from CSV files with validation, export filtered results
- **Real-time Validation**: Client and server-side validation with Zod schemas
- **Concurrent Editing**: Optimistic locking to prevent edit conflicts
- **Activity History**: Track changes with detailed audit logs
- **User Authentication**: Simple demo login with ownership controls
- **Rate Limiting**: API rate limiting to prevent abuse
- **Responsive Design**: Mobile-first design with shadcn/ui components
- **Type Safety**: Full TypeScript implementation with Prisma ORM

## 🛠 Technology Stack

- **Frontend**: Next.js 15 with App Router, TypeScript, Tailwind CSS
- **UI Components**: shadcn/ui with Radix UI primitives
- **Database**: SQLite with Prisma ORM
- **Validation**: Zod for client and server-side validation
- **Authentication**: NextAuth.js with credentials provider
- **State Management**: React hooks with server state via TanStack Query
- **Styling**: Tailwind CSS with custom theme
- **Testing**: Unit tests with Jest

## 📊 Data Model

### Buyers Table
- `id` (UUID) - Primary key
- `fullName` (String, 2-80 chars) - Lead's full name
- `email` (String, optional) - Email address
- `phone` (String, 10-15 digits) - Phone number
- `city` (Enum) - Chandigarh|Mohali|Zirakpur|Panchkula|Other
- `propertyType` (Enum) - Apartment|Villa|Plot|Office|Retail
- `bhk` (Enum, optional) - Studio|1|2|3|4 (required for Apartment/Villa)
- `purpose` (Enum) - Buy|Rent
- `budgetMin` (Int, optional) - Minimum budget in INR
- `budgetMax` (Int, optional) - Maximum budget in INR (≥ budgetMin)
- `timeline` (Enum) - 0-3m|3-6m|>6m|Exploring
- `source` (Enum) - Website|Referral|Walk-in|Call|Other
- `status` (Enum) - New|Qualified|Contacted|Visited|Negotiation|Converted|Dropped
- `notes` (Text, optional) - Additional notes (≤ 1000 chars)
- `tags` (String, optional) - JSON array of tags
- `ownerId` (String) - Foreign key to users table
- `updatedAt` (Timestamp) - Last update time
- `createdAt` (Timestamp) - Creation time

### Buyer History Table
- `id` (UUID) - Primary key
- `buyerId` (String) - Foreign key to buyers table
- `changedBy` (String) - User who made the change
- `changedAt` (Timestamp) - When the change was made
- `diff` (String) - JSON of changed fields

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd buyer-lead-intake
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   ```
   Edit `.env` with your database URL and NextAuth secret:
   ```
   DATABASE_URL="file:./dev.db"
   NEXTAUTH_SECRET="your-secret-key-here"
   NEXTAUTH_URL="http://localhost:3000"
   ```

4. **Set up the database**
   ```bash
   # Push schema to database
   npm run db:push
   
   # Generate Prisma client
   npm run db:generate
   ```

5. **Start the development server**
   ```bash
   npm run dev
   ```

6. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## 📝 Usage

### Authentication
- The system uses a simple demo authentication system
- Enter any email address to sign in (no password required)
- New users are created automatically on first sign-in
- Users can only edit/delete their own leads (admin role can edit all)

### Managing Leads

#### Creating a Lead
1. Click "Create Lead" from the dashboard or "New Lead" from the buyers page
2. Fill in the required fields:
   - Full Name (2-80 characters)
   - Phone (10-15 digits)
   - City, Property Type, Purpose, Timeline, Source
   - BHK is required for Apartment/Villa properties
3. Add optional information:
   - Email, Budget range, Notes, Tags
4. Click "Create Buyer Lead"

#### Viewing and Searching Leads
1. Navigate to the "View All Leads" page
2. Use filters to narrow down results:
   - Search by name, phone, or email
   - Filter by city, property type, status, timeline
3. Click on a lead to view full details
4. View recent changes in the history section

#### Editing a Lead
1. From the lead detail page, click "Edit"
2. Modify the desired fields
3. The system includes optimistic locking - if someone else edited the record while you were editing, you'll be notified to refresh
4. Click "Update Buyer Lead" to save changes

#### Importing Leads
1. Go to the "Import CSV" page
2. Download the sample CSV file to see the expected format
3. Prepare your CSV file with the required headers
4. Upload the file (max 200 rows)
5. Review validation errors for any failed rows
6. Valid rows will be imported in a transaction

#### Exporting Leads
1. Go to the "Export CSV" page
2. Apply filters to export specific subsets of data
3. Click "Export CSV" to download the filtered results
4. The export includes all buyer fields in CSV format

## 🧪 Testing

Run the test suite:
```bash
npm test
```

The validation schemas are thoroughly tested to ensure data integrity.

## 📁 Project Structure

```
src/
├── app/                          # Next.js App Router
│   ├── api/                      # API routes
│   │   ├── auth/                 # Authentication endpoints
│   │   └── buyers/               # Buyer management APIs
│   ├── buyers/                   # Buyer-related pages
│   │   ├── [id]/                 # Dynamic routes for individual buyers
│   │   ├── import/               # Import functionality
│   │   └── export/               # Export functionality
│   ├── auth/                     # Authentication pages
│   ├── globals.css               # Global styles
│   ├── layout.tsx                # Root layout
│   └── page.tsx                  # Home page
├── components/                   # Reusable components
│   └── ui/                      # shadcn/ui components
├── hooks/                       # Custom React hooks
├── lib/                         # Utility libraries
│   ├── auth.ts                  # NextAuth configuration
│   ├── db.ts                    # Prisma client
│   ├── rate-limit.ts            # Rate limiting middleware
│   ├── utils.ts                 # Utility functions
│   └── validations.ts           # Zod validation schemas
└── __tests__/                   # Test files
    └── validation.test.ts       # Validation tests
```

## 🔧 API Endpoints

### Authentication
- `GET/POST /api/auth/[...nextauth]` - NextAuth endpoints

### Buyer Management
- `GET /api/buyers` - List buyers with pagination and filtering
- `POST /api/buyers` - Create new buyer
- `GET /api/buyers/[id]` - Get single buyer with history
- `PUT /api/buyers/[id]` - Update buyer
- `DELETE /api/buyers/[id]` - Delete buyer

### Import/Export
- `POST /api/buyers/import` - Import buyers from CSV
- `GET /api/buyers/export` - Export buyers to CSV
- `GET /api/buyers/export/count` - Get filtered buyer count

### Rate Limiting
All API endpoints include rate limiting:
- Standard operations: 10 requests per minute
- Create/Update operations: 5 requests per minute
- Delete operations: 3 requests per minute
- Import operations: 2 requests per minute
- Export operations: 5 requests per minute

## 🎨 Design Decisions

### Validation Strategy
- **Client-side validation**: Immediate feedback using Zod schemas with React Hook Form
- **Server-side validation**: Duplicate validation on the server for data integrity
- **Database constraints**: Additional validation at the database level

### Authentication & Authorization
- **Simple demo auth**: Easy setup for demonstration purposes
- **Ownership model**: Users can only modify their own records
- **Admin role**: Optional admin role for managing all records

### Concurrency Control
- **Optimistic locking**: Uses `updatedAt` timestamp to detect concurrent edits
- **User-friendly errors**: Clear messages when conflicts occur

### Error Handling
- **Consistent error responses**: Standardized error format across APIs
- **User-friendly messages**: Clear error messages for end users
- **Graceful degradation**: UI handles errors without breaking

### Performance Considerations
- **Server-side pagination**: Efficient data loading for large datasets
- **Database indexing**: Appropriate indexes for common query patterns
- **Rate limiting**: Prevents abuse and ensures fair usage

## 🚀 Deployment

### Vercel (Recommended)
1. Push your code to GitHub
2. Connect your repository to Vercel
3. Set environment variables in Vercel dashboard
4. Deploy automatically on push

### Manual Deployment
1. Build the application:
   ```bash
   npm run build
   ```
2. Start the production server:
   ```bash
   npm start
   ```

### Environment Variables
- `DATABASE_URL`: Database connection string
- `NEXTAUTH_SECRET`: Secret for NextAuth.js
- `NEXTAUTH_URL`: Application URL

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Ensure all tests pass
6. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For issues and questions:
1. Check the existing issues on GitHub
2. Create a new issue with detailed description
3. Include steps to reproduce any bugs

---

Built with ❤️ for real estate professionals who need efficient lead management.