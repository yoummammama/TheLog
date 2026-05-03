const db = require('./database');

// GET /api/gyms - Select all from gym table
exports.getAllGyms = (req, res) => {
  const query = 'SELECT * FROM gym ORDER BY name ASC';
  
  db.all(query, [], (err, rows) => {
    if (err) {
      console.error('Database error:', err);
      return res.status(500).json({ 
        error: 'Database error', 
        message: err.message 
      });
    }
    
    res.status(200).json({
      success: true,
      data: rows,
      count: rows.length
    });
  });
};

// GET /api/branches - Get all branches by gym
exports.getBranchesByGym = (req, res) => {
  const { gymId } = req.params;
  
  if (!gymId) {
    return res.status(400).json({
      error: 'Validation error',
      message: 'gymId parameter is required'
    });
  }
  
  const query = 'SELECT * FROM branch WHERE gym_id = ? ORDER BY name ASC';
  
  db.all(query, [gymId], (err, rows) => {
    if (err) {
      console.error('Database error:', err);
      return res.status(500).json({ 
        error: 'Database error', 
        message: err.message 
      });
    }
    
    res.status(200).json({
      success: true,
      data: rows,
      count: rows.length
    });
  });
};

// GET /api/grading/:gymId - Get grading scales for a gym
exports.getGradingScalesByGym = (req, res) => {
  const { gymId } = req.params;
  
  if (!gymId) {
    return res.status(400).json({
      error: 'Validation error',
      message: 'gymId parameter is required'
    });
  }
  
  const query = `
    SELECT gs.id, gs.grading_id, gs.value, g.scale_name
    FROM grading_scale gs
    JOIN grading g ON gs.grading_id = g.id
    WHERE g.gym_id = ?
    ORDER BY CAST(gs.value AS INTEGER) ASC
  `;
  
  db.all(query, [gymId], (err, rows) => {
    if (err) {
      console.error('Database error:', err);
      return res.status(500).json({ 
        error: 'Database error', 
        message: err.message 
      });
    }
    
    res.status(200).json({
      success: true,
      data: rows,
      count: rows.length
    });
  });
};

// POST /api/sessions - Insert a new climb session
exports.createClimbSession = (req, res) => {
  const { user_id, branch_id, date_time } = req.body;
  
  // Validate required fields
  if (!user_id || !branch_id) {
    return res.status(400).json({
      error: 'Validation error',
      message: 'user_id and branch_id are required'
    });
  }
  
  const query = `
    INSERT INTO climb (user_id, branch_id, date_time)
    VALUES (?, ?, ?)
  `;
  
  const params = [
    user_id,
    branch_id,
    date_time || new Date().toISOString()
  ];
  
  db.run(query, params, function(err) {
    if (err) {
      console.error('Database error:', err);
      return res.status(500).json({
        error: 'Database error',
        message: err.message
      });
    }
    
    res.status(201).json({
      success: true,
      message: 'Climb session created successfully',
      data: {
        id: this.lastID,
        user_id,
        branch_id,
        date_time: date_time || new Date().toISOString()
      }
    });
  });
};

// POST /api/logs - Insert a new entry into climb_log
exports.createClimbLog = (req, res) => {
  const { climb_id, grade_value, status, attempt, image, note } = req.body;
  
  // Validate required fields
  if (!climb_id || !grade_value || !status) {
    return res.status(400).json({
      error: 'Validation error',
      message: 'climb_id, grade_value, and status are required'
    });
  }
  
  const query = `
    INSERT INTO climb_log (climb_id, grade_value, status, attempt, image, note)
    VALUES (?, ?, ?, ?, ?, ?)
  `;
  
  const params = [
    climb_id,
    grade_value,
    status,
    attempt || 1,
    image || null,
    note || null
  ];
  
  db.run(query, params, function(err) {
    if (err) {
      console.error('Database error:', err);
      return res.status(500).json({
        error: 'Database error',
        message: err.message
      });
    }
    
    res.status(201).json({
      success: true,
      message: 'Climb log entry created successfully',
      data: {
        id: this.lastID,
        climb_id,
        grade_value,
        status,
        attempt: attempt || 1,
        image: image || null,
        note: note || null
      }
    });
  });
};

// GET /api/climbs/:userId - Get all climbs for a user
exports.getClimbsByUser = (req, res) => {
  const { userId } = req.params;
  
  if (!userId) {
    return res.status(400).json({
      error: 'Validation error',
      message: 'userId parameter is required'
    });
  }
  
  const query = `
    SELECT c.id, c.user_id, c.branch_id, c.date_time, 
           b.name as branch_name, g.name as gym_name
    FROM climb c
    LEFT JOIN branch b ON c.branch_id = b.id
    LEFT JOIN gym g ON b.gym_id = g.id
    WHERE c.user_id = ?
    ORDER BY c.date_time DESC
  `;
  
  db.all(query, [userId], (err, rows) => {
    if (err) {
      console.error('Database error:', err);
      return res.status(500).json({ 
        error: 'Database error', 
        message: err.message 
      });
    }
    
    res.status(200).json({
      success: true,
      data: rows,
      count: rows.length
    });
  });
};

// GET /api/user-sessions/:userId - Get user climb sessions with nested logs
exports.getUserSessions = (req, res) => {
  const { userId } = req.params;

  if (!userId) {
    return res.status(400).json({
      error: 'Validation error',
      message: 'userId parameter is required'
    });
  }

  const query = `
    SELECT
      c.id AS session_id,
      c.user_id,
      c.branch_id,
      c.date_time,
      b.name AS branch_name,
      g.name AS gym_name,
      cl.id AS log_id,
      cl.grade_value,
      cl.status,
      cl.attempt,
      cl.image,
      cl.note
    FROM climb c
    LEFT JOIN branch b ON c.branch_id = b.id
    LEFT JOIN gym g ON b.gym_id = g.id
    LEFT JOIN climb_log cl ON cl.climb_id = c.id
    WHERE c.user_id = ?
    ORDER BY c.date_time DESC, cl.id ASC
  `;

  db.all(query, [userId], (err, rows) => {
    if (err) {
      console.error('Database error:', err);
      return res.status(500).json({
        error: 'Database error',
        message: err.message
      });
    }

    const sessions = rows.reduce((acc, row) => {
      let session = acc.find((s) => s.session_id === row.session_id);

      if (!session) {
        session = {
          id: row.session_id,
          gym_name: row.gym_name,
          branch_name: row.branch_name,
          date_time: row.date_time,
          logs: []
        };
        acc.push(session);
      }

      if (row.log_id) {
        session.logs.push({
          id: row.log_id,
          grade_value: row.grade_value,
          status: row.status,
          attempts: row.attempt,
          image: row.image,
          note: row.note
        });
      }

      return acc;
    }, []);

    res.status(200).json({
      success: true,
      data: sessions,
      count: sessions.length
    });
  });
};
