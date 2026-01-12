
import type { FileLoader, UploadAdapter } from "@ckeditor/ckeditor5-upload"
import { uploadFile } from "../libs/api/fileApi"

export const uploadImageToS3 = async (file: File): Promise<string | null> => {
  const uploadedFile = await uploadFile(file);
  return uploadedFile.fileUrl || null
}

export class CustomUploadAdapter implements UploadAdapter {
  private loader: FileLoader
  private onFileUpload: (file: File) => Promise<string | null>

  constructor(loader: FileLoader, onFileUpload: (file: File) => Promise<string | null>) {
    this.loader = loader
    this.onFileUpload = onFileUpload
  }

  upload() {
    return this.loader.file
      .then(async (file: File | null) => {
        if (!file) {
          throw new Error("File not found")
        }
        // Upload file to S3 and get the URL from the callback
        console.log("Uploading file:", file.name)
        const uploadedUrl = await this.onFileUpload(file)
        if (!uploadedUrl) {
          throw new Error("File upload failed")
        }
        return {
          default: uploadedUrl,
        }
      })
      .catch((error: Error) => {
        console.error("Upload failed:", error)
        return Promise.reject(error)
      })
  }

  abort(): void {
    console.log("Upload aborted.")
  }
}
