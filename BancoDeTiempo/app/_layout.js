import React from 'react';
import { Stack } from 'expo-router';
import { SQLiteProvider } from 'expo-sqlite';
import { AuthProvider } from '../contexts/AuthContext';
import { initializeDatabase } from '../services/database';

export default function RootLayout() {
  return (
    <SQLiteProvider databaseName="banco-de-tiempo.db" onInit={initializeDatabase}>
      <AuthProvider>
        <Stack screenOptions={{ headerShown: false }} />
      </AuthProvider>
    </SQLiteProvider>
  );
}
