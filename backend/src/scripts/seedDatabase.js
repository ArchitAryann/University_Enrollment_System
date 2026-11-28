const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
const dotenv = require('dotenv');

dotenv.config({ path: path.join(__dirname, '../../.env') });

async function seedDatabase() {
  console.log('🔄 Starting Database Schema & Seed Migration...');

  let connection;
  try {
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT, 10) || 3306,
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      multipleStatements: true,
    });

    console.log('🔌 Connected to MySQL server.');

    // 1. Ensure database exists
    await connection.query(`CREATE DATABASE IF NOT EXISTS \`university_enrollment_db\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;`);
    await connection.query(`USE \`university_enrollment_db\`;`);

    const schemaPath = path.join(__dirname, '../../../database/schema.sql');
    const seedPath = path.join(__dirname, '../../../database/seed.sql');

    if (!fs.existsSync(schemaPath) || !fs.existsSync(seedPath)) {
      throw new Error('schema.sql or seed.sql not found in database/ directory');
    }

    let schemaSql = fs.readFileSync(schemaPath, 'utf8');
    const seedSql = fs.readFileSync(seedPath, 'utf8');

    // Clean up DELIMITER tokens for mysql2 driver execution
    console.log('📜 Applying database/schema.sql...');

    // Separate routine definitions from standard statements
    const cleanSql = schemaSql
      .replace(/DELIMITER\s+\$\$/gi, '')
      .replace(/DELIMITER\s+;/gi, '')
      .replace(/\$\$/g, ';');

    await connection.query(cleanSql);
    console.log('✅ Tables, foreign keys, views, triggers & stored procedure created successfully.');

    console.log('🌱 Applying database/seed.sql...');
    await connection.query(seedSql);
    console.log('✅ Sample users, courses, prerequisites, assessments, and college records seeded!');

    console.log('\n================================================================');
    console.log('🎉 UNIVERSITY ENROLLMENT ENGINE DATABASE INITIALIZATION COMPLETE');
    console.log('================================================================');
    console.log('Default credentials for all users: password123\n');
    console.log('👨‍🏫 Educators:');
    console.log('   - Dr. Alan Turing:   alan.turing@university.edu');
    console.log('   - Dr. Ada Lovelace:  ada.lovelace@university.edu\n');
    console.log('👨‍🎓 Students:');
    console.log('   - John Doe:   john.doe@university.edu    (Passed CS101 with cert -> Can enroll in CS201)');
    console.log('   - Jane Smith: jane.smith@university.edu  (Failed CS101 final -> Ineligible for CS201)');
    console.log('   - Alex Kumar: alex.kumar@university.edu  (Freshman -> Prereqs locked)');
    console.log('================================================================\n');
  } catch (error) {
    console.error('❌ Database migration failed:', error.message);
    console.error('👉 Make sure MySQL is running and verify credentials in backend/.env');
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

if (require.main === module) {
  seedDatabase();
}

module.exports = seedDatabase;
