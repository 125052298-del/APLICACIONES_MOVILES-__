import React, { useState } from 'react';
import { useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import AjustesPerfilScreen from '../screens/AjustesPerfilScreen';
import RoleGuard from '../components/RoleGuard';
import { useAuth } from '../contexts/AuthContext';
import { updateProfile } from '../services/database';
import { ADMIN_ROLE, USER_ROLE } from '../utils/roles';

export default function ProfileSettingsRoute() {
  return (
    <RoleGuard allowedRoles={[ADMIN_ROLE, USER_ROLE]}>
      <ProfileSettingsContent />
    </RoleGuard>
  );
}

function ProfileSettingsContent() {
  const db = useSQLiteContext();
  const router = useRouter();
  const { user, refreshUser, logout } = useAuth();
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState(null);

  async function saveChanges() {
    setBusy(true);
    setFeedback(null);
    try {
      const updatedUser = await updateProfile(db, user.id, {
        name,
        email,
        currentPassword,
        newPassword,
      });
      await refreshUser();
      setName(updatedUser.name);
      setEmail(updatedUser.email);
      setCurrentPassword('');
      setNewPassword('');
      setFeedback({ type: 'success', text: 'Los datos de tu cuenta se actualizaron.' });
    } catch (error) {
      setFeedback({ type: 'error', text: error.message });
    } finally {
      setBusy(false);
    }
  }

  async function signOut() {
    await logout();
    router.replace('/login');
  }

  return (
    <AjustesPerfilScreen
      name={name}
      email={email}
      currentPassword={currentPassword}
      newPassword={newPassword}
      busy={busy}
      feedback={feedback}
      onChangeName={setName}
      onChangeEmail={setEmail}
      onChangeCurrentPassword={setCurrentPassword}
      onChangeNewPassword={setNewPassword}
      onSubmit={saveChanges}
      onLogout={signOut}
      onBack={() => router.replace('/(tabs)/perfil')}
    />
  );
}
