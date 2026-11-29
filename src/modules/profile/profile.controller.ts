import type {
  Request,
  Response,
} from 'express';

import { ProfileService } from './profile.service';

import type {
  UpdateProfileInput,
} from './profile.validation';

// Get own profile
export const getMyProfile = async (
  req: Request,
  res: Response
): Promise<void> => {
  const user = await ProfileService.getMyProfile(
    req.user!.id
  );

  res.status(200).json({
    success: true,
    message: 'Profile retrieved successfully',
    data: { user },
  });
};

// Update own profile
export const updateMyProfile = async (
  req: Request,
  res: Response
): Promise<void> => {
  const user = await ProfileService.updateMyProfile(
    req.user!.id,
    req.body as UpdateProfileInput
  );

  res.status(200).json({
    success: true,
    message: 'Profile updated successfully',
    data: { user },
  });
};

// Deactivate own account
export const deactivateMyAccount = async (
  req: Request,
  res: Response
): Promise<void> => {
  await ProfileService.deactivateMyAccount(
    req.user!.id
  );

  res.status(200).json({
    success: true,
    message: 'Account deactivated successfully',
  });
};