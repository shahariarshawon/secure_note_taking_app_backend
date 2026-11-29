import type {
  UserRole,
  UserStatus,
} from '../models/user.model';

declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        name: string;
        email: string;
        role: UserRole;
        interests: string[];
        status: UserStatus;
      };
    }
  }
}

export {};