/**
 * Session Controller
 * Handles session CRUD operations
 */
const Session = require('../models/Session');

/**
 * Create a new session
 */
exports.createSession = async (req, res) => {
  try {
    const {
      userId,
      sessionType,
      durationMinutes,
      subject,
      focusLevel,
      distractions = 0,
      pointsEarned = 0,
      wasSkipped = false
    } = req.body;

    const session = new Session({
      userId,
      sessionType,
      durationMinutes,
      subject,
      focusLevel,
      distractions,
      pointsEarned,
      wasSkipped,
      completed: !wasSkipped
    });

    await session.save();

    res.status(201).json({
      success: true,
      message: 'Session created successfully',
      data: session
    });
  } catch (error) {
    res.status(400).json({ 
      success: false, 
      message: error.message 
    });
  }
};

/**
 * Get user's sessions
 */
exports.getUserSessions = async (req, res) => {
  try {
    const { userId } = req.params;
    const { limit = 50, skip = 0 } = req.query;

    const sessions = await Session.find({ userId })
      .sort({ date: -1 })
      .limit(parseInt(limit))
      .skip(parseInt(skip));

    const total = await Session.countDocuments({ userId });

    res.json({
      success: true,
      data: sessions,
      pagination: {
        total,
        limit: parseInt(limit),
        skip: parseInt(skip),
        hasMore: parseInt(skip) + parseInt(limit) < total
      }
    });
  } catch (error) {
    res.status(400).json({ 
      success: false, 
      message: error.message 
    });
  }
};

/**
 * Get session statistics
 */
exports.getSessionStats = async (req, res) => {
  try {
    const { userId } = req.params;
    const { days = 7 } = req.query;

    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const sessions = await Session.find({
      userId,
      date: { $gte: startDate }
    });

    const total = sessions.length;
    const totalFocusTime = sessions
      .filter(s => s.sessionType === 'Work')
      .reduce((sum, s) => sum + s.durationMinutes, 0);

    const averageFocusLevel = sessions.length > 0
      ? Math.round(sessions.reduce((sum, s) => sum + s.focusLevel, 0) / sessions.length)
      : 0;

    const sessionsByType = {
      work: sessions.filter(s => s.sessionType === 'Work').length,
      shortBreak: sessions.filter(s => s.sessionType === 'Short Break').length,
      longBreak: sessions.filter(s => s.sessionType === 'Long Break').length
    };

    res.json({
      success: true,
      data: {
        period: `Last ${days} days`,
        totalSessions: total,
        totalFocusTime,
        averageFocusLevel,
        sessionsByType,
        sessions
      }
    });
  } catch (error) {
    res.status(400).json({ 
      success: false, 
      message: error.message 
    });
  }
};

/**
 * Update a session
 */
exports.updateSession = async (req, res) => {
  try {
    const { sessionId } = req.params;

    const session = await Session.findByIdAndUpdate(
      sessionId,
      req.body,
      { new: true, runValidators: true }
    );

    if (!session) {
      return res.status(404).json({ 
        success: false, 
        message: 'Session not found' 
      });
    }

    res.json({
      success: true,
      message: 'Session updated successfully',
      data: session
    });
  } catch (error) {
    res.status(400).json({ 
      success: false, 
      message: error.message 
    });
  }
};

/**
 * Delete a session
 */
exports.deleteSession = async (req, res) => {
  try {
    const { sessionId } = req.params;

    const session = await Session.findByIdAndDelete(sessionId);

    if (!session) {
      return res.status(404).json({ 
        success: false, 
        message: 'Session not found' 
      });
    }

    res.json({
      success: true,
      message: 'Session deleted successfully'
    });
  } catch (error) {
    res.status(400).json({ 
      success: false, 
      message: error.message 
    });
  }
};
