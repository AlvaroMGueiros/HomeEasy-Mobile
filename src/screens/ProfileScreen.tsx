import { AppIcon } from '../components/ui/AppIcon';
import { NavigationProp, useFocusEffect, useNavigation } from '@react-navigation/native';
import { useCallback, useState } from 'react';
import { Alert, Pressable, StyleSheet, View } from 'react-native';

import { AppText as Text } from '../components/ui/AppText';
import { apiRequest } from '../api/api-client';
import { useAuth } from '../auth/AuthContext';
import { MenuRow } from '../components/ui/MenuRow';
import { Screen } from '../components/ui/Screen';
import { SectionHeader } from '../components/ui/SectionHeader';
import { UserAvatar } from '../components/ui/UserAvatar';
import { RootStackParamList } from '../navigation/types';
import { colors } from '../theme/colors';
import { shadows } from '../theme/shadows';
import { UserProfile } from '../types/api';
import { formatDate } from '../utils/date';

export function ProfileScreen() {
  const { user, logout } = useAuth();
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const [profile, setProfile] = useState<UserProfile | null>(null);

  useFocusEffect(useCallback(() => {
    apiRequest<UserProfile>('/users/me')
      .then(setProfile)
      .catch(() => setProfile(null));
  }, []));

  function confirmLogout() {
    Alert.alert('Sair da conta?', 'Você vai precisar entrar de novo para ver seus pedidos e mensagens.', [{ text: 'Cancelar', style: 'cancel' }, { text: 'Sair', style: 'destructive', onPress: () => void logout() }]);
  }

  const profileName = profile?.name || user?.name || 'HomeEasy';
  const profileEmail = profile?.email || user?.email;
  const locationLabel = [profile?.city, profile?.state].filter(Boolean).join(', ');

  return <Screen>
    <SectionHeader title="Perfil" />
    <View style={styles.profileCard}>
      <View style={styles.identity}>
        <UserAvatar name={profileName} mediaId={profile?.profilePhotoMediaId} size={64} />
        <View style={styles.profileInfo}>
          <Text style={styles.name}>{profileName}</Text>
          {Boolean(profileEmail) && <Text style={styles.email}>{profileEmail}</Text>}
          {user?.role === 'admin' && <View style={styles.roleBadge}><Text style={styles.role}>Administração</Text></View>}
        </View>
      </View>
      <View style={styles.profileMeta}>
        <View style={styles.metaRow}><AppIcon name="map-pin" size={15} color={colors.textMuted} /><Text style={styles.meta}>{locationLabel || 'Localização não informada'}</Text></View>
        {profile?.memberSince && <View style={styles.metaRow}><AppIcon name="calendar" size={15} color={colors.textMuted} /><Text style={styles.meta}>Membro desde {formatDate(profile.memberSince)}</Text></View>}
      </View>
      <Pressable accessibilityRole="button" onPress={() => navigation.navigate('EditProfile')} style={({ pressed }) => [styles.editButton, pressed && styles.pressed]}>
        <AppIcon name="edit-2" size={16} color={colors.primary} /><Text style={styles.editLabel}>Editar perfil</Text><AppIcon name="chevron-right" size={18} color={colors.primary} />
      </Pressable>
    </View>

    <View style={styles.menuCard}>
      <MenuRow icon="heart" title="Favoritos" onPress={() => navigation.navigate('Favorites')} />
      <View style={styles.divider} />
      <MenuRow icon="bell" title="Avisos no celular" onPress={() => navigation.navigate('NotificationPreferences')} />
    </View>

    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Área profissional</Text>
      <View style={styles.menuCard}>
        <MenuRow icon="bar-chart-2" title="Painel profissional" onPress={() => navigation.navigate('ProfessionalDashboard')} />
        <View style={styles.divider} />
        <MenuRow icon="briefcase" title="Perfil e serviços" onPress={() => navigation.navigate('ProfessionalManager')} />
        <View style={styles.divider} />
        <MenuRow icon="calendar" title="Agenda" onPress={() => navigation.navigate('Schedule')} />
        <View style={styles.divider} />
        <MenuRow icon="star" title="Minhas publicações" onPress={() => navigation.navigate('MyHighlights')} />
        <View style={styles.divider} />
        <MenuRow icon="shield" title="Confirmar meus documentos" onPress={() => navigation.navigate('Verification')} />
        <View style={styles.divider} />
        <MenuRow icon="search" title="Trabalhos disponíveis" onPress={() => navigation.navigate('Opportunities')} />
      </View>
    </View>

    {user?.role === 'admin' && <View style={styles.section}>
      <Text style={styles.sectionTitle}>Administração</Text>
      <View style={styles.menuCard}><MenuRow icon="settings" title="Painel administrativo" onPress={() => navigation.navigate('Admin')} /></View>
    </View>}

    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Ajuda e privacidade</Text>
      <View style={styles.menuCard}>
        <MenuRow icon="help-circle" title="Como usar o aplicativo" onPress={() => navigation.navigate('HowItWorks')} />
        <View style={styles.divider} />
        <MenuRow icon="file-text" title="Regras de uso e moderação" onPress={() => navigation.navigate('CommunityRules')} />
        <View style={styles.divider} />
        <MenuRow icon="lock" title="Política de privacidade" onPress={() => navigation.navigate('PrivacyPolicy')} />
      </View>
    </View>

    <View style={styles.menuCard}>
        <MenuRow icon="log-out" title="Sair da conta" onPress={confirmLogout} />
        <View style={styles.divider} />
        <MenuRow icon="trash-2" title="Excluir minha conta" destructive onPress={() => navigation.navigate('DeleteAccount')} />
    </View>
  </Screen>;
}

const styles = StyleSheet.create({
  profileCard: { gap: 16, padding: 18, borderRadius: 20, backgroundColor: colors.surface, boxShadow: shadows.card },
  identity: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  profileInfo: { flex: 1, gap: 5 },
  name: { color: colors.text, fontSize: 20, lineHeight: 26, fontWeight: '800' },
  email: { color: colors.textMuted, fontSize: 14, lineHeight: 20, flexShrink: 1 },
  roleBadge: { alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 5, borderRadius: 8, backgroundColor: colors.primarySoft },
  role: { color: colors.primary, fontSize: 11, fontWeight: '800' },
  profileMeta: { gap: 8 },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  meta: { flex: 1, color: colors.textMuted, fontSize: 14, lineHeight: 20 },
  editButton: { minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 12, borderRadius: 12, backgroundColor: colors.primarySoft },
  editLabel: { flex: 1, color: colors.primary, fontSize: 14, fontWeight: '800' },
  pressed: { opacity: 0.75 },
  section: { gap: 10 },
  sectionTitle: { color: colors.text, fontSize: 16, fontWeight: '800' },
  menuCard: { overflow: 'hidden', borderRadius: 18, backgroundColor: colors.surface, boxShadow: shadows.card },
  divider: { height: StyleSheet.hairlineWidth, marginLeft: 56, backgroundColor: colors.border }
});
