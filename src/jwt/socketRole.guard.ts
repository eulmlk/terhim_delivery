import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';
import { Socket } from 'socket.io';

@Injectable()
export class SocketRolesGuard implements CanActivate {
  constructor(
    private readonly requiredRole: 'admin' | 'driver' | 'client' | 'any',
  ) {}

  canActivate(context: ExecutionContext): boolean {
    const client: Socket = context.switchToWs().getClient<Socket>();
    const user = client.data.user; // Retrieve user data from socket's data property

    if (!user) {
      throw new ForbiddenException('No user data found');
    }

    // Check role
    if (this.requiredRole === 'any') {
      return true; // Any logged-in user can access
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
