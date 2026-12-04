// Judge0-compatible execution interface for Phase 2 asynchronous BullMQ workers.
// Isolated sandboxing and remote compilation will be connected behind this boundary.

export type JudgeStatusId =
  | 1 // In Queue
  | 2 // Processing
  | 3 // Accepted
  | 4 // Wrong Answer
  | 5 // Time Limit Exceeded
  | 6 // Compilation Error
  | 7 // Runtime Error (SIGSEGV)
  | 8 // Runtime Error (SIGXFSZ)
  | 9 // Runtime Error (SIGFPE)
  | 10 // Runtime Error (SIGABRT)
  | 11 // Runtime Error (NZEC)
  | 12 // Runtime Error (Other)
  | 13 // Internal Error
  | 14; // Exec Format Error

export interface JudgeSubmissionRequest {
  sourceCode: string;
  languageId: number;
  stdin?: string;
  expectedOutput?: string;
  cpuTimeLimitSec?: number;
  memoryLimitKb?: number;
}

export interface JudgeSubmissionResult {
  token: string;
  statusId: JudgeStatusId;
  statusDescription: string;
  stdout: string | null;
  stderr: string | null;
  compileOutput: string | null;
  timeSec: number | null;
  memoryKb: number | null;
}

export interface IJudgeService {
  submitExecution(request: JudgeSubmissionRequest): Promise<{ token: string }>;
  getExecutionResult(token: string): Promise<JudgeSubmissionResult>;
}
