export interface FileModel {
  fileKey: number; // Map to FileKey
  name: string; // Map to FileName
  type: string; // Map to FileType
  size: number;
  version: number;
  uploadedBy: string; // Map to Uploader.Email
  timestamp: string; // Map to UploadedAt
  projectKey: number;
  filePath: string;
  isCurrent: boolean;
}