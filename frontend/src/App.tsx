import { useMemo, useState } from 'react'
import { ThemeProvider, createTheme } from '@mui/material/styles'
import {
  AppBar,
  Box,
  Container,
  CssBaseline,
  Grid,
  IconButton,
  Toolbar,
  Typography
} from '@mui/material'
import LightModeIcon from '@mui/icons-material/LightMode'
import DarkModeIcon from '@mui/icons-material/DarkMode'
import FileUpload from './components/FileUpload'
import ChatWindow from './components/ChatWindow'

function App() {
  const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
  const [mode, setMode] = useState<'light' | 'dark'>(prefersDark ? 'dark' : 'light')

  const theme = useMemo(() => createTheme({
    palette: { mode }
  }), [mode])

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <AppBar position="static">
        <Toolbar>
          <Typography variant="h6" sx={{ flexGrow: 1 }}>
            Study Buddy
          </Typography>
          <IconButton color="inherit" onClick={() => setMode((m) => (m === 'light' ? 'dark' : 'light'))}>
            {mode === 'light' ? <DarkModeIcon /> : <LightModeIcon />}
          </IconButton>
        </Toolbar>
      </AppBar>

      <Container maxWidth="lg" sx={{ py: 2 }}>
        <Box sx={{ height: 'calc(100vh - 112px)' }}>
          <Grid container spacing={2} sx={{ height: '100%' }}>
            <Grid item xs={12} md={4} sx={{ height: { xs: 'auto', md: '100%' } }}>
              <Box sx={{ p: 2, border: 1, borderColor: 'divider', borderRadius: 1, height: { xs: 'auto', md: '100%' }, overflow: 'hidden' }}>
                <FileUpload />
              </Box>
            </Grid>
            <Grid item xs={12} md={8} sx={{ height: { xs: '70vh', md: '100%' } }}>
              <Box sx={{ p: 2, border: 1, borderColor: 'divider', borderRadius: 1, height: '100%', overflow: 'hidden' }}>
                <ChatWindow />
              </Box>
            </Grid>
          </Grid>
        </Box>
      </Container>
    </ThemeProvider>
  )
}

export default App
