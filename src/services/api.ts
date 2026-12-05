import type {
  ChatMessage,
  CheckoutDraft,
  LiveSession,
  Order,
  OrderStatus,
  Thread,
  Unsubscribe,
  UserProfile,
} from '@/types';

export interface DataApi {
  listenProfile(uid: string, cb: (user: UserProfile | null) => void): Unsubscribe;
  updateProfile(uid: string, patch: Partial<UserProfile>): Promise<void>;

  listenOrders(opts: {
    clientId?: string;
    cb: (orders: Order[]) => void;
  }): Unsubscribe;
  getOrder(id: string): Promise<Order | null>;
  placeReadingOrder(input: {
    client: UserProfile;
    serviceId: string;
    question: string;
    imageUrls: string[];
    usedCredit: boolean;
    paymentId?: string;
  }): Promise<Order>;
  updateOrderStatus(orderId: string, status: OrderStatus, deliveryText?: string): Promise<void>;

  listenThread(clientId: string, cb: (thread: Thread | null) => void): Unsubscribe;
  listenThreads(cb: (threads: Thread[]) => void): Unsubscribe;
  listenMessages(clientId: string, cb: (messages: ChatMessage[]) => void): Unsubscribe;
  sendMessage(input: {
    clientId: string;
    senderId: string;
    senderRole: UserProfile['role'];
    text?: string;
    imageUrls?: string[];
    type?: ChatMessage['type'];
  }): Promise<void>;
  markThreadRead(clientId: string, role: UserProfile['role']): Promise<void>;

  listenClients(cb: (clients: UserProfile[]) => void): Unsubscribe;

  listenLiveSession(clientId: string, cb: (session: LiveSession | null) => void): Unsubscribe;
  requestLiveSession(client: UserProfile): Promise<LiveSession>;
  joinLiveSession(sessionId: string): Promise<void>;
  tickLiveSession(sessionId: string, consumedSeconds: number): Promise<void>;
  endLiveSession(sessionId: string): Promise<void>;

  addQuestionCredits(uid: string, count: number): Promise<void>;
  addLiveSeconds(uid: string, seconds: number): Promise<void>;

  uploadImages(uid: string, localUris: string[], folder: string): Promise<string[]>;

  completeCheckout(draft: CheckoutDraft, client: UserProfile, paymentId?: string): Promise<{
    order?: Order;
    liveSeconds?: number;
    credits?: number;
  }>;
}
