import { WebSocketServer, WebSocket } from 'ws';
import { Server } from 'http';
import type { IncomingMessage } from 'http';

interface ConnectedClient {
  ws: WebSocket;
  userId: string;
  isAlive: boolean;
}

interface MessageEvent {
  type: 'new_message' | 'message_read' | 'conversation_update' | 'new_notification';
  payload: any;
}

type SessionParser = (req: IncomingMessage) => Promise<string | null>;

class MessageWebSocketServer {
  private wss: WebSocketServer | null = null;
  private clients: Map<string, ConnectedClient[]> = new Map();
  private pingInterval: NodeJS.Timeout | null = null;
  private sessionParser: SessionParser | null = null;

  setSessionParser(parser: SessionParser) {
    this.sessionParser = parser;
  }

  initialize(server: Server) {
    this.wss = new WebSocketServer({ 
      server, 
      path: '/ws/messages' 
    });

    this.wss.on('connection', async (ws, req) => {
      const url = new URL(req.url || '', `http://${req.headers.host}`);
      const requestedUserId = url.searchParams.get('userId');

      if (!requestedUserId) {
        ws.close(1008, 'userId required');
        return;
      }

      // Authenticate: verify that the requested userId matches the session
      // When session parser is configured, we REQUIRE a valid session - no fallback
      if (this.sessionParser) {
        let authenticatedUserId: string | null = null;
        
        try {
          authenticatedUserId = await this.sessionParser(req);
        } catch (e) {
          console.error('[WebSocket] Session parse error:', e);
        }

        // STRICT: Reject if session cannot be validated or doesn't match
        if (!authenticatedUserId) {
          console.warn(`[WebSocket] Connection rejected: No valid session for requested user ${requestedUserId}`);
          ws.close(1008, 'Session required');
          return;
        }

        if (authenticatedUserId !== requestedUserId) {
          console.warn(`[WebSocket] Auth mismatch rejected: requested=${requestedUserId}, session=${authenticatedUserId}`);
          ws.close(1008, 'Authentication failed');
          return;
        }
      }

      const userId = requestedUserId;
      const client: ConnectedClient = { ws, userId, isAlive: true };
      
      if (!this.clients.has(userId)) {
        this.clients.set(userId, []);
      }
      this.clients.get(userId)!.push(client);

      console.log(`[WebSocket] Client connected: ${userId} (Total: ${this.getTotalClients()})`);

      ws.on('pong', () => {
        client.isAlive = true;
      });

      ws.on('message', (data) => {
        try {
          const message = JSON.parse(data.toString());
          this.handleClientMessage(userId, message);
        } catch (e) {
          console.error('[WebSocket] Invalid message format:', e);
        }
      });

      ws.on('close', () => {
        this.removeClient(userId, ws);
        console.log(`[WebSocket] Client disconnected: ${userId} (Total: ${this.getTotalClients()})`);
      });

      ws.on('error', (error) => {
        console.error(`[WebSocket] Error for ${userId}:`, error.message);
        this.removeClient(userId, ws);
      });

      ws.send(JSON.stringify({ type: 'connected', userId }));
    });

    this.pingInterval = setInterval(() => {
      this.clients.forEach((clients, userId) => {
        clients.forEach((client, index) => {
          if (!client.isAlive) {
            client.ws.terminate();
            clients.splice(index, 1);
            return;
          }
          client.isAlive = false;
          client.ws.ping();
        });
      });
    }, 30000);

    console.log('[WebSocket] Server initialized on /ws/messages');
  }

  private handleClientMessage(userId: string, message: any) {
    if (message.type === 'mark_read') {
      console.log(`[WebSocket] ${userId} marked conversation ${message.conversationId} as read`);
    }
  }

  private removeClient(userId: string, ws: WebSocket) {
    const userClients = this.clients.get(userId);
    if (userClients) {
      const index = userClients.findIndex(c => c.ws === ws);
      if (index !== -1) {
        userClients.splice(index, 1);
      }
      if (userClients.length === 0) {
        this.clients.delete(userId);
      }
    }
  }

  private getTotalClients(): number {
    let total = 0;
    this.clients.forEach(clients => total += clients.length);
    return total;
  }

  broadcastToUser(userId: string, event: MessageEvent) {
    const userClients = this.clients.get(userId);
    if (!userClients || userClients.length === 0) {
      return false;
    }

    const message = JSON.stringify(event);
    let sent = false;
    
    userClients.forEach(client => {
      if (client.ws.readyState === WebSocket.OPEN) {
        client.ws.send(message);
        sent = true;
      }
    });

    return sent;
  }

  notifyNewMessage(receiverId: string, message: any, senderInfo: any) {
    let senderName: string;
    
    if (message.senderRole === 'mechanic' && senderInfo.shopName) {
      senderName = `Mechanic: ${senderInfo.shopName}`;
    } else if (message.senderRole === 'mechanic') {
      senderName = `Mechanic: ${senderInfo.firstName || 'Shop'}`;
    } else {
      senderName = `${senderInfo.firstName || 'User'} ${senderInfo.lastName || ''}`.trim();
    }
    
    // Use 'new_message' type so frontend handles message cache updates correctly
    const event: MessageEvent = {
      type: 'new_message',
      payload: {
        id: message.id,
        conversationId: message.conversationId,
        senderId: message.senderId,
        senderName: senderName,
        senderRole: message.senderRole || 'customer',
        content: message.content,
        type: message.type || 'text',
        timestamp: new Date().toISOString(),
        sender: senderInfo,
        channel: message.channel || 'mechanic',
        imageUrl: message.imageUrl
      }
    };

    const delivered = this.broadcastToUser(receiverId, event);
    console.log(`[WebSocket] New message to ${receiverId}: ${delivered ? 'delivered' : 'offline'}`);
    return delivered;
  }

  notifyConversationUpdate(userId: string, conversationId: string, updateType: 'new_message' | 'read' | 'unread_cleared') {
    const event: MessageEvent = {
      type: 'conversation_update',
      payload: {
        conversationId,
        updateType,
        timestamp: new Date().toISOString()
      }
    };

    this.broadcastToUser(userId, event);
  }

  notifyNewNotification(userId: string, notification: any) {
    const event: MessageEvent = {
      type: 'new_notification',
      payload: {
        ...notification,
        timestamp: new Date().toISOString()
      }
    };

    const delivered = this.broadcastToUser(userId, event);
    console.log(`[WebSocket] New notification to ${userId}: ${delivered ? 'delivered' : 'offline'}`);
    return delivered;
  }

  notifyFollowRequest(userId: string, followRequest: any) {
    const event: MessageEvent = {
      type: 'new_notification',
      payload: {
        ...followRequest,
        type: 'followRequest:new',
        timestamp: new Date().toISOString()
      }
    };

    const delivered = this.broadcastToUser(userId, event);
    console.log(`[WebSocket] Follow request to ${userId}: ${delivered ? 'delivered' : 'offline'}`);
    return delivered;
  }

  isUserOnline(userId: string): boolean {
    const clients = this.clients.get(userId);
    return !!clients && clients.length > 0 && clients.some(c => c.ws.readyState === WebSocket.OPEN);
  }

  shutdown() {
    if (this.pingInterval) {
      clearInterval(this.pingInterval);
    }
    this.wss?.close();
  }
}

export const messageWss = new MessageWebSocketServer();
