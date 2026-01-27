import { SetMetadata } from '@nestjs/common';

export const Roles = (
  role: 'admin' | 'driver' | 'client' | 'any' | 'client-admin',
) => SetMetadata('role', role);
