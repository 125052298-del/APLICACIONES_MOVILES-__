import React, { useCallback, useState } from 'react';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import ChatScreen from '../../screens/ChatScreen';
import RoleGuard from '../../components/RoleGuard';
import { useAuth } from '../../contexts/AuthContext';
import { getChatForRequest, sendChatMessage } from '../../services/database';
import { USER_ROLE } from '../../utils/roles';
import { goBackOrReplace } from '../../utils/navigation';

function parseId(value) {
  const parsed = Number(Array.isArray(value) ? value[0] : value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : null;
}

export default function ChatRoute() {
  return (
    <RoleGuard allowedRoles={[USER_ROLE]}>
      <ChatContent />
    </RoleGuard>
  );
}

function ChatContent() {
  const db = useSQLiteContext();
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const { user } = useAuth();
  const requestId = parseId(id);
  const [request, setRequest] = useState(null);
  const [messages, setMessages] = useState([]);
  const [body, setBody] = useState('');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const loadConversation = useCallback(async () => {
    setLoading(true);
    setFeedback(null);
    try {
      if (!requestId) throw new Error('El identificador del intercambio no es válido.');
      const conversation = await getChatForRequest(db, user.id, requestId);
      setRequest(conversation.request);
      setMessages(conversation.messages);
    } catch (error) {
      setRequest(null);
      setMessages([]);
      setFeedback({ type: 'error', text: error.message });
    } finally {
      setLoading(false);
    }
  }, [db, requestId, user]);

  useFocusEffect(
    useCallback(() => {
      loadConversation();
    }, [loadConversation]),
  );

  async function submitMessage() {
    if (!user || !requestId) return;
    setBusy(true);
    setFeedback(null);
    try {
      await sendChatMessage(db, user.id, requestId, body);
      setBody('');
      await loadConversation();
      setFeedback({ type: 'success', text: 'Mensaje enviado.' });
    } catch (error) {
      setFeedback({ type: 'error', text: error.message });
    } finally {
      setBusy(false);
    }
  }

  return (
    <ChatScreen
      request={request}
      messages={messages}
      currentUserId={user?.id}
      body={body}
      busy={busy}
      loading={loading}
      feedback={feedback}
      onBack={() => goBackOrReplace(router, '/(tabs)/intercambios')}
      onChangeBody={setBody}
      onSend={submitMessage}
    />
  );
}
