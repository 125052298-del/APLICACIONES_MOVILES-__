import React, { useCallback, useState } from 'react';
import { useFocusEffect, useRouter } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import CategoriasScreen from '../screens/CategoriasScreen';
import { goBackOrReplace } from '../utils/navigation';
import { getCourseCategories } from '../services/database';

export default function CategoriasRoute() {
  const db = useSQLiteContext();
  const router = useRouter();
  const [categories, setCategories] = useState([]);
  const [error, setError] = useState('');

  useFocusEffect(
    useCallback(() => {
      getCourseCategories(db)
        .then(setCategories)
        .catch((loadError) => setError(`No se pudieron cargar las categorías: ${loadError.message}`));
    }, [db]),
  );

  function selectCategory(category) {
    router.push({ pathname: '/cursos', params: { categoryId: String(category.id) } });
  }

  return (
    <CategoriasScreen
      categories={categories}
      error={error}
      onBack={() => goBackOrReplace(router, '/cursos')}
      onSelect={selectCategory}
      onBrowseCourses={() => router.push('/cursos')}
    />
  );
}
