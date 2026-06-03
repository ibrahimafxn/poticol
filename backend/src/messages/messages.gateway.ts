import {
  WebSocketGateway,
  WebSocketServer,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';

const DEFAULT_ALLOWED_ORIGINS = 'http://localhost:4200';
const NATIVE_APP_ORIGINS = [
  'capacitor://localhost',
  'ionic://localhost',
  'http://localhost',
  'https://localhost',
];

function getAllowedOrigins(): string[] {
  const configuredOrigins = (
    process.env.ALLOWED_ORIGINS ?? DEFAULT_ALLOWED_ORIGINS
  )
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

  return Array.from(new Set([...configuredOrigins, ...NATIVE_APP_ORIGINS]));
}

@WebSocketGateway({
  namespace: 'messages',
  cors: {
    origin: getAllowedOrigins(),
    credentials: true,
  },
})
export class MessagesGateway
  implements OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer() server!: Server;

  constructor(
    private jwtService: JwtService,
    private config: ConfigService,
  ) {}

  async handleConnection(client: Socket): Promise<void> {
    try {
      const token = (client.handshake.auth as Record<string, string>)?.token;
      if (!token) {
        client.disconnect();
        return;
      }
      const payload = this.jwtService.verify<{ sub: string }>(token, {
        secret: this.config.getOrThrow<string>('JWT_SECRET'),
      });
      await client.join(`user:${payload.sub}`);
    } catch {
      client.disconnect();
    }
  }

  handleDisconnect(_client: Socket): void {
    // socket.io nettoie les rooms automatiquement
  }

  notifyNewMessage(destinataireId: string, message: unknown): void {
    this.server.to(`user:${destinataireId}`).emit('new_message', message);
  }

  notifyMessageRead(expediteurId: string, messageId: string): void {
    this.server.to(`user:${expediteurId}`).emit('message_read', { messageId });
  }
}
