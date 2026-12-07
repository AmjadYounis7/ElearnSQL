import 'dotenv/config';
import type { RequestHandler } from 'express';
import jwt from 'jsonwebtoken';

declare global {
    namespace Express {
        interface Request {
            userId?: number;
        }
    }
}

function verifySession(token: string, secret: string) {
    try {
        return jwt.verify(token, secret, { algorithms: ['HS256'] });
    } catch {
        return null;
    }
}

export const authenticate: RequestHandler = (req, res, next) => {
    const token = req.cookies?.session;

    if (typeof token !== 'string') {
        res.status(401).json({ message: 'Please log in.' });
        return;
    }

    const secret = process.env.JWT_SECRET;
    if (!secret) {
        throw new Error('JWT_SECRET must be set.');
    }

    const payload = verifySession(token, secret);

    if (payload !== null && typeof payload === 'object') {
        const userId = payload.userId;

        if (typeof userId === 'number' && Number.isSafeInteger(userId) && userId > 0) {
            req.userId = userId;
            return next();
        }   
    }

    res.status(401).json({ message: 'Please log in.' });
};