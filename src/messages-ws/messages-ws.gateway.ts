import { OnGatewayConnection, OnGatewayDisconnect, WebSocketGateway, WebSocketServer } from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { MessagesWsService } from './messages-ws.service';

@WebSocketGateway({ cors: true })
export class MessagesWsGateway implements OnGatewayConnection, OnGatewayDisconnect{
  constructor(private readonly messagesWsService: MessagesWsService) {}
  
  @WebSocketServer() wss: Server;

  handleConnection(client: Socket) {
    // console.log('Cliente Conectado', client.id);
    this.messagesWsService.registerClient( client );

    this.wss.emit('clients-updated', this.messagesWsService.getConnectedClients());

  }

  handleDisconnect(client: Socket) {
    // console.log('Cliente Desconectado', client.id);
    this.messagesWsService.removeClient( client.id );

    this.wss.emit('clients-updated', this.messagesWsService.getConnectedClients());
  }
  
}
