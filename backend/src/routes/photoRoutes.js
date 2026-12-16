import { Router } from 'express';
import { uploadPhoto } from '../middleware/upload.js';
import { uploadBufferToCloudinary } from '../config/cloudinary.js';
import { Photo } from '../models/Photo.js';
import { Session } from '../models/Session.js';
import { uploadPhotoSchema } from '../validators/photoboothValidators.js';

const router = Router();

// Upload a captured or finalized photo strip to Cloudinary
router.post('/upload', uploadPhoto.single('photo'), async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No photo file provided.' });
    }

    const validatedData = uploadPhotoSchema.parse(req.body);

    // Upload directly from memory buffer to Cloudinary
    const cloudinaryResult = await uploadBufferToCloudinary(req.file.buffer, {
      folder: `fotobooth/sessions/${validatedData.sessionId}`,
      tags: [validatedData.sessionId, validatedData.filterUsed]
    });

    let photoRecord = null;
    if (Photo.db?.readyState === 1) {
      photoRecord = await Photo.create({
        sessionId: validatedData.sessionId,
        cloudinaryUrl: cloudinaryResult.secure_url,
        cloudinaryPublicId: cloudinaryResult.public_id,
        format: cloudinaryResult.format,
        width: cloudinaryResult.width,
        height: cloudinaryResult.height,
        filterUsed: validatedData.filterUsed,
        isFinalStrip: req.body.isFinalStrip === 'true'
      });

      // Update session photo count
      await Session.updateOne(
        { sessionId: validatedData.sessionId },
        { $inc: { photoCount: 1 } }
      );
    }

    res.status(201).json({
      success: true,
      data: {
        url: cloudinaryResult.secure_url,
        publicId: cloudinaryResult.public_id,
        width: cloudinaryResult.width,
        height: cloudinaryResult.height,
        photoId: photoRecord?._id
      }
    });
  } catch (error) {
    next(error);
  }
});

export default router;
