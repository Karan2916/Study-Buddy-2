import axios, { AxiosInstance, AxiosProgressEvent } from 'axios'

const apiBaseURL = 'http://localhost:8000'

export const apiClient: AxiosInstance = axios.create({
  baseURL: apiBaseURL,
  headers: {
    'Accept': 'application/json'
  },
  timeout: 60000
})

export type UploadProgressHandler = (progressEvent: AxiosProgressEvent) => void

export const uploadFile = async (file: File, onUploadProgress?: UploadProgressHandler) => {
  const formData = new FormData()
  // Backend expects key `files`; we append a single file under the same key
  formData.append('files', file)
  return apiClient.post('/upload/', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress
  })
}

export const sendChat = async (prompt: string) => {
  const response = await apiClient.post('/chat/', { prompt })
  return response.data as { response: string }
}