// SSE (Server-Sent Events) Manager
// Centralized SSE client tracking and notification system
// Extracted to avoid circular dependencies between ai-service and prediction-orchestrator

// SSE clients tracking
const sseClients = new Map<string, Set<(data: string) => void>>();

export function addSSEClient(userId: string, sendFn: (data: string) => void) {
  if (!sseClients.has(userId)) {
    sseClients.set(userId, new Set());
  }
  sseClients.get(userId)!.add(sendFn);
}

export function removeSSEClient(userId: string, sendFn: (data: string) => void) {
  const clients = sseClients.get(userId);
  if (clients) {
    clients.delete(sendFn);
    if (clients.size === 0) {
      sseClients.delete(userId);
    }
  }
}

export function notifySSEClients(userId: string, event: string, data: any) {
  const clients = sseClients.get(userId);
  if (clients) {
    const message = `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
    const failedClients = new Set<(data: string) => void>();
    
    clients.forEach(send => {
      try {
        send(message);
      } catch (error) {
        console.error('Failed to send SSE message, removing client:', error);
        failedClients.add(send);
      }
    });
    
    // Remove clients that failed to receive the message
    failedClients.forEach(send => clients.delete(send));
    
    // Clean up empty client sets
    if (clients.size === 0) {
      sseClients.delete(userId);
    }
  }
}
