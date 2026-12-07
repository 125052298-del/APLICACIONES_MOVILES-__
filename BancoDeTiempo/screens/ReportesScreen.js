import React from 'react';
import { Page, T, Card, Btn, Row, Heading, Chips, C, Input } from '../components/UI';

const MODULES = ['Intercambios', 'Cursos', 'Usuarios', 'Créditos', 'Denuncias'];

export default function ReportesScreen({
  module = MODULES[0],
  fromDate = '',
  toDate = '',
  rows = [],
  loading = false,
  feedback,
  onChangeModule,
  onChangeFromDate,
  onChangeToDate,
  onLoad,
  onExport,
  onBack,
}) {
  return (
    <Page>
      <Btn outline color={C.purple} onPress={onBack}>Volver al panel</Btn>
      <Heading right="ADMIN">Reportes locales</Heading>
      <T color={C.muted} style={{ marginBottom: 10 }}>
        Consulta SQLite por módulo y rango de fechas. La exportación genera CSV.
      </T>
      {feedback ? (
        <Card><T color={feedback.type === 'error' ? '#b42318' : C.green}>{feedback.text}</T></Card>
      ) : null}
      <Card>
        <T bold>Rango de fechas</T>
        <Row style={{ alignItems: 'flex-start' }}>
          <Input
            value={fromDate}
            onChangeText={onChangeFromDate}
            placeholder="Desde AAAA-MM-DD"
            accessibilityLabel="Fecha inicial"
            maxLength={10}
            style={{ flex: 1, marginRight: 8 }}
          />
          <Input
            value={toDate}
            onChangeText={onChangeToDate}
            placeholder="Hasta AAAA-MM-DD"
            accessibilityLabel="Fecha final"
            maxLength={10}
            style={{ flex: 1 }}
          />
        </Row>
        <T bold>Módulo</T>
        <Chips
          items={MODULES}
          selected={Math.max(0, MODULES.indexOf(module))}
          color={C.purple}
          onSelect={(index) => onChangeModule(MODULES[index])}
        />
        <Btn color={C.purple} onPress={onLoad} disabled={loading}>
          {loading ? 'Consultando...' : 'Consultar reporte'}
        </Btn>
      </Card>
      <Row style={{ marginBottom: 8 }}>
        <T bold size={17}>Registros</T>
        <T color={C.muted}>{rows.length}</T>
      </Row>
      {rows.length ? rows.map((row, index) => (
        <Card key={`${row.folio ?? row.id ?? index}-${index}`}>
          {Object.entries(row).map(([label, value]) => (
            <Row key={label} style={{ marginVertical: 2, alignItems: 'flex-start' }}>
              <T bold size={12} style={{ flex: 1 }}>{label}</T>
              <T size={12} color={C.muted} style={{ flex: 2, textAlign: 'right' }}>
                {String(value ?? '')}
              </T>
            </Row>
          ))}
        </Card>
      )) : !loading ? (
        <Card><T color={C.muted}>No hay registros para esos filtros.</T></Card>
      ) : null}
      <Btn onPress={onExport} disabled={loading || !rows.length}>
        Exportar o compartir CSV
      </Btn>
    </Page>
  );
}
