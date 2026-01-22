import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { JwtService } from 'src/jwt/jwt.service';
import { Socket } from 'socket.io';

@Injectable()
export class WebSocketAuthGuard implements CanActivate {
  constructor(private readonly jwtService: JwtService) {}

  canActivate(context: ExecutionContext): boolean {
    const client: Socket = context.switchToWs().getClient<Socket>();
    const token = this.extractTokenFromQuery(client);

    if (!token) {
      throw new Error('Missing token');
    }

    try {
      // Validate the token
      const payload = this.jwtService.validateToken(token, 'access');
      client.data.user = payload; // Attach the payload to the socket's data
      return true;
    } catch (error) {
      client.emit('response', {
        success: false,
        message: error.message,
      });
    }
  }

  private extractTokenFromQuery(client: Socket): string | undefined {
    return client.handshake.query.token?.toString();
  }
}
