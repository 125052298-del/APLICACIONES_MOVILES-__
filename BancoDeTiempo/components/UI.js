import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TextInput,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
export const C = {
  blue: '#213f91',
  green: '#0db889',
  bg: '#f6f9fc',
  border: '#e4e9f2',
  muted: '#778393',
  purple: '#625cf0',
};

const COMMENT_AUTHOR_COLORS = [
  '#213f91', '#087f75', '#b54708', '#9b2c7d',
  '#2f6f3e', '#c0392b', '#5264ae', '#8a5a00',
  '#176b87', '#6b3fa0', '#a33a55', '#3f6212',
];

export function getCommentAuthorColor(authorId, authorName = '') {
  const numericId = Number(authorId);
  if (Number.isInteger(numericId) && numericId > 0) {
    return COMMENT_AUTHOR_COLORS[(numericId - 1) % COMMENT_AUTHOR_COLORS.length];
  }
  const hash = [...String(authorName)].reduce(
    (total, character) => total + character.charCodeAt(0),
    0,
  );
  return COMMENT_AUTHOR_COLORS[hash % COMMENT_AUTHOR_COLORS.length];
}

export function Page({ children, admin = false, tab, onNavigate }) {
  return (
    <LinearGradient
      colors={['#edf4ff', '#effbf7', '#f5f0ff']}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={s.page}
    >
      <ScrollView contentContainerStyle={s.content}>{children}</ScrollView>
      {tab && <Nav admin={admin} selected={tab} onNavigate={onNavigate} />}
    </LinearGradient>
  );
}

export function T({ children, size = 15, bold = false, color = '#172033', style }) {
  return (
    <Text style={[{ fontSize: size, fontWeight: bold ? '800' : '400', color }, style]}>
      {children}
    </Text>
  );
}

export function Card({ children, style }) {
  return <View style={[s.card, style]}>{children}</View>;
}

export function GradientCard({
  children,
  colors = ['#213f91', '#426ac0'],
  style,
}) {
  return (
    <LinearGradient
      colors={colors}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[s.card, s.gradientCard, style]}
    >
      {children}
    </LinearGradient>
  );
}

export function Btn({
  children,
  outline = false,
  gradient = false,
  color = C.green,
  style,
  onPress,
  disabled = false,
}) {
  const gradientColors = color === C.green
    ? ['#087f75', C.green]
    : color === C.purple
      ? ['#4d45c3', '#817cf6']
      : [color, '#426ac0'];
  return (
    <TouchableOpacity
      activeOpacity={0.75}
      onPress={onPress}
      disabled={disabled}
      style={[
        s.btn,
        {
          backgroundColor: outline ? 'white' : gradient ? 'transparent' : color,
          borderColor: color,
          borderWidth: outline ? 1.5 : 0,
        },
        gradient && !outline && { overflow: 'hidden' },
        disabled && { opacity: 0.55 },
        style,
      ]}
    >
      {gradient && !outline ? (
        <LinearGradient
          colors={gradientColors}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={StyleSheet.absoluteFill}
        />
      ) : null}
      <T bold color={outline ? color : 'white'}>
        {children}
      </T>
    </TouchableOpacity>
  );
}

export function Row({ children, style }) {
  return (
    <View
      style={[
        { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
        style,
      ]}
    >
      {children}
    </View>
  );
}

export function Search({
  placeholder = 'Buscar cursos, tutores...',
  value,
  onChangeText,
}) {
  return (
    <View style={s.search}>
      <Ionicons name="search" size={19} color="#455468" />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#9aa4b0"
        style={{ flex: 1, marginLeft: 10, fontSize: 14 }}
      />
    </View>
  );
}

export function Chips({ items, selected = 0, color = C.green, onSelect }) {
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginVertical: 12 }}>
      {items.map((item, index) => (
        <TouchableOpacity
          key={index}
          activeOpacity={0.75}
          onPress={() => onSelect && onSelect(index)}
          style={[
            s.chip,
            { backgroundColor: index === selected ? color : 'white' },
          ]}
        >
          <T size={12} bold color={index === selected ? 'white' : '#627083'}>
            {item}
          </T>
        </TouchableOpacity>
      ))}
    </View>
  );
}

export function Nav({
  selected,
  admin = false,
  onNavigate,
  tabs: customTabs,
  bottomInset = 0,
}) {
  const defaultTabs = admin
    ? [
        ['Panel', 'grid-outline'],
        ['Catálogo', 'book-outline'],
        ['Usuarios', 'people-outline'],
        ['Perfil', 'person-outline'],
      ]
    : [
        ['Inicio', 'home-outline'],
        ['Catálogo', 'grid-outline'],
        ['Publicar', 'add-circle-outline'],
        ['Intercambios', 'swap-horizontal-outline'],
        ['Perfil', 'person-outline'],
      ];
  const tabs = customTabs || defaultTabs;

  return (
    <View style={[s.nav, { paddingBottom: Math.max(12, bottomInset) }]}>
      {tabs.map(([label, icon]) => (
        <TouchableOpacity
          key={label}
          accessibilityRole="button"
          accessibilityState={{ selected: selected === label }}
          onPress={() => onNavigate && onNavigate(label)}
          style={{ alignItems: 'center', flex: 1 }}
        >
          <Ionicons
            name={icon}
            size={22}
            color={selected === label ? (admin ? C.purple : C.green) : '#9aa7b5'}
          />
          <T
            size={10}
            bold={selected === label}
            color={selected === label ? (admin ? C.purple : C.green) : '#9aa7b5'}
          >
            {label}
          </T>
        </TouchableOpacity>
      ))}
    </View>
  );
}

export function Photo({ uri, height = 140 }) {
  return (
    <Image
      source={{ uri }}
      style={{ width: '100%', height, borderRadius: 12, backgroundColor: '#dce6ee' }}
      resizeMode="cover"
    />
  );
}

export function Service({ item, onPress, actionLabel = 'Ver detalles', disabled = false }) {
  const [imageError, setImageError] = useState(false);
  const imageUrl = item.imageUrl || item.image;
  return (
    <Card style={{ padding: 10, marginBottom: 12 }}>
      <TouchableOpacity
        accessibilityRole={onPress ? 'button' : undefined}
        accessibilityLabel={onPress ? `Ver detalles de ${item.title}` : undefined}
        onPress={onPress}
        disabled={!onPress || disabled}
        activeOpacity={0.75}
      >
        {imageUrl && !imageError ? (
          <Image
            source={{ uri: imageUrl }}
            accessibilityLabel={`Imagen de ${item.title}`}
            onError={() => setImageError(true)}
            resizeMode="cover"
            style={{
              width: '100%',
              height: 150,
              borderRadius: 12,
              backgroundColor: '#e8eef5',
              marginBottom: 10,
            }}
          />
        ) : (
          <View
            style={{
              height: 110,
              borderRadius: 12,
              backgroundColor: '#eaf0fb',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: 10,
            }}
          >
            <Ionicons name="briefcase-outline" size={38} color={C.blue} />
          </View>
        )}
        <T size={11} color={C.green} bold style={{ marginTop: 9 }}>
          {item.category}
        </T>
        <Row>
          <T bold size={16} style={{ flex: 1 }}>
            {item.title}
          </T>
          {item.rating && <T size={12}>☆ {item.rating}</T>}
        </Row>
        <T size={12} color={C.muted}>
          {item.tutor}
        </T>
        {item.description ? (
          <T size={13} color={C.muted} style={{ marginTop: 8 }}>
            {item.description}
          </T>
        ) : null}
      </TouchableOpacity>
      <Row style={{ marginTop: 8 }}>
        <T size={12} color={C.green}>
          {item.hours} h · {item.modality}
        </T>
        {onPress && (
          <TouchableOpacity
            onPress={onPress}
            accessibilityRole="button"
            disabled={disabled}
            style={disabled ? { opacity: 0.5 } : undefined}
          >
            <T bold size={12} color={C.blue}>
              {actionLabel}
            </T>
          </TouchableOpacity>
        )}
      </Row>
    </Card>
  );
}

export function Heading({ children, back = false, right }) {
  return (
    <Row style={{ marginBottom: 16 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        {back && <Ionicons name="arrow-back" size={22} />}
        <T size={22} bold>
          {children}
        </T>
      </View>
      {right && (
        <T size={12} bold color={C.green}>
          {right}
        </T>
      )}
    </Row>
  );
}

export function Field({ label, value, multiline = false }) {
  return (
    <View style={{ marginBottom: 14 }}>
      <T bold size={13} style={{ marginBottom: 7 }}>
        {label}
      </T>
      <View style={[s.field, { minHeight: multiline ? 72 : 46 }]}>
        <T color="#697587" size={14}>
          {value}
        </T>
      </View>
    </View>
  );
}

export function Input({ multiline = false, style, ...props }) {
  return (
    <TextInput
      {...props}
      multiline={multiline}
      placeholderTextColor="#9aa4b0"
      style={[
        s.input,
        multiline && { minHeight: 88, textAlignVertical: 'top' },
        style,
      ]}
    />
  );
}

export function Stat({ value, label }) {
  return (
    <View style={{ alignItems: 'center', flex: 1 }}>
      <T bold size={22} color="white">
        {value}
      </T>
      <T color="white" size={11}>
        {label}
      </T>
    </View>
  );
}

const s = StyleSheet.create({
  page: { flex: 1, backgroundColor: C.bg },
  content: { paddingHorizontal: 18, paddingTop: 42, paddingBottom: 30 },
  card: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e7ebf1',
    marginBottom: 12,
  },
  gradientCard: {
    backgroundColor: 'transparent',
    borderColor: 'rgba(255,255,255,0.28)',
  },
  btn: {
    padding: 13,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 6,
  },
  search: {
    backgroundColor: 'white',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e7ebf1',
    paddingHorizontal: 13,
    flexDirection: 'row',
    alignItems: 'center',
    height: 45,
    marginVertical: 8,
  },
  chip: {
    borderRadius: 22,
    paddingHorizontal: 15,
    paddingVertical: 9,
    borderWidth: 1,
    borderColor: '#e7ebf1',
  },
  nav: {
    backgroundColor: 'white',
    borderTopWidth: 1,
    borderColor: '#e8edf1',
    paddingTop: 10,
    paddingBottom: 12,
    flexDirection: 'row',
  },
  field: {
    backgroundColor: 'white',
    borderRadius: 11,
    borderWidth: 1,
    borderColor: '#e3e8ef',
    padding: 12,
    justifyContent: 'center',
  },
  input: {
    minHeight: 46,
    marginBottom: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: 'white',
    borderRadius: 11,
    borderWidth: 1,
    borderColor: '#e3e8ef',
    color: '#172033',
    fontSize: 14,
  },
});
