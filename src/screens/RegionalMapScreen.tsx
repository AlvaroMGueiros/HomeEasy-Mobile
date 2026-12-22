import { AppIcon } from '../components/ui/AppIcon';
import { NavigationProp, useNavigation } from '@react-navigation/native';
import * as Location from 'expo-location';
import { useEffect, useMemo, useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';
import { Pressable } from '../components/ui/Pressable';

import { AppText as Text } from '../components/ui/AppText';
import { apiRequest } from '../api/api-client';
import { RegionalMap } from '../components/RegionalMap';
import { Screen } from '../components/ui/Screen';
import { ChoiceChips } from '../components/ui/ChoiceChips';
import { SectionHeader } from '../components/ui/SectionHeader';
import { StateView } from '../components/ui/StateView';
import { RootStackParamList } from '../navigation/types';
import { colors } from '../theme/colors';
import { shadows } from '../theme/shadows';
import { Professional, ProfessionalsResponse } from '../types/api';
import { buildProfessionalRegionMarkers, ProfessionalRegionMarker } from '../utils/professional-map';
import { buildRegionalMapHtml, RegionalMapRegion } from '../utils/regional-map-html';

const brazilRegion: RegionalMapRegion = { latitude: -14.235, longitude: -51.9253, latitudeDelta: 28, longitudeDelta: 28 };
function formatProfessionalCount(count: number) { return count === 1 ? '1 profissional' : `${count} profissionais`; }

export function RegionalMapScreen() {
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const [mapRegion, setMapRegion] = useState(brazilRegion);
  const [markers, setMarkers] = useState<ProfessionalRegionMarker[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [radiusKm, setRadiusKm] = useState(50);
  const [viewMode, setViewMode] = useState<'map' | 'list'>('map');

  useEffect(() => { loadMap(); }, []);

  async function loadMap() {
    try {
      const response = await apiRequest<ProfessionalsResponse>('/professionals?limit=50');
      setMarkers(await buildProfessionalRegionMarkers(response.professionals));
    } catch (currentError) {
      setError(currentError instanceof Error ? currentError.message : 'Não foi possível montar o mapa regional.');
    } finally { setLoading(false); }
  }

  async function loadNearby(region: RegionalMapRegion, radius: number) {
    const query = new URLSearchParams({ latitude: String(region.latitude), longitude: String(region.longitude), radiusKm: String(radius), limit: '50' });
    const response = await apiRequest<ProfessionalsResponse>(`/professionals?${query.toString()}`);
    setMarkers(await buildProfessionalRegionMarkers(response.professionals));
    setError('');
  }

  async function changeRadius(radius: number) {
    setRadiusKm(radius);
    try {
      await loadNearby(mapRegion, radius);
    } catch {
      setError('Não foi possível buscar nessa distância. Tente novamente.');
    }
  }

  async function centerOnUser() {
    try {
      const servicesEnabled = await Location.hasServicesEnabledAsync();
      if (!servicesEnabled) {
        Alert.alert('Localização desativada', 'Ative a localização do aparelho para buscar profissionais próximos.');
        return;
      }
      const permission = await Location.requestForegroundPermissionsAsync();
      if (!permission.granted) {
        Alert.alert('Permissão necessária', 'Permita o acesso à localização para visualizar profissionais próximos.');
        return;
      }
      const location = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
      const region: RegionalMapRegion = { latitude: location.coords.latitude, longitude: location.coords.longitude, latitudeDelta: 1.2, longitudeDelta: 1.2, isUserLocation: true };
      setMapRegion(region);
      await loadNearby(region, radiusKm);
    } catch {
      Alert.alert('Localização indisponível', 'Não foi possível encontrar sua localização. Confira se a localização do aparelho está ligada e tente novamente.');
    }
  }

  const mapHtml = useMemo(() => buildRegionalMapHtml(mapRegion, markers.map(marker => ({ key: marker.key, city: marker.city, state: marker.state, latitude: marker.latitude, longitude: marker.longitude, professionalCount: marker.professionals.length }))), [mapRegion, markers]);

  return <Screen>
    <SectionHeader title="Explore por região" />
    <Pressable style={styles.locationButton} onPress={centerOnUser}><AppIcon name="navigation" size={18} color={colors.primary} /><Text style={styles.locationLabel}>Usar minha localização</Text></Pressable>
    {mapRegion.isUserLocation && <><Text style={styles.city}>Até que distância você quer buscar?</Text>
      <ChoiceChips value={radiusKm} onChange={value => void changeRadius(value)} options={[{ value: 10, label: '10 km' }, { value: 25, label: '25 km' }, { value: 50, label: '50 km' }, { value: 100, label: '100 km' }]} /></>}
    {loading && <StateView loading message="Preparando mapa..." />}{Boolean(error) && <StateView message={error} />}
    <ChoiceChips value={viewMode} onChange={setViewMode} options={[{ value: 'map', label: 'Mapa' }, { value: 'list', label: 'Lista de cidades' }]} />
    {!loading && !error && !markers.length && <StateView icon="map" title="Nenhum profissional encontrado" message="Tente aumentar a distância da busca." />}
    {!loading && viewMode === 'map' && <View style={styles.map}><RegionalMap html={mapHtml} onSelectCity={(city, state) => navigation.navigate('CityProfessionals', { city, state })} /></View>}
    {viewMode === 'list' && markers.map(marker => <View key={marker.key} style={styles.card}>
      <View style={styles.grow}><Text style={styles.city}>{marker.city}, {marker.state}</Text><Text style={styles.meta}>{formatProfessionalCount(marker.professionals.length)}</Text></View>
      <Pressable accessibilityRole="button" onPress={() => navigation.navigate('CityProfessionals', { city: marker.city, state: marker.state })} style={styles.regionButton}>
        <Text style={styles.link}>Ver profissionais</Text>
        <AppIcon name="chevron-right" size={18} color={colors.primary} />
      </Pressable>
    </View>)}
  </Screen>;
}

const styles = StyleSheet.create({ locationButton: { minHeight: 48, alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 16, borderRadius: 14, backgroundColor: colors.surface, boxShadow: shadows.card }, locationLabel: { color: colors.primary, fontWeight: '800' }, map: { width: '100%', height: 360, overflow: 'hidden', borderRadius: 20, backgroundColor: colors.background }, card: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16, borderRadius: 16, backgroundColor: colors.surface, boxShadow: shadows.card }, grow: { flex: 1 }, city: { color: colors.text, fontWeight: '800' }, meta: { color: colors.textMuted, fontSize: 12 }, regionButton: { minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 5 }, link: { color: colors.primary, fontWeight: '800' } });
