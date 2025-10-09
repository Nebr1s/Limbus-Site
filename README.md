# Limbus Company Website

A Next.js website for Limbus Company featuring sinners, identities, and EGOs.

## Features

- Character database with sinners, identities, and EGOs
- Search functionality
- Team building interface
- API endpoints for data management

## Setup

1. **Clone the repository:**
   ```bash
   git clone <your-repo-url>
   cd limbus-site
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Set up environment variables:**
   ```bash
   cp env.example .env.local
   ```
   Then edit `.env.local` with your database configuration.

4. **Set up the database:**
   - Install MySQL or use XAMPP
   - Create the database using the SQL scripts
   - Update your `.env.local` file

5. **Run the development server:**
   ```bash
   npm run dev
   ```

## Database Setup

The project uses MySQL with the following tables:
- `sinners` - Character information
- `identities` - Different versions of characters
- `egos` - Special abilities

## Tech Stack

- Next.js 15
- React 19
- TypeScript
- MySQL
- Tailwind CSS