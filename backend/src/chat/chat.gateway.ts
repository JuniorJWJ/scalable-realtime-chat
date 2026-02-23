import { 
  WebSocketGateway, 
  SubscribeMessage, 
  MessageBody, 
  WebSocketServer 
} from '@nestjs/websockets';
import { Server } from 'socket.io';

@WebSocketGateway({ cors: true }) // habilita CORS para o frontend
export class ChatGateway {
  @WebSocketServer()
  server: Server;

  @SubscribeMessage('message')
  handleMessage(@MessageBody() message: string): string {
    console.log('Mensagem recebida:', message);
    // Ecoa a mensagem para todos os clientes
    this.server.emit('message', `Echo: ${message}`);
    return `Echo: ${message}`; // retorna apenas para o emissor
  }
}