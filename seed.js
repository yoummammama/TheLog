const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, 'climb_log.db');

const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Error opening database:', err);
    process.exit(1);
  } else {
    console.log('Connected to SQLite database at:', dbPath);
  }
});

// Enable foreign keys
db.run('PRAGMA foreign_keys = ON');

// Use serialize to ensure sequential execution and proper ID tracking
db.serialize(() => {
  console.log('\n📋 Creating tables...\n');

  // 1. Create user table
  db.run(`
    CREATE TABLE IF NOT EXISTS user (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL
    )
  `, (err) => {
    if (err) console.error('Error creating user table:', err);
    else console.log('✓ user table created');
  });

  // 2. Create gym table
  db.run(`
    CREATE TABLE IF NOT EXISTS gym (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE
    )
  `, (err) => {
    if (err) console.error('Error creating gym table:', err);
    else console.log('✓ gym table created');
  });

  // 3. Create branch table
  db.run(`
    CREATE TABLE IF NOT EXISTS branch (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      gym_id INTEGER NOT NULL,
      name TEXT NOT NULL,
      location_details TEXT,
      FOREIGN KEY (gym_id) REFERENCES gym(id) ON DELETE CASCADE
    )
  `, (err) => {
    if (err) console.error('Error creating branch table:', err);
    else console.log('✓ branch table created');
  });

  // 4. Create grading table
  db.run(`
    CREATE TABLE IF NOT EXISTS grading (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      gym_id INTEGER NOT NULL,
      scale_name TEXT NOT NULL,
      FOREIGN KEY (gym_id) REFERENCES gym(id) ON DELETE CASCADE
    )
  `, (err) => {
    if (err) console.error('Error creating grading table:', err);
    else console.log('✓ grading table created');
  });

  // 5. Create grading_scale table
  db.run(`
    CREATE TABLE IF NOT EXISTS grading_scale (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      grading_id INTEGER NOT NULL,
      value TEXT NOT NULL,
      FOREIGN KEY (grading_id) REFERENCES grading(id) ON DELETE CASCADE
    )
  `, (err) => {
    if (err) console.error('Error creating grading_scale table:', err);
    else console.log('✓ grading_scale table created');
  });

  // 6. Create climb table
  db.run(`
    CREATE TABLE IF NOT EXISTS climb (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      branch_id INTEGER NOT NULL,
      date_time DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES user(id) ON DELETE CASCADE,
      FOREIGN KEY (branch_id) REFERENCES branch(id) ON DELETE CASCADE
    )
  `, (err) => {
    if (err) console.error('Error creating climb table:', err);
    else console.log('✓ climb table created');
  });

  // 7. Create climb_log table
  db.run(`
    CREATE TABLE IF NOT EXISTS climb_log (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      climb_id INTEGER NOT NULL,
      grade_value TEXT NOT NULL,
      image TEXT,
      status TEXT NOT NULL,
      attempt INTEGER DEFAULT 1,
      note TEXT,
      FOREIGN KEY (climb_id) REFERENCES climb(id) ON DELETE CASCADE
    )
  `, (err) => {
    if (err) console.error('Error creating climb_log table:', err);
    else console.log('✓ climb_log table created');
  });

 // ... (Your table creation code remains the same) ...

const runQuery = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) reject(err);
      else resolve(this.lastID);
    });
  });
};

async function seedData() {
  try {
    console.log('\n👤 Inserting user data...');
    await runQuery(`INSERT OR IGNORE INTO user (name) VALUES ('Test Climber')`);

    console.log('\n🏢 Inserting gym data...');
    // We insert one by one using 'await' to guarantee ID order 1, 2, 3
    const bhubId = await runQuery(`INSERT INTO gym (name) VALUES (?)`, ['B-Hub']);
    const bumpId = await runQuery(`INSERT INTO gym (name) VALUES (?)`, ['BUMP']);
    const batuuId = await runQuery(`INSERT INTO gym (name) VALUES (?)`, ['Batuu']);

    console.log('\n🏢 Inserting branch data...');
    // B-Hub
    await runQuery(`INSERT INTO branch (gym_id, name) VALUES (?, ?)`, [bhubId, 'Petaling Jaya']);
    // BUMP
    await runQuery(`INSERT INTO branch (gym_id, name) VALUES (?, ?)`, [bumpId, 'Jaya One']);
    await runQuery(`INSERT INTO branch (gym_id, name) VALUES (?, ?)`, [bumpId, 'Pavilion Bukit Jalil']);
    await runQuery(`INSERT INTO branch (gym_id, name) VALUES (?, ?)`, [bumpId, 'Sunway Square']);
    // Batuu
    await runQuery(`INSERT INTO branch (gym_id, name) VALUES (?, ?)`, [batuuId, '3 Damansara']);

    console.log('\n📊 Inserting grading scales...');
    const gymsToSeed = [
      { id: bhubId, name: 'B-Hub', dots: 10 },
      { id: bumpId, name: 'BUMP', dots: 12 },
      { id: batuuId, name: 'Batuu', dots: 15 }
    ];

    for (const gym of gymsToSeed) {
      const gradingId = await runQuery(`INSERT INTO grading (gym_id, scale_name) VALUES (?, ?)`, [gym.id, 'Dots']);
      for (let i = 1; i <= gym.dots; i++) {
        await runQuery(`INSERT INTO grading_scale (grading_id, value) VALUES (?, ?)`, [gradingId, i.toString()]);
      }
      console.log(`✓ ${gym.name} scale values 1-${gym.dots} inserted`);
    }

    console.log('\n✅ Database seeding completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding failed:', error);
    process.exit(1);
  }
}

// Call the function
seedData();

  // Close database connection after all operations complete
  setTimeout(() => {
    db.close((err) => {
      if (err) {
        console.error('Error closing database:', err);
        process.exit(1);
      } else {
        console.log('\n✅ Database seeding completed successfully!');
        console.log('📁 climb_log.db is ready to use.\n');
        process.exit(0);
      }
    });
  }, 1000);
});

db.on('error', (err) => {
  console.error('Database error:', err);
  process.exit(1);
});
