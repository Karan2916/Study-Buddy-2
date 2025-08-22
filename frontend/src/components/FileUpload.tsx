import { useRef, useState } from 'react'
import {
  Box,
  Button,
  Chip,
  LinearProgress,
  List,
  ListItem,
  ListItemText,
  Snackbar,
  Stack,
  Typography,
  Alert
} from '@mui/material'
import UploadFileIcon from '@mui/icons-material/UploadFile'
import { uploadFile } from '../api'

interface TrackedFile {
  id: string
  name: string
  status: 'idle' | 'uploading' | 'processing' | 'indexed' | 'error'
  progress: number
}

const FileUpload = () => {
  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const [files, setFiles] = useState<TrackedFile[]>([])
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity: 'success' | 'error' }>({ open: false, message: '', severity: 'success' })

  const handleOpenFileDialog = () => {
    fileInputRef.current?.click()
  }

  const handleFilesSelected = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(event.target.files || [])
    if (selected.length === 0) return

    // Add to UI list immediately
    const nextFiles: TrackedFile[] = selected.map((f) => ({
      id: `${f.name}-${f.size}-${f.lastModified}-${Math.random().toString(36).slice(2)}`,
      name: f.name,
      status: 'uploading',
      progress: 0
    }))
    setFiles((prev) => [...nextFiles, ...prev])

    try {
      // Upload sequentially to track per-file progress cleanly
      for (let i = 0; i < selected.length; i++) {
        const currentFile = selected[i]
        const currentId = nextFiles[i].id
        await uploadFile(currentFile, (e) => {
          const percent = e.total ? Math.round((e.loaded * 100) / e.total) : 0
          setFiles((prev) => prev.map((tf) => (tf.id === currentId ? { ...tf, progress: percent, status: 'uploading' } : tf)))
        })
        // After upload, mark as processing -> indexed (simulate immediate indexing on success)
        setFiles((prev) => prev.map((tf) => (tf.id === currentId ? { ...tf, status: 'indexed', progress: 100 } : tf)))
      }
      setSnackbar({ open: true, message: 'Files indexed successfully!', severity: 'success' })
    } catch (err) {
      setFiles((prev) => prev.map((tf) => (nextFiles.some((nf) => nf.id === tf.id) ? { ...tf, status: 'error' } : tf)))
      setSnackbar({ open: true, message: 'Failed to upload one or more files.', severity: 'error' })
    } finally {
      // Reset input value so selecting the same files again triggers change
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  return (
    <Box>
      <Stack direction="row" alignItems="center" justifyContent="space-between" mb={2}>
        <Typography variant="h6">Course Materials</Typography>
        <Button variant="contained" startIcon={<UploadFileIcon />} onClick={handleOpenFileDialog}>
          Upload Documents
        </Button>
        <input
          ref={fileInputRef}
          type="file"
          accept="application/pdf"
          multiple
          hidden
          onChange={handleFilesSelected}
        />
      </Stack>

      <List dense>
        {files.map((file) => (
          <ListItem key={file.id} sx={{ flexDirection: 'column', alignItems: 'stretch' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
              <ListItemText primary={file.name} />
              {file.status === 'indexed' && <Chip label="Indexed" color="success" size="small" />}
              {file.status === 'uploading' && <Chip label="Processing" color="primary" size="small" />}
              {file.status === 'error' && <Chip label="Error" color="error" size="small" />}
            </Box>
            {(file.status === 'uploading') && (
              <Box sx={{ width: '100%', mt: 1 }}>
                <LinearProgress variant={file.progress > 0 ? 'determinate' : 'indeterminate'} value={file.progress} />
              </Box>
            )}
          </ListItem>
        ))}
      </List>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar((s) => ({ ...s, open: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert onClose={() => setSnackbar((s) => ({ ...s, open: false }))} severity={snackbar.severity} sx={{ width: '100%' }}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  )
}

export default FileUpload