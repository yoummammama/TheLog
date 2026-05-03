const db = require('./database');

const createSchema = () => {
  let tablesCreated = 0;
  const totalTables = 7;

  const checkCompletion = () => {
    tablesCreated++;
    if (tablesCreated === totalTables) {
      insertSeedData();
    }
  };

  // 1. Create user table
  db.run(`
    CREATE TABLE IF NOT EXISTS user (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL
    )
  `, (err) => {
    if (err) {
      console.error('Error creating user table:', err);
    } else {
      console.log('✓ user table created or already exists');
    }
    checkCompletion();
  });

  // 2. Create gym table
  db.run(`
    CREATE TABLE IF NOT EXISTS gym (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE
    )
  `, (err) => {
    if (err) {
      console.error('Error creating gym table:', err);
    } else {
      console.log('✓ gym table created or already exists');
    }
    checkCompletion();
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
    if (err) {
      console.error('Error creating branch table:', err);
    } else {
      console.log('✓ branch table created or already exists');
    }
    checkCompletion();
  });

  // 4. Create grading table
  db.run(`
    CREATE TABLE IF NOT EXISTS grading (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      gym_id INTEGER,
      scale_name TEXT NOT NULL,
      FOREIGN KEY (gym_id) REFERENCES gym(id) ON DELETE CASCADE
    )
  `, (err) => {
    if (err) {
      console.error('Error creating grading table:', err);
    } else {
      console.log('✓ grading table created or already exists');
    }
    checkCompletion();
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
    if (err) {
      console.error('Error creating grading_scale table:', err);
    } else {
      console.log('✓ grading_scale table created or already exists');
    }
    checkCompletion();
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
    if (err) {
      console.error('Error creating climb table:', err);
    } else {
      console.log('✓ climb table created or already exists');
    }
    checkCompletion();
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
    if (err) {
      console.error('Error creating climb_log table:', err);
    } else {
      console.log('✓ climb_log table created or already exists');
    }
    checkCompletion();
  });

  const insertSeedData = () => {
    // Insert sample gyms
    db.run(`
      INSERT OR IGNORE INTO gym (name) VALUES ('BUMP'), ('Batuu')
    `, (err) => {
      if (err) {
        console.error('Error inserting gyms:', err);
      } else {
        console.log('✓ Seed data inserted (gyms)');
      }
    });

    // Insert sample user
    db.run(`
      INSERT OR IGNORE INTO user (name) VALUES ('Climber')
    `, (err) => {
      if (err) {
        console.error('Error inserting user:', err);
      } else {
        console.log('✓ Seed data inserted (users)');
      }
    });

    // Close connection after a short delay
    setTimeout(() => {
      db.close((err) => {
        if (err) {
          console.error('Error closing database:', err);
        } else {
          console.log('\n✓ Database schema initialized successfully!');
          process.exit(0);
        }
      });
    }, 1000);
  };
};

createSchema();
