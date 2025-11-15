# MySQL Database Setup Guide

Your Limbus Company website is now configured to work with your MySQL database!

## Database Configuration

- **Host**: 127.27.160.1
- **Port**: 3306
- **Database**: LimbusTest
- **Username**: root
- **Password**: limbuscompany

## Quick Test

1. **Test the connection**:

   ```bash
   node test-db-connection.js
   ```

2. **Visit the test page**:
   Go to `http://localhost:3000/test-db` to see if data loads correctly

## What's Been Updated

### ✅ **Database Connection**

- Changed from PostgreSQL to MySQL
- Updated connection settings to match your database
- Configured proper MySQL connection pool

### ✅ **API Queries**

- Updated all SQL queries to match your MySQL schema
- Fixed table names (`identity` instead of `identities`, `egoskill` instead of `egos`)
- Added proper JOINs to get sinner names

### ✅ **Schema Mapping**

- **Sinners**: `sinners` table → `sinner_id`, `sinner_name`
- **Identities**: `identity` table → `identity_id`, `identity_name`, etc.
- **EGOs**: `egoskill` table → `egoskill_id`, `skill_name`, etc.

## Database Schema Used

Based on your MySQL schema:

```sql
-- Main tables
sinners (sinner_id, sinner_name)
identity (identity_id, sinner_id, identity_name, rarity, health_base, etc.)
egoskill (egoskill_id, sinner_id, skill_name, ego_class, etc.)
skill (skill_id, identity_id, skill_name, etc.)
passives (passive_id, identity_id, passive_name, etc.)
```

## Next Steps

1. **Test the connection**:

   ```bash
   node test-db-connection.js
   ```

2. **Visit the test page**:

   - Go to `http://localhost:3000/test-db`
   - Check if data loads correctly

3. **Update your search page**:

   - The search page will now pull real data from your database
   - All identities and EGOs will be loaded dynamically

4. **Update other pages**:
   - Teams page can now use real data
   - Character detail pages will show actual database information

## Troubleshooting

### Connection Issues

- Make sure your MySQL server is running
- Verify the IP address and port are correct
- Check that the database `LimbusTest` exists
- Ensure user `faust` has proper permissions

### Data Issues

- Make sure your tables have data
- Check that the table names match exactly
- Verify the column names are correct

### Test Commands

```bash
# Test connection
node test-db-connection.js

# Start development server
npm run dev

# Visit test page
# http://localhost:3000/test-db
```

Your database is now ready to power your Limbus Company website! 🚀
