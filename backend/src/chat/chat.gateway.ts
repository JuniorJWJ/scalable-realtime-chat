import {
  WebSocketGateway,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
  WebSocketServer,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { RedisService } from '../redis/redis.service';

@WebSocketGateway({ cors: true })
export class ChatGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  constructor(private redisService: RedisService) {}

  async handleConnection(socket: Socket) {
    const roomId = socket.handshake.query.roomId as string;
    const userId = socket.handshake.query.userId as string;

    if (!roomId || !userId) {
      socket.disconnect();
      return;
    }

    // Armazenar dados no socket
    socket.data.roomId = roomId;
    socket.data.userId = userId;

    // Adicionar ao Redis
    await this.redisService.addUserToRoom(roomId, userId, socket.id);

    // Entrar na sala Socket.IO
    socket.join(roomId);

    // Notificar outros na sala que um novo usuário entrou
    socket.to(roomId).emit('user-online', { userId });

    // Enviar lista atual de usuários online para o novo usuário
    const onlineUsers = await this.redisService.getRoomUsers(roomId);
    socket.emit('room-users', onlineUsers);

    console.log(`Usuário ${userId} conectado na sala ${roomId}`);
  }

  async handleDisconnect(socket: Socket) {
    const roomId = socket.data.roomId;
    const userId = socket.data.userId;

    if (roomId && userId) {
      await this.redisService.removeUserFromRoom(roomId, userId);
      socket.to(roomId).emit('user-offline', { userId });
      console.log(`Usuário ${userId} desconectado da sala ${roomId}`);
    }
  }

  @SubscribeMessage('send-message')
  handleMessage(
    @MessageBody() data: { message: string; userId: string },
    @ConnectedSocket() socket: Socket,
  ) {
    const roomId = socket.data.roomId;
    const messagePayload = {
      userId: data.userId,
      message: data.message,
      timestamp: new Date().toISOString(),
    };
    this.server.to(roomId).emit('new-message', messagePayload);
  }

  @SubscribeMessage('typing')
  handleTyping(
    @MessageBody() data: { userId: string; isTyping: boolean },
    @ConnectedSocket() socket: Socket,
  ) {
    const roomId = socket.data.roomId;
    socket.to(roomId).emit('typing', {
      userId: data.userId,
      isTyping: data.isTyping,
    });
  }
}