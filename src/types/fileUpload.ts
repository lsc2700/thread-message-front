export interface FileUploadRequest {
  chatRoomId: string
  userId: number
  filename: string
  contentType: string
}

export interface PresignedUrlResponse {
  s3Key: string
  presignedUrl: string
  requiredHeaders: {
    'Content-Type': string
  }
}

export interface FileRecordRequest extends FileUploadRequest {
  s3Key: string
}

export interface FileRecordResponse {
  id: number
  chatRoomId: string
  userId: string
  originalFilename: string
  s3Key: string
  contentType: string
  createdAt: string
}