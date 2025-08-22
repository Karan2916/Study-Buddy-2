import { useEffect, useMemo, useRef, useState } from 'react'
import {
  Avatar,
  Box,
  IconButton,
  Stack,
  TextField,
  Typography,
  Paper
} from '@mui/material'
import SendIcon from '@mui/icons-material/Send'
import PersonIcon from '@mui/icons-material/Person'
import SmartToyIcon from '@mui/icons-material/SmartToy'
import { sendChat } from '../api'

interface Message {
  id: string
  role: 'user' | 'bot'
  text: string
}

const TypingIndicator = () => {
  return (
    <Stack direction="row" spacing={0.5} alignItems="center">
      {[0, 1, 2].map((i) => (
        <Box
          key={i}
          sx={{
            width: 6,
            height: 6,
            borderRadius: '50%',
            bgcolor: 'text.secondary',
            animation: 'typing 1.4s infinite',
            animationDelay: `${i * 0.2}s`
          }}
        />
      ))}
      <style>{`
        @keyframes typing {
          0% { opacity: 0.2; transform: translateY(0); }
          20% { opacity: 1; transform: translateY(-2px); }
          40% { opacity: 0.2; transform: translateY(0); }
          100% { opacity: 0.2; transform: translateY(0); }
        }
      `}</style>
    </Stack>
  )
}

const ChatWindow = () => {
  const [messages, setMessages] = useState<Message[]>([
    { id: 'welcome', role: 'bot', text: 'Hi! I\'m your Study Buddy. Upload course PDFs on the left and ask me anything about them.' }
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const scrollRef = useRef<HTMLDivElement | null>(null)

  const canSend = useMemo(() => input.trim().length > 0 && !loading, [input, loading])

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages, loading])

  const handleSend = async () => {
    const text = input.trim()
    if (!text) return

    const userMessage: Message = { id: `${Date.now()}-user`, role: 'user', text }
    setMessages((prev) => [...prev, userMessage])
    setInput('')
    setLoading(true)

    try {
      const { response } = await sendChat(text)
      const botMessage: Message = { id: `${Date.now()}-bot`, role: 'bot', text: response }
      setMessages((prev) => [...prev, botMessage])
    } catch (e) {
      const botMessage: Message = { id: `${Date.now()}-bot`, role: 'bot', text: 'Sorry, I ran into an error. Please try again.' }
      setMessages((prev) => [...prev, botMessage])
    } finally {
      setLoading(false)
    }
  }

  const handleKeyDown: React.KeyboardEventHandler<HTMLInputElement> = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      if (canSend) handleSend()
    }
  }

  return (
    <Stack sx={{ height: '100%' }}>
      <Box ref={scrollRef} sx={{ flex: 1, overflowY: 'auto', p: 2 }}>
        <Stack spacing={2}>
          {messages.map((m) => (
            <Stack key={m.id} direction="row" spacing={1} justifyContent={m.role === 'user' ? 'flex-end' : 'flex-start'}>
              {m.role === 'bot' && (
                <Avatar sx={{ bgcolor: 'secondary.main', width: 28, height: 28 }}>
                  <SmartToyIcon fontSize="small" />
                </Avatar>
              )}
              <Paper
                elevation={1}
                sx={{
                  p: 1.2,
                  maxWidth: '70%',
                  bgcolor: m.role === 'user' ? 'primary.main' : 'background.paper',
                  color: m.role === 'user' ? 'primary.contrastText' : 'text.primary'
                }}
              >
                <Typography variant="body2" whiteSpace="pre-wrap">
                  {m.text}
                </Typography>
              </Paper>
              {m.role === 'user' && (
                <Avatar sx={{ bgcolor: 'primary.dark', width: 28, height: 28 }}>
                  <PersonIcon fontSize="small" />
                </Avatar>
              )}
            </Stack>
          ))}

          {loading && (
            <Stack direction="row" spacing={1} alignItems="center">
              <Avatar sx={{ bgcolor: 'secondary.main', width: 28, height: 28 }}>
                <SmartToyIcon fontSize="small" />
              </Avatar>
              <Paper sx={{ p: 1.2 }}>
                <TypingIndicator />
              </Paper>
            </Stack>
          )}
        </Stack>
      </Box>

      <Box sx={{ p: 1, borderTop: 1, borderColor: 'divider' }}>
        <Stack direction="row" spacing={1}>
          <TextField
            fullWidth
            placeholder="Ask a question..."
            size="small"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
          />
          <IconButton color="primary" onClick={handleSend} disabled={!canSend}>
            <SendIcon />
          </IconButton>
        </Stack>
      </Box>
    </Stack>
  )
}

export default ChatWindow