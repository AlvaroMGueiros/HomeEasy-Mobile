import { SafeAreaView, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { Pressable } from '../components/ui/Pressable';
import { useNavigation } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { AppText as Text } from '../components/ui/AppText';
import { useAuth } from '../auth/AuthContext';
import { AppIcon } from '../components/ui/AppIcon';
import { AppButton } from '../components/ui/AppButton';
import { BrandPanel } from '../components/ui/BrandPanel';
import { RootStackParamList } from '../navigation/types';
import { colors } from '../theme/colors';

export function PublicHomeScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { height } = useWindowDimensions();
  const { sessionExpired } = useAuth();
  const landingMinHeight = Math.max(390, height * 0.55);

  return <SafeAreaView style={styles.safeArea}>
    <StatusBar style="light" />
    <ScrollView contentContainerStyle={styles.scrollContent} bounces={false}>
      <BrandPanel landing landingMinHeight={landingMinHeight} title="Serviços para sua casa, de um jeito simples." description="Encontre profissionais avaliados perto de você." />
      <View style={styles.actions}>
        {sessionExpired && <Text accessibilityRole="alert" style={styles.expired}>Sua sessão terminou. Entre de novo para continuar.</Text>}
        <AppButton label="Entrar" onPress={() => navigation.navigate('Login', { mode: 'login' })} />
        <View style={styles.accountActions}>
          <View style={styles.accountAction}><AppButton label="Criar conta" variant="secondary" onPress={() => navigation.navigate('Login', { mode: 'register' })} /></View>
          <View style={styles.accountAction}><AppButton label="Ver serviços" variant="secondary" onPress={() => navigation.navigate('Services')} /></View>
        </View>
        <Pressable feedback="opacity" onPress={() => navigation.navigate('BecomeProfessional')} style={styles.offer}>
          <View style={styles.offerCopy}><Text style={styles.offerTitle}>Trabalha com serviços para casa?</Text><Text style={styles.professionalHint}>Cadastre-se e receba pedidos da sua região</Text></View>
          <AppIcon name="chevron-right" size={16} color={colors.textMuted} />
        </Pressable>
        <View style={styles.spacer} />
        <Pressable feedback="opacity" accessibilityRole="link" onPress={() => navigation.navigate('PrivacyPolicy')}><Text style={styles.privacyLink}>Política de privacidade</Text></Pressable>
      </View>
    </ScrollView>
  </SafeAreaView>;
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.primary },
  scrollContent: { flexGrow: 1, justifyContent: 'flex-start', backgroundColor: colors.surface },
  actions: { flexGrow: 1, gap: 12, paddingHorizontal: 22, paddingTop: 24, paddingBottom: 28, backgroundColor: colors.surface },
  expired: { padding: 14, borderRadius: 12, color: colors.text, fontSize: 14, lineHeight: 20, backgroundColor: colors.warningSoft },
  accountActions: { flexDirection: 'row', gap: 10 },
  accountAction: { flex: 1 },
  offer: { minHeight: 72, flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 12, paddingTop: 12, borderTopWidth: 1, borderTopColor: colors.line },
  offerCopy: { flex: 1, gap: 2 },
  offerTitle: { color: colors.text, fontSize: 16, fontWeight: '500' },
  professionalHint: { color: colors.textMuted, fontSize: 14, lineHeight: 20 },
  spacer: { flexGrow: 1 },
  privacyLink: { color: colors.textMuted, fontSize: 14, fontWeight: '400', textAlign: 'center', padding: 8 }
});
