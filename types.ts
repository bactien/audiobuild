
export type UserPlan = 'PRO STUDIO' | 'ENTERPRISE' | 'ULTIMATE';

export interface VoicePreset {
  id: string;
  name: string;
  speed: number;
  stability: number;
  similarity: number;
  style: number;
  delay: number;
}

export interface QueueItem {
  id: string;
  text: string;
  voiceName: string;
  status: 'pending' | 'processing' | 'done' | 'error';
  audioData?: AudioBuffer;
  rawAudio?: Uint8Array;
  selected?: boolean;
  speed?: number;
  isDialogueSequence?: boolean; 
  dialogueLines?: DialogueLine[];
}

export interface DialogueLine {
  id: string;
  characterName: string;
  avatarColor: string;
  voice: string;
  text: string;
}

export interface CustomVoice {
  id: string;
  name: string;
  createdAt: number;
}

export interface LogEntry {
  id: string;
  timestamp: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error' | 'system';
}

export enum TLXVoice {
  GEMINI_FLASH_FAST = 'Gemini 3 Flash - Tốc độ cao',
  GEMINI_PRO_STUDIO = 'Gemini 3 Pro - Studio Quality',
  NAM_BAC_PRO = 'Nam Bắc Pro - Tin Tức VTV',
  NU_NAM_CUTE = 'Nữ Nam Cute - Review Phim',
  VIP_NGUYEN_NGOC_NGAN = 'VIP Nguyễn Ngọc Ngạn - Kể Chuyện',
  VIP_LAI_VAN_SAM = 'VIP MC Lại Văn Sâm',
  KID_BOY_ACTIVE = 'Kid Boy Active',
  KID_BABY_CUTE = 'Kid Baby Cute',
  VIP_NSUT_HA_PHUONG = 'VIP NSUT Hà Phương',
  NAM_BAC_2 = 'Nam Bắc 2',
  VIP_MC_HANH_PHUC = 'VIP MC Hạnh Phúc',
  NU_BAC_9 = 'Nữ Bắc 9',
  NU_BAC_2 = 'Nữ Bắc 2',
  REVIEW_SP_NAM_7 = 'Review SP Nam 7',
  MAI_TUAN_TAI_1 = 'Mai Tuấn Tài 1',
  NU_NAM_2 = 'Nữ Nam 2',
  NU_NAM_1 = 'Nữ Nam 1',
}

export interface AppConfig {
  plan: UserPlan;
  selectedVoice: string;
  mastering: {
    delay: number;
    stability: number;
    similarity: number;
    speed: number;
    style: number;
    speakerBoost: boolean;
  };
  customVoices: CustomVoice[];
  engine: 'TLX';
}

export type TabType = 'edit' | 'file' | 'subtitle' | 'dialogue' | 'logs';
