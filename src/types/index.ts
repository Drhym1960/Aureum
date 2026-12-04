export type UserRole = 'client' | 'advisor';

export type OrderStatus = 'pending' | 'in_progress' | 'completed';

export type MessageType = 'text' | 'image' | 'order' | 'system' | 'reading';

export type MinuteBadge = 'special' | 'popular' | 'best_value';

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  role: UserRole;
  questionCredits: number;
  liveSeconds: number;
  createdAt: number;
  pushToken?: string;
  notificationsEnabled: boolean;
}

export interface ReadingService {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  description: string;
  details: string[];
  priceCents: number;
  slaHours: number;
}

export interface MinutePackage {
  id: string;
  name: string;
  minutes: number;
  bonusMinutes: number;
  priceCents: number;
  badge?: MinuteBadge;
}

export interface Order {
  id: string;
  clientId: string;
  clientName: string;
  clientEmail: string;
  serviceId: string;
  serviceName: string;
  question: string;
  imageUrls: string[];
  status: OrderStatus;
  amountCents: number;
  createdAt: number;
  dueAt: number;
  completedAt?: number;
  deliveryText?: string;
  paymentId?: string;
  usedCredit?: boolean;
}

export interface Thread {
  clientId: string;
  clientName: string;
  clientEmail: string;
  lastMessage?: string;
  lastMessageAt: number;
  unreadByAdvisor: number;
  unreadByClient: number;
  liveSessionActive: boolean;
  liveSessionId?: string;
}

export interface ChatMessage {
  id: string;
  clientId: string;
  senderId: string;
  senderRole: UserRole | 'system';
  type: MessageType;
  text?: string;
  imageUrls?: string[];
  orderId?: string;
  createdAt: number;
}

export type LiveSessionStatus = 'waiting' | 'active' | 'ended';

export interface LiveSession {
  id: string;
  clientId: string;
  status: LiveSessionStatus;
  startedAt?: number;
  endedAt?: number;
  secondsAtStart: number;
  secondsConsumed: number;
  requestedAt: number;
}

export type CheckoutKind = 'reading' | 'minutes' | 'credit';

export interface CheckoutDraft {
  kind: CheckoutKind;
  serviceId?: string;
  question?: string;
  localImageUris?: string[];
  packageId?: string;
}

export type Unsubscribe = () => void;
