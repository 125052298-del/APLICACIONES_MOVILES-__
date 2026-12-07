import React, { useCallback, useState } from 'react';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import ChatScreen from '../../../screens/ChatScreen';
import RoleGuard from '../../../components/RoleGuard';
import { useAuth } from '../../../contexts/AuthContext';
import { getCourseChat, sendCourseChatMessage } from '../../../services/database';
import { USER_ROLE } from '../../../utils/roles';
import { goBackOrReplace } from '../../../utils/navigation';

function parseId(value) {
  const parsed = Number(Array.isArray(value) ? value[0] : value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : null;
}

export default function CourseChatRoute() {
  return (
    <RoleGuard allowedRoles={[USER_ROLE]}>
      <CourseChatContent />
    </RoleGuard>
  );
}

function CourseChatContent() {
  const db = useSQLiteContext();
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const { user } = useAuth();
  const courseId = parseId(id);
  const [conversation, setConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [body, setBody] = useState('');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const loadConversation = useCallback(async () => {
    setLoading(true);
    setFeedback(null);
    try {
      if (!courseId) throw new Error('El identificador del curso no es válido.');
      const result = await getCourseChat(db, user.id, courseId);
      setConversation(result.request);
      setMessages(result.messages);
    } catch (error) {
      setConversation(null);
      setMessages([]);
      setFeedback({ type: 'error', text: error.message });
    } finally {
      setLoading(false);
    }
  }, [db, courseId, user]);

  useFocusEffect(
    useCallback(() => {
      loadConversation();
    }, [loadConversation]),
  );

  async function submitMessage() {
    if (!user || !courseId) return;
    setBusy(true);
    setFeedback(null);
    try {
      await sendCourseChatMessage(db, user.id, courseId, body);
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
      request={conversation}
      messages={messages}
      currentUserId={user?.id}
      body={body}
      busy={busy}
      loading={loading}
      feedback={feedback}
      onBack={() => goBackOrReplace(router, courseId ? `/curso/${courseId}` : '/cursos')}
      onChangeBody={setBody}
      onSend={submitMessage}
    />
  );
}
