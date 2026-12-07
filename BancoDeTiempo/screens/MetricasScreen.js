import React from 'react';
import { View } from 'react-native';
import { Page, T, Card, Row, Btn, C } from '../components/UI';

export default function MetricasScreen({ metrics, loading = false, feedback, onBack }) {
  const demand = metrics?.demand ?? [];
  const maxDemand = Math.max(1, ...demand.map((item) => item.requestCount));

  return (
    <Page>
      <Btn outline color={C.purple} onPress={onBack}>Volver al panel</Btn>
      <T color={C.purple} bold size={12}>PANEL ADMIN · DATOS LOCALES</T>
      <T size={24} bold>Métricas de la comunidad</T>
      {feedback ? <Card><T color="#b42318">{feedback}</T></Card> : null}
      {loading ? (
        <Card><T color={C.muted}>Calculando métricas...</T></Card>
      ) : metrics ? (
        <>
          <Card>
            <Row>
              <Metric value={metrics.summary.activeUsers} label="Usuarios activos" />
              <Metric value={metrics.summary.activeServices} label="Servicios activos" />
            </Row>
            <Row style={{ marginTop: 16 }}>
              <Metric value={metrics.summary.activeCourses} label="Cursos activos" />
              <Metric value={metrics.summary.totalRequests} label="Solicitudes" />
            </Row>
          </Card>
          <Card>
            <T bold size={17}>Intercambios completados</T>
            <T size={29} bold color={C.purple} style={{ marginTop: 6 }}>
              {metrics.summary.completedRequests}
            </T>
            <T color={C.muted}>
              {metrics.summary.exchangedHours} horas de servicio intercambiadas
            </T>
          </Card>
          <Card>
            <T bold size={17}>Inscripciones a cursos</T>
            <Row style={{ marginTop: 8 }}>
              <T color={C.purple}>Inscripciones: {metrics.summary.totalEnrollments}</T>
              <T bold color={C.purple}>{metrics.summary.enrolledHours} horas</T>
            </Row>
            <T color={C.muted} size={12}>
              Horas cobradas a estudiantes desde que se inscribieron.
            </T>
          </Card>
          <Card>
            <T bold size={17}>Solicitudes por categoría</T>
            {demand.length ? demand.map((item) => (
              <View key={item.category} style={{ marginTop: 12 }}>
                <Row>
                  <T>{item.category}</T>
                  <T bold color={C.purple}>{item.requestCount}</T>
                </Row>
                <View style={{ height: 8, backgroundColor: '#eceefb', borderRadius: 4, marginTop: 5 }}>
                  <View
                    style={{
                      width: `${Math.max(3, (item.requestCount / maxDemand) * 100)}%`,
                      height: 8,
                      backgroundColor: C.purple,
                      borderRadius: 4,
                    }}
                  />
                </View>
              </View>
            )) : <T color={C.muted}>No hay categorías registradas.</T>}
          </Card>
        </>
      ) : !feedback ? (
        <Card><T color={C.muted}>No hay métricas disponibles.</T></Card>
      ) : null}
    </Page>
  );
}

function Metric({ value, label }) {
  return (
    <View style={{ flex: 1, alignItems: 'center' }}>
      <T size={26} bold color={C.purple}>{value ?? 0}</T>
      <T size={12} color={C.muted}>{label}</T>
    </View>
  );
}
