import { WebSocketGateway, WebSocketServer } from '@nestjs/websockets';

import { Server } from 'socket.io';

@WebSocketGateway({
  cors: {
    origin: '*',
  },
})
export class MonitoringGateway {
  @WebSocketServer()
  server!: Server;

  sendEvent(event: any) {
    this.server.emit('event', event);
  }

  sendAlert(alert: any) {
    this.server.emit('alert', alert);
  }
}
