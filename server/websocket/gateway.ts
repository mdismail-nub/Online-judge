// WebSocket-ready real-time event contract for Phase 2 live contest standings
// and asynchronous submission verdict streaming.

export type WebSocketChannel =
  | `submission:${string}`
  | `contest:${string}:standings`
  | `contest:${string}:announcements`;

export interface SubmissionStatusEvent {
  type: 'submission.status';
  submissionId: string;
  verdict: string;
  runtimeMs?: number;
  memoryKb?: number;
  timestamp: string;
}

export interface ContestStandingsUpdateEvent {
  type: 'contest.standings.updated';
  contestSlug: string;
  updatedAt: string;
}

export type RealtimeEvent = SubmissionStatusEvent | ContestStandingsUpdateEvent;

export interface IWebSocketGateway {
  publish(channel: WebSocketChannel, event: RealtimeEvent): Promise<void>;
}
