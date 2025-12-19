import { SetMetadata } from '@nestjs/common';

export const Roles = (role: 'admin' | 'driver' | 'client' | 'any') =>
  SetMetadata('role', role);
