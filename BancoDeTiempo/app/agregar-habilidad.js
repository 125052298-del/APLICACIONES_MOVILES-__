import React, { useCallback, useState } from 'react';
import { useFocusEffect, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import AgregarHabilidadScreen from '../screens/AgregarHabilidadScreen';
import RoleGuard from '../components/RoleGuard';
import { useAuth } from '../contexts/AuthContext';
import { addUserSkill, deleteUserSkill, getUserSkills } from '../services/database';
import { USER_ROLE } from '../utils/roles';

export default function SkillsRoute() {
  return (
    <RoleGuard allowedRoles={[USER_ROLE]}>
      <SkillsContent />
    </RoleGuard>
  );
}

function SkillsContent() {
  const db = useSQLiteContext();
  const router = useRouter();
  const { user } = useAuth();
  const [skills, setSkills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const loadSkills = useCallback(async () => {
    setLoading(true);
    setFeedback(null);
    try {
      setSkills(await getUserSkills(db, user.id));
    } catch (error) {
      setFeedback({ type: 'error', text: `No se pudieron cargar las habilidades: ${error.message}` });
    } finally {
      setLoading(false);
    }
  }, [db, user]);

  useFocusEffect(
    useCallback(() => {
      loadSkills();
    }, [loadSkills]),
  );

  async function createSkill(name, level) {
    setBusy(true);
    setFeedback(null);
    try {
      await addUserSkill(db, user.id, name, level);
      await loadSkills();
      setFeedback({ type: 'success', text: 'Habilidad guardada en tu perfil.' });
      return true;
    } catch (error) {
      setFeedback({ type: 'error', text: error.message });
      return false;
    } finally {
      setBusy(false);
    }
  }

  async function removeSkill(skill) {
    setBusy(true);
    setFeedback(null);
    try {
      await deleteUserSkill(db, user.id, skill.id);
      await loadSkills();
      setFeedback({ type: 'success', text: 'Habilidad eliminada de tu perfil.' });
      return true;
    } catch (error) {
      setFeedback({ type: 'error', text: error.message });
      return false;
    } finally {
      setBusy(false);
    }
  }

  return (
    <AgregarHabilidadScreen
      skills={skills}
      loading={loading}
      busy={busy}
      feedback={feedback}
      onSubmit={createSkill}
      onDeleteSkill={removeSkill}
      onBack={() => router.replace('/(tabs)/perfil')}
    />
  );
}
