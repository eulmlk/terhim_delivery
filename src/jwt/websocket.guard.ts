import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { WsException } from '@nestjs/websockets';
import { JwtService } from 'src/jwt/jwt.service';
import { Socket } from 'socket.io';

@Injectable()
export class WebSocketAuthGuard implements CanActivate {
  constructor(private readonly jwtService: JwtService) {}

  canActivate(context: ExecutionContext): boolean {
    const client: Socket = context.switchToWs().getClient<Socket>();
    const token = this.extractTokenFromQuery(client);

    if (!token) {
      throw new WsException('Missing token');
    }

    try {
      // Validate the token
      const payload = this.jwtService.validateToken(token, 'access');
      client.data.user = payload; // Attach the payload to the socket's data
      return true;
    } catch (error) {
      throw new WsException(error.message || 'Invalid token');
    }
  }

  private extractTokenFromQuery(client: Socket): string | undefined {
    return client.handshake.query.token?.toString();
  }
}
