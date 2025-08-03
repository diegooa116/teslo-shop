import { OnGatewayConnection, OnGatewayDisconnect, SubscribeMessage, WebSocketGateway, WebSocketServer } from '@nestjs/websockets';
import { JwtService } from '@nestjs/jwt';
import { Server, Socket } from 'socket.io';
import { JwtPayload } from '../auth/interfaces';
import { MessagesWsService } from './messages-ws.service';
import { NewMessageDto } from './dtos/new-message.dto';

@WebSocketGateway({ cors: true })
export class MessagesWsGateway implements OnGatewayConnection, OnGatewayDisconnect{

  constructor(
    private readonly messagesWsService: MessagesWsService,
    private readonly jwtService: JwtService
  ) {}
  
  @WebSocketServer() wss: Server;

  async handleConnection(client: Socket) {

    const token = client.handshake.headers.authentication as string;
    let payload: JwtPayload;

    try {
      payload = this.jwtService.verify(token);
      await this.messagesWsService.registerClient( client, payload.id );
    } catch (error) {
      //! Hay otras formas de manejar las excepciones - revisar documentación
      client.disconnect();
      return;
    }

    
    // console.log({payload});
    // console.log('Cliente Conectado', client.id);

    this.wss.emit('clients-updated', this.messagesWsService.getConnectedClients());
  }

  handleDisconnect(client: Socket) {
    // console.log('Cliente Desconectado', client.id);
    this.messagesWsService.removeClient( client.id );

    this.wss.emit('clients-updated', this.messagesWsService.getConnectedClients());
  }

  @SubscribeMessage('message-from-client')
  handleMessageFromClient( client: Socket, payload: NewMessageDto ){

    //! Emite únicamente al cliente.
    // client.emit('message-from-server', {
    //   fullName:'Diego Acosta',
    //   message: payload.message || 'no-message!!',
    // });

    //! Emitir a todos menos, al cliente inicial
    // client.broadcast.emit('message-from-server', {
    //   fullName:'Diego Acosta',
    //   message: payload.message || 'no-message!!',
    // });

    //! Emitir a todos
    this.wss.emit('message-from-server', {
      fullName: this.messagesWsService.getUserFullName(client.id),
      message: payload.message || 'no-message!!',
    });

  }


}
