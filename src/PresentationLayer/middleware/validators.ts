import { Request, Response, NextFunction } from 'express';
import { Image } from '../../DomainLayer/models/ImageEntity';

export function validateDetectRequest(req: Request, res: Response, next: NextFunction) {
  const body = req.body as Image | Image[] | undefined;
  const isValidImage = (img: Partial<Image>) => {
    const url = (img as Record<string, unknown>)['imageUrl'];
    return typeof url === 'string' && url.length > 0;
  };

  let ok = false;
  if (Array.isArray(body)) {
    ok = body.length > 0 && body.every(isValidImage);
  } else if (body && typeof body === 'object') {
    ok = isValidImage(body as Image);
  }

  if (!ok) {
    res.status(400).json({ success: false, message: 'ImageUrl not provided.' });
    return;
  }
  next();
}