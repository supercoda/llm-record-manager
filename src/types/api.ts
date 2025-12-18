import type {Record} from '@/types/database';

export type ApiResponse<T> = {
  success: true;
  data: T;
} | {
  success: false;
  error: string;
};

export type StreamEvent =
  | { type: 'prompt_created'; promptId: number }
  | { type: 'record'; record: Record }
  | { type: 'complete'; promptId: number }
  | { type: 'error'; error: string };

export type Records = {
    records: Record[]
}