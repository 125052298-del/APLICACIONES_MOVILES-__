import React, { useMemo, useState } from 'react';
import { Page, T, Card, GradientCard, Btn, Row, Chips, Heading, C } from '../components/UI';

export default function MonederoScreen({
  balance,
  transactions = [],
  loading = false,
  feedback,
  onBack,
}) {
  const [filter, setFilter] = useState(0);
  const visibleTransactions = useMemo(() => transactions.filter((item) => {
    if (filter === 1) return item.amount > 0;
    if (filter === 2) return item.amount < 0;
    return true;
  }), [filter, transactions]);

  return (
    <Page>
      <Btn outline color={C.blue} onPress={onBack}>Volver al perfil</Btn>
      <Heading right="Actividad">Mi monedero</Heading>
      {feedback ? (
        <Card><T color="#b42318">{feedback}</T></Card>
      ) : null}
      {balance ? (
        <GradientCard colors={['#087f75', '#1cbb91']}>
          <Row>
            <T size={32} bold color="white">{balance.available} créditos</T>
            <T color="#e5fff7" style={{ textAlign: 'right' }}>
              En reserva {balance.reserved}
            </T>
          </Row>
          <T color="white" bold style={{ marginTop: 8 }}>
            Total ganado: {balance.totalEarned} créditos
          </T>
        </GradientCard>
      ) : null}
      <Chips
        items={['Todos', '+ Abonos', '- Cargos']}
        selected={filter}
        onSelect={setFilter}
        color="#101b35"
      />
      {loading ? (
        <Card><T color={C.muted}>Cargando movimientos...</T></Card>
      ) : visibleTransactions.length ? visibleTransactions.map((transaction) => (
        <Card key={transaction.id}>
          <Row>
            <T bold size={14} style={{ flex: 1 }}>{transaction.serviceTitle}</T>
            <T
              bold
              color={transaction.amount > 0 ? C.green : transaction.amount < 0 ? '#e6a000' : C.muted}
            >
              {transaction.amount > 0 ? '+' : ''}{transaction.amount}
            </T>
          </Row>
          <T color={C.muted} size={12} style={{ marginTop: 4 }}>
            {transaction.label} · {transaction.counterpart}
          </T>
          <T color={C.muted} size={11} style={{ marginTop: 3 }}>
            {new Date(transaction.createdAt).toLocaleString()}
          </T>
        </Card>
      )) : !loading ? (
        <Card>
          <T color={C.muted}>
            {transactions.length
              ? 'No hay movimientos para este filtro.'
              : 'Todavía no tienes movimientos.'}
          </T>
        </Card>
      ) : null}
      <T color={C.muted} size={12} style={{ textAlign: 'center' }}>
        Aquí aparecen los cursos que tomas y tus intercambios de servicios.
      </T>
    </Page>
  );
}
