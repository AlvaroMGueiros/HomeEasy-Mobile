import { AppIcon } from '../components/ui/AppIcon';
import { NavigationProp, RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { useEffect, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Pressable } from '../components/ui/Pressable';

import { AppText as Text } from '../components/ui/AppText';
import { apiRequest } from '../api/api-client';
import { ChoiceChips } from '../components/ui/ChoiceChips';
import { Screen } from '../components/ui/Screen';
import { SearchField } from '../components/ui/SearchField';
import { SectionHeader } from '../components/ui/SectionHeader';
import { StateView } from '../components/ui/StateView';
import { UserAvatar } from '../components/ui/UserAvatar';
import { ProfessionalReputation } from '../components/professional/ProfessionalReputation';
import { RootStackParamList } from '../navigation/types';
import { colors } from '../theme/colors';
import { shadows } from '../theme/shadows';
import { Professional, ProfessionalsResponse } from '../types/api';
import { normalizeSearchText } from '../utils/service-search';

const allCategories = 'Todas';

export function CityProfessionalsScreen() {
  const { params } = useRoute<RouteProp<RootStackParamList, 'CityProfessionals'>>();
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const [professionals, setProfessionals] = useState<Professional[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(allCategories);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const place: Record<string, string> = params.near
      ? { latitude: String(params.near.latitude), longitude: String(params.near.longitude), radiusKm: '50' }
      : { city: params.city, state: params.state };
    const query = new URLSearchParams({ ...place, limit: '50' });
    apiRequest<ProfessionalsResponse>(`/professionals?${query.toString()}`)
      .then(response => setProfessionals(response.professionals))
      .catch(() => setError('Não foi possível carregar os profissionais desta cidade.'))
      .finally(() => setLoading(false));
  }, [params.city, params.state, params.near?.latitude, params.near?.longitude]);

  const categories = useMemo(() => [allCategories, ...Array.from(new Set(professionals.flatMap(professional => professional.services.map(service => service.category)))).sort()], [professionals]);
  const filteredProfessionals = useMemo(() => {
    const normalizedSearchTerm = normalizeSearchText(searchTerm);
    return professionals.filter(professional => {
      const matchesName = !normalizedSearchTerm || normalizeSearchText(professional.name).includes(normalizedSearchTerm);
      const matchesCategory = selectedCategory === allCategories || professional.services.some(service => service.category === selectedCategory);
      return matchesName && matchesCategory;
    });
  }, [professionals, searchTerm, selectedCategory]);

  return <Screen>
    <SectionHeader title={params.near ? `Perto de ${params.city}` : `${params.city}, ${params.state}`} />
    <SearchField value={searchTerm} onChangeText={setSearchTerm} placeholder="Buscar profissional pelo nome" />
    {categories.length > 2 && <ChoiceChips options={categories.map(category => ({ value: category, label: category }))} value={selectedCategory} onChange={setSelectedCategory} scrollable compact />}
    {loading && <StateView loading message="Buscando profissionais..." />}
    {Boolean(error) && <StateView icon="alert-circle" title="Profissionais indisponíveis" message={error} />}
    {!loading && !error && <Text style={styles.resultCount}>{filteredProfessionals.length} {filteredProfessionals.length === 1 ? 'profissional encontrado' : 'profissionais encontrados'}</Text>}
    {!loading && !error && !filteredProfessionals.length && <StateView art="lupa" title="Nenhum profissional encontrado" message="Tente outro nome ou outra categoria." />}
    {filteredProfessionals.map(professional => <Pressable key={professional.id} style={styles.card} onPress={() => navigation.navigate('Professional', { professionalId: professional.id })}>
      <UserAvatar name={professional.name} mediaId={professional.profilePhotoMediaId} size={58} />
      <View style={styles.grow}><Text style={styles.name}>{professional.name}</Text><Text style={styles.services}>{professional.services.map(service => service.name).join(', ') || 'Serviços não informados'}</Text><ProfessionalReputation professional={professional} compact /></View>
      <AppIcon name="chevron-right" size={21} color={colors.primary} />
    </Pressable>)}
  </Screen>;
}

const styles = StyleSheet.create({
 
  resultCount: { color: colors.textMuted, fontSize: 13, fontWeight: '700' }, card: { minHeight: 82, flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16, borderRadius: 18, backgroundColor: colors.surface, boxShadow: shadows.card },
  grow: { flex: 1, gap: 4 }, name: { color: colors.text, fontSize: 17, fontWeight: '800' }, services: { color: colors.textMuted, fontSize: 13, lineHeight: 18 },
});
