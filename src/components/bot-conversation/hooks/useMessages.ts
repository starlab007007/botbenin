
import { useState, useEffect } from "react";
import { getChatHistory } from "@/services/chat";
import { Bot, BotSession, Message } from '../types';

// Helper to map raw Supabase message to our Message type
function mapRawToMessage(raw: any): Message {
  return {
    id: String(raw.id),
    message_content: String(raw.message_content),
    created_at: String(raw.created_at),
    message_type: String(raw.message_type),
  };
}

export const useMessages = (
  selectedBot: Bot | null,
  selectedSession: BotSession | null
): {
  messages: Message[];
  loadingMessages: boolean;
} => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [loadingMessages, setLoadingMessages] = useState(false);

  useEffect(() => {
    if (!selectedSession || !selectedBot) return;
    setLoadingMessages(true);

    const fetchMessages = async () => {
      const data = await getChatHistory(selectedBot.id, selectedSession.session_token).then(rows => rows.map((row: any) => ({...row, id:row.message_id ?? row.id, created_at:row.message_timestamp ?? row.created_at}))).catch(() => null);
      const error = data === null;
      if (error) {
        console.error("[BotConversationControl] Erreur récupération messages session :", error);
        setMessages([]);
      } else if (Array.isArray(data)) {
        setMessages(data.map(mapRawToMessage));
      } else {
        setMessages([]);
      }
      setLoadingMessages(false);
    };

    fetchMessages();
  }, [selectedSession, selectedBot]);

  return { messages, loadingMessages };
};
