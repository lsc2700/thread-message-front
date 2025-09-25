import axios from 'axios'
import chatInstance from '.'
import {
  FileUploadRequest,
  FileRecordRequest,
  FileRecordResponse,
  PresignedUrlResponse
} from '@dataTypes/fileUpload'

export async function getPresignedUrl(
  files: FileUploadRequest[]
): Promise<PresignedUrlResponse[]> {
  const response = await chatInstance.post('/file/api/files/presign', files)
  return response.data
}

export async function uploadFileToS3(
  file: File,
  presignedUrl: string,
  contentType: string
): Promise<void> {
  try {
    await axios.put(presignedUrl, file, {
      headers: {
        'Content-Type': contentType
      }
    })
  } catch (error) {
    console.error('S3 upload error details:', error)
    throw error
  }
}

export async function recordFileUpload(
  files: FileRecordRequest[]
): Promise<FileRecordResponse[]> {
  const response = await chatInstance.post('/file/api/files/record', files)
  return response.data
}
