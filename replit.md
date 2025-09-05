# Overview

This is a document analysis SaaS application called AutoData Extract that extracts structured data from PDFs and images using AI. Users can upload documents, specify the desired output format in natural language, and receive tabular data that can be exported to CSV or Excel. The application leverages OpenAI's vision models to intelligently parse and extract information from various document types like invoices, receipts, and forms.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React with TypeScript running on Vite for fast development and building
- **UI Library**: Radix UI primitives with shadcn/ui components for consistent, accessible design
- **Styling**: Tailwind CSS with custom CSS variables for theming and responsive design
- **State Management**: TanStack Query for server state management and caching
- **Routing**: Wouter for lightweight client-side routing
- **Form Handling**: React Hook Form with Zod validation for type-safe form management

## Backend Architecture
- **Runtime**: Node.js with Express.js framework for REST API endpoints
- **Language**: TypeScript with ES modules for modern JavaScript features
- **File Processing**: Multer middleware for handling multipart file uploads with size and type validation
- **AI Integration**: OpenAI API integration using the latest GPT models for document analysis and vision processing

## Data Storage Solutions
- **Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **Cloud Database**: Neon Database serverless PostgreSQL for scalable cloud hosting
- **Schema Management**: Drizzle Kit for database migrations and schema evolution
- **Session Storage**: PostgreSQL-based session storage using connect-pg-simple

## Authentication and Authorization
- **Session Management**: Express sessions with PostgreSQL backing store for persistent user sessions
- **User Storage**: In-memory storage implementation with interface for easy database migration
- **Security**: CORS protection and input validation on all API endpoints

## External Dependencies

### AI and Document Processing
- **OpenAI API**: GPT-4 and GPT-4 Vision models for document analysis and structured data extraction
- **PDF Processing**: Built-in PDF text extraction capabilities for document parsing
- **Image Processing**: Base64 encoding for image upload and processing through OpenAI vision models

### Database and Storage
- **Neon Database**: Serverless PostgreSQL database for production data storage
- **Drizzle ORM**: Type-safe database toolkit with PostgreSQL dialect support
- **File Storage**: Temporary in-memory storage for file processing (files not persisted)

### Export and Data Handling
- **XLSX Library**: Excel file generation for data export functionality
- **CSV Export**: Native CSV generation for tabular data download
- **Date Processing**: date-fns library for consistent date formatting and manipulation

### Development and Deployment
- **Replit Integration**: Custom Vite plugins for Replit development environment
- **Build System**: ESBuild for fast server-side compilation and bundling
- **Development Tools**: TypeScript compiler with strict type checking and modern module resolution