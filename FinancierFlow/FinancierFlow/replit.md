# Finance Builder Application

## Overview

Finance Builder is a full-stack personal finance management application built with modern web technologies. The application provides comprehensive financial tracking capabilities including transaction management, budgeting, expense categorization, and AI-powered financial insights. It features advanced input methods like voice recognition and OCR receipt scanning, along with an AI assistant for personalized financial advice.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript using Vite as the build tool
- **UI Components**: Radix UI with shadcn/ui component library for consistent design
- **Styling**: Tailwind CSS with custom CSS variables for theming and dark mode support
- **State Management**: TanStack Query (React Query) for server state management
- **Routing**: Wouter for lightweight client-side routing
- **Form Handling**: React Hook Form with Zod schema validation

### Backend Architecture
- **Runtime**: Node.js with Express.js server framework
- **Language**: TypeScript with ES modules
- **Authentication**: Passport.js with local strategy and session-based auth
- **Session Storage**: PostgreSQL-backed sessions using connect-pg-simple
- **Password Security**: Crypto module with scrypt for secure password hashing

### Database Architecture
- **Database**: PostgreSQL with Neon serverless connection
- **ORM**: Drizzle ORM for type-safe database operations
- **Schema**: UUID-based primary keys with proper foreign key relationships
- **Tables**: Users, categories, transactions, budgets with timestamps

### Core Features
- **Transaction Management**: Full CRUD operations with categorization
- **Budget Tracking**: Category-based budget creation and progress monitoring
- **Voice Input**: Web Speech Recognition API for transaction entry
- **OCR Processing**: Tesseract.js for receipt text extraction
- **AI Integration**: OpenAI GPT-5 for financial advice and data parsing
- **Real-time Analytics**: Dashboard with financial insights and visualizations

### Security & Authentication
- **Session Management**: Secure HTTP-only cookies with proper expiration
- **Password Hashing**: Scrypt with salt for secure password storage
- **Route Protection**: Authentication middleware for protected endpoints
- **CORS**: Proper cross-origin resource sharing configuration

### Development & Build
- **Development**: Hot module replacement with Vite dev server
- **Build Process**: Vite for frontend, esbuild for backend bundling
- **Type Safety**: Shared TypeScript schemas between frontend and backend
- **Database Migrations**: Drizzle Kit for schema management

## External Dependencies

### Database Services
- **Neon Database**: Serverless PostgreSQL hosting with connection pooling
- **WebSocket Support**: Real-time database connections via WebSocket constructor

### AI & Machine Learning
- **OpenAI API**: GPT-5 integration for financial advice, voice transaction parsing, and OCR analysis
- **Tesseract.js**: Client-side OCR for receipt processing and text extraction

### Authentication & Security
- **Passport.js**: Authentication middleware with local strategy support
- **Express Session**: Session management with PostgreSQL storage backend

### UI & Styling
- **Radix UI**: Accessible primitive components for complex UI elements
- **Tailwind CSS**: Utility-first CSS framework with custom design system
- **Lucide React**: Icon library for consistent iconography
- **Google Fonts**: Inter font family for typography

### Development Tools
- **Replit Integration**: Development environment plugins for enhanced DX
- **PostCSS**: CSS processing with Tailwind and Autoprefixer
- **TypeScript**: Static type checking across the entire application stack

### Data Validation
- **Zod**: Runtime type validation for API requests and form data
- **Drizzle Zod**: Integration between Drizzle schemas and Zod validation