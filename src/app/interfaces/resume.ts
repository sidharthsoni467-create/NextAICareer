export interface Resume {
  id: string;
  name: string;
  fileName: string;
  targetJobTitle?: string;
  lastModified: Date;
  created: Date;
  isPrimary: boolean;
  fileSize?: number;
  fileType?: string;
}

export interface ResumeSlots {
  used: number;
  total: number;
}