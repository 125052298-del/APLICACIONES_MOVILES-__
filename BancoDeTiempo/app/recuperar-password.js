import React from 'react';
import { useRouter } from 'expo-router';
import RecuperarPasswordScreen from '../screens/RecuperarPasswordScreen';

export default function RecoveryRoute() {
  const router = useRouter();
  return <RecuperarPasswordScreen onLogin={() => router.replace('/login')} />;
}
