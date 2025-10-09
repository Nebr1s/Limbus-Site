// Test Database Connection to Remote Database
// This script tests the connection to your laptop's MySQL database

const mysql = require('mysql2/promise');

// Get database configuration from environment variables
const config = {
  host: process.env.DB_HOST || '127.27.160.1',
  port: parseInt(process.env.DB_PORT || '3306'),
  database: process.env.DB_NAME || 'LimbusTest',
  user: process.env.DB_USER || 'faust',
  password: process.env.DB_PASSWORD || 'swei',
  ssl: process.env.DB_SSL === 'true',
  connectionLimit: 10,
  acquireTimeout: 5000,
  timeout: 30000,
};

async function testConnection() {
  const pool = mysql.createPool(config);
  
  try {
    console.log('🔍 Testing connection to remote MySQL database...');
    console.log(`   Host: ${config.host}:${config.port}`);
    console.log(`   Database: ${config.database}`);
    console.log(`   User: ${config.user}`);
    console.log('');
    
    // Test basic connection
    const connection = await pool.getConnection();
    console.log('✅ Database connection successful!');
    
    // Test query
    const [versionResult] = await connection.execute('SELECT VERSION() as version, DATABASE() as current_database, USER() as current_user');
    console.log('📊 Database Info:');
    console.log(`   Version: ${versionResult[0].version.split(' ')[0]}`);
    console.log(`   Database: ${versionResult[0].current_database}`);
    console.log(`   User: ${versionResult[0].current_user}`);
    
    // Check if tables exist
    const [tablesResult] = await connection.execute(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = ? 
      ORDER BY table_name
    `, [config.database]);
    
    console.log('');
    console.log('📋 Existing Tables:');
    if (tablesResult.length === 0) {
      console.log('   No tables found - database might need setup');
    } else {
      tablesResult.forEach(row => {
        console.log(`   - ${row.table_name}`);
      });
    }
    
    // Check for data in key tables
    const keyTables = ['sinners', 'identity', 'egoskill'];
    console.log('');
    console.log('📊 Data Counts:');
    
    for (const table of keyTables) {
      try {
        const [countResult] = await connection.execute(`SELECT COUNT(*) as count FROM ${table}`);
        console.log(`   ${table}: ${countResult[0].count} records`);
      } catch (error) {
        console.log(`   ${table}: Table not found`);
      }
    }
    
    connection.release();
    
  } catch (error) {
    console.error('❌ Database connection failed:');
    console.error(`   Error: ${error.message}`);
    console.error('');
    console.error('🔧 Troubleshooting:');
    console.error('   1. Check if your laptop database is running');
    console.error('   2. Verify the IP address in your .env.local file');
    console.error('   3. Make sure port 5432 is accessible');
    console.error('   4. Check firewall settings on your laptop');
    console.error('   5. Test with: telnet YOUR_LAPTOP_IP 5432');
    
    process.exit(1);
  } finally {
    await pool.end();
  }
}

// Run the test
testConnection().then(() => {
  console.log('');
  console.log('🎉 Connection test completed successfully!');
  console.log('   Your remote database is ready to use.');
}).catch(error => {
  console.error('💥 Test failed:', error.message);
  process.exit(1);
});
