import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(
    private readonly requiredRole:
      | 'admin'
      | 'driver'
      | 'client'
      | 'any'
      | 'client-admin',
  ) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const user = request['user'];

    if (!user) {
      throw new ForbiddenException('No user data found');
    }

    // Check role
    if (this.requiredRole === 'any') {
      return true; // Any logged-in user can access
    }

    if (this.requiredRole === 'client-admin') {
      if (user.role === 'client' && user.id) {
        return true; // Regular user
      }

      if (user.username) {
        return true; // Admin user
      }
    }

    if (this.requiredRole === 'admin' && user.username) {
      return true; // Admin user
    }

    if (this.requiredRole === 'driver' && user.id && user.role === 'driver') {
      return true; // Driver
    }

    if (this.requiredRole === 'client' && user.id && user.role === 'client') {
      return true; // Regular user
    }

    throw new ForbiddenException('Access denied');
  }
}
