import { Router } from 'express';
import crypto from 'crypto';
import { Session } from '../models/Session.js';
import { createSessionSchema } from '../validators/photoboothValidators.js';

const router = Router();

// Create a new photobooth session
router.post('/', async (req, res, next) => {
  try {
    const validatedData = createSessionSchema.parse(req.body);
    const sessionId = `pb_${crypto.randomUUID()}`;

    let session = null;
    // If DB is connected, store session
    if (Session.db?.readyState === 1) {
      session = await Session.create({
        sessionId,
        ...validatedData
      });
    }

    res.status(201).json({
      success: true,
      data: session || { sessionId, ...validatedData, status: 'active' }
    });
  } catch (error) {
    next(error);
  }
});

// Retrieve session details
router.get('/:sessionId', async (req, res, next) => {
  try {
    const { sessionId } = req.params;
    if (Session.db?.readyState === 1) {
      const session = await Session.findOne({ sessionId });
      if (!session) {
        return res.status(404).json({ success: false, message: 'Session not found' });
      }
      return res.json({ success: true, data: session });
    }
    res.json({ success: true, data: { sessionId, status: 'active' } });
  } catch (error) {
    next(error);
  }
});

export default router;
