import * as Location from 'expo-location';
import { useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Modal, SectionList, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { brazilianStates } from '../../config/brazilianStates';
import { colors } from '../../theme/colors';
import { cityKey, CityOption, IndexedCity, loadCityCatalog, loadServedCities, mergeCities, searchCities } from '../../utils/city-catalog';
import { resolveLocationLabel } from '../../utils/location-label';
import { requestLocationAccess } from '../../utils/location-permission';
import { formatCount } from '../../utils/number';
import { AppIcon } from './AppIcon';
import { AppText as Text } from './AppText';
import { Pressable } from './Pressable';
import { SearchField } from './SearchField';

interface CityPickerSheetProps {
  visible: boolean;
  value: CityOption | null;
  onSelect(option: CityOption): void;
  onClose(): void;
}

const stateNames = new Map(brazilianStates.map(state => [state.value, state.label]));

/** Escolha de cidade em um toque: atalhos primeiro e busca no país inteiro, sem precisar informar o estado antes. */
export function CityPickerSheet({ visible, value, onSelect, onClose }: CityPickerSheetProps) {
  const insets = useSafeAreaInsets();
  const [searchTerm, setSearchTerm] = useState('');
  const [served, setServed] = useState<IndexedCity[]>([]);
  const [catalog, setCatalog] = useState<IndexedCity[]>([]);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState('');
  const [attempt, setAttempt] = useState(0);
  // Fechar ou escolher outra cidade descarta uma localização que ainda não chegou.
  const locationVersion = useRef(0);

  useEffect(() => {
    if (!visible) return undefined;
    let active = true;
    setFailed(false);
    setLocationError('');
    setLoading(true);
    void loadServedCities().then(cities => { if (active) setServed(cities); }).catch(() => undefined);
    void loadCityCatalog().then(cities => { if (active) setCatalog(cities); }).catch(() => { if (active) setFailed(true); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [visible, attempt]);

  const allCities = useMemo(() => mergeCities(served, catalog), [served, catalog]);
  const searching = searchTerm.trim().length > 0;
  const sections = useMemo(() => {
    if (searching) return [{ title: '', data: searchCities(allCities, searchTerm, value?.state) }].filter(section => section.data.length);
    const sameState = value ? catalog.filter(option => option.state === value.state) : [];
    return [
      { title: 'Com profissionais', data: served },
      { title: value ? stateNames.get(value.state) || value.state : '', data: sameState },
    ].filter(section => section.data.length);
  }, [allCities, catalog, searchTerm, searching, served, value]);

  function close() { locationVersion.current += 1; setLocating(false); setSearchTerm(''); onClose(); }

  function select(option: CityOption) {
    onSelect({ city: option.city, state: option.state });
    close();
  }

  async function selectCurrentLocation() {
    const version = ++locationVersion.current;
    const isCurrent = () => version === locationVersion.current;
    setLocating(true);
    setLocationError('');
    try {
      if (!await Location.hasServicesEnabledAsync()) { if (isCurrent()) setLocationError('Ative a localização do aparelho para usar esta opção.'); return; }
      if (!await requestLocationAccess(true)) { if (isCurrent()) setLocationError('Permita o acesso à localização nas configurações do aparelho.'); return; }
      // Para saber a cidade, a posição da última meia hora basta e responde na hora.
      const position = await Location.getLastKnownPositionAsync({ maxAge: 30 * 60 * 1000, requiredAccuracy: 5000 })
        || await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      const label = await resolveLocationLabel(position.coords.latitude, position.coords.longitude);
      if (!isCurrent()) return;
      const separator = label?.lastIndexOf(',') ?? -1;
      const state = label?.slice(separator + 1).trim() || '';
      if (!label || separator < 1 || !stateNames.has(state)) { setLocationError('Não identificamos sua cidade. Busque pelo nome.'); return; }
      const found = { city: label.slice(0, separator).trim(), state };
      select(searchCities(allCities, label).find(option => cityKey(option) === cityKey(found)) || found);
    } catch {
      if (isCurrent()) setLocationError('Não foi possível usar sua localização agora. Busque pelo nome.');
    } finally { if (isCurrent()) setLocating(false); }
  }

  let emptyMessage = searching ? 'Nenhuma cidade com esse nome. Confira a escrita.' : 'Digite o nome da cidade para encontrá-la.';
  if (failed) emptyMessage = 'Não foi possível carregar a lista de cidades. Confira sua conexão.';

  return <Modal visible={visible} transparent animationType="slide" onRequestClose={close}>
    <View style={[styles.overlay, { paddingTop: insets.top + 24 }]}>
      <Pressable feedback="none" style={StyleSheet.absoluteFill} accessibilityRole="button" accessibilityLabel="Fechar escolha de cidade" onPress={close} />
      <View accessibilityViewIsModal style={styles.sheet}>
        <View style={styles.header}>
          <Text accessibilityRole="header" style={styles.title}>Escolha a cidade</Text>
          <Pressable accessibilityRole="button" accessibilityLabel="Fechar" onPress={close} style={styles.close}><AppIcon name="x" size={22} color={colors.text} /></Pressable>
        </View>
        <SearchField value={searchTerm} onChangeText={setSearchTerm} placeholder="Buscar cidade" />
        <SectionList
          sections={sections}
          keyExtractor={(option, index) => `${cityKey(option)}-${index}`}
          stickySectionHeadersEnabled={false}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          initialNumToRender={14}
          contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}
          ListHeaderComponent={searching ? null : <View>
            <Pressable accessibilityRole="button" accessibilityState={{ busy: locating }} disabled={locating} onPress={() => void selectCurrentLocation()} style={styles.location}>
              {locating ? <ActivityIndicator size="small" color={colors.primary} /> : <AppIcon name="crosshair" size={20} color={colors.primary} />}
              <Text style={styles.locationLabel}>{locating ? 'Localizando' : 'Usar minha localização'}</Text>
            </Pressable>
            {Boolean(locationError) && <Text accessibilityLiveRegion="polite" style={styles.error}>{locationError}</Text>}
          </View>}
          renderSectionHeader={({ section }) => section.title ? <Text accessibilityRole="header" style={styles.sectionTitle}>{section.title}</Text> : null}
          renderItem={({ item: option }) => {
            const selected = value !== null && cityKey(value) === cityKey(option);
            const detail = option.professionalCount ? formatCount(option.professionalCount, 'profissional', 'profissionais') : '';
            return <Pressable accessibilityRole="radio" accessibilityState={{ selected }} accessibilityLabel={[`${option.city}, ${stateNames.get(option.state) || option.state}`, detail].filter(Boolean).join(', ')} onPress={() => select(option)} style={styles.option}>
              <Text style={[styles.city, selected && styles.selectedCity]} numberOfLines={1}>{option.city}<Text style={styles.state}>, {option.state}</Text></Text>
              {Boolean(detail) && <Text style={styles.detail}>{detail}</Text>}
              {selected && <AppIcon name="check" size={18} color={colors.primary} />}
            </Pressable>;
          }}
          ListEmptyComponent={!loading ? <Text style={styles.message}>{emptyMessage}</Text> : null}
          ListFooterComponent={<>
            {loading && !catalog.length && <View style={styles.loading}><ActivityIndicator size="small" color={colors.primary} /><Text style={styles.detail}>Carregando cidades</Text></View>}
            {failed && <Pressable accessibilityRole="button" onPress={() => setAttempt(current => current + 1)} style={styles.retry}><Text style={styles.locationLabel}>Tentar de novo</Text></Pressable>}
          </>}
        />
      </View>
    </View>
  </Modal>;
}

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: colors.overlay },
  sheet: { flex: 1, paddingTop: 16, paddingHorizontal: 20, gap: 12, borderTopLeftRadius: 28, borderTopRightRadius: 28, backgroundColor: colors.background },
  header: { flexDirection: 'row', alignItems: 'center' },
  title: { flex: 1, color: colors.text, fontSize: 20, lineHeight: 26, fontWeight: '500' },
  close: { width: 44, height: 44, marginRight: -10, alignItems: 'center', justifyContent: 'center' },
  location: { minHeight: 52, flexDirection: 'row', alignItems: 'center', gap: 12 },
  locationLabel: { color: colors.primary, fontSize: 15, fontWeight: '500' },
  error: { paddingBottom: 8, color: colors.danger, fontSize: 13, lineHeight: 19 },
  sectionTitle: { paddingTop: 16, paddingBottom: 4, color: colors.textMuted, fontSize: 13, lineHeight: 18 },
  option: { minHeight: 52, flexDirection: 'row', alignItems: 'center', gap: 12, borderBottomWidth: 1, borderBottomColor: colors.line },
  city: { flex: 1, color: colors.text, fontSize: 16, lineHeight: 22 },
  selectedCity: { color: colors.primary, fontWeight: '500' },
  state: { color: colors.textMuted, fontSize: 16, lineHeight: 22 },
  detail: { color: colors.textMuted, fontSize: 13, lineHeight: 18 },
  message: { paddingVertical: 24, color: colors.textMuted, fontSize: 14, lineHeight: 20 },
  loading: { minHeight: 52, flexDirection: 'row', alignItems: 'center', gap: 12 },
  retry: { minHeight: 52, justifyContent: 'center' },
});
