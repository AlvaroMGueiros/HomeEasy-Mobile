import { AppIcon } from '../components/ui/AppIcon';
import { NavigationProp, useNavigation } from '@react-navigation/native';
import { useEffect, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Pressable } from '../components/ui/Pressable';

import { AppText as Text } from '../components/ui/AppText';
import { apiRequest } from '../api/api-client';
import { ChoiceChips } from '../components/ui/ChoiceChips';
import { ServiceIcon } from '../components/ui/ServiceIcon';
import { Screen } from '../components/ui/Screen';
import { SearchField } from '../components/ui/SearchField';
import { SectionHeader } from '../components/ui/SectionHeader';
import { StateView } from '../components/ui/StateView';
import { RootStackParamList } from '../navigation/types';
import { colors } from '../theme/colors';
import { shadows } from '../theme/shadows';
import { Service } from '../types/api';
import { matchesServiceSearch } from '../utils/service-search';

const allCategories = 'Todos';

export function ServicesScreen() {
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const [services, setServices] = useState<Service[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(allCategories);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    apiRequest<Service[]>('/services')
      .then(setServices)
      .catch(currentError => setError(currentError instanceof Error ? currentError.message : 'Não foi possível carregar o catálogo.'))
      .finally(() => setLoading(false));
  }, []);

  const categories = useMemo(() => [allCategories, ...Array.from(new Set(services.map(service => service.category))).sort()], [services]);
  const filteredServices = useMemo(() => services.filter(service => {
    const matchesCategory = selectedCategory === allCategories || service.category === selectedCategory;
    return matchesCategory && matchesServiceSearch(service.name, searchTerm);
  }), [searchTerm, selectedCategory, services]);

  function clearFilters() { setSearchTerm(''); setSelectedCategory(allCategories); }

  return <Screen>
    <SectionHeader title="O que você precisa resolver?" />
    <SearchField value={searchTerm} onChangeText={setSearchTerm} placeholder="Ex.: vazamento, roupa, pintura" />
    {!loading && !error && <ChoiceChips options={categories.map(category => ({ value: category, label: category }))} value={selectedCategory} onChange={setSelectedCategory} scrollable compact />}
    {loading && <StateView loading message="Carregando serviços" />}
    {Boolean(error) && <StateView icon="alert-circle" title="Serviços indisponíveis" message={error} />}
    {!loading && !error && <Text style={styles.resultCount}>{filteredServices.length} {filteredServices.length === 1 ? 'serviço encontrado' : 'serviços encontrados'}</Text>}
    {!loading && !error && !filteredServices.length && <StateView art="lupa" title="Nenhum serviço encontrado" message="Tente outra palavra ou veja todos os serviços." actionLabel="Ver todos" onAction={clearFilters} />}
    {filteredServices.length > 0 && <View style={styles.list}>{filteredServices.map((service, index) => <Pressable key={service.id} feedback="opacity" style={[styles.row, index > 0 && styles.separated]} onPress={() => navigation.navigate('ServiceProfessionals', { serviceId: service.id, serviceName: service.name })}>
      <ServiceIcon serviceName={service.name} size={52} />
      <View style={styles.grow}><Text style={styles.name}>{service.name}</Text><Text style={styles.category}>{service.category}</Text></View>
      <AppIcon name="chevron-right" size={16} color={colors.textMuted} />
    </Pressable>)}</View>}
  </Screen>;
}

const styles = StyleSheet.create({
  resultCount: { color: colors.textMuted, fontSize: 14 },
  list: { paddingHorizontal: 16, borderRadius: 20, backgroundColor: colors.surface, boxShadow: shadows.card },
  row: { minHeight: 76, flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 12 },
  separated: { borderTopWidth: 1, borderTopColor: colors.line },
  grow: { flex: 1, gap: 2 },
  name: { color: colors.text, fontSize: 16, lineHeight: 22, fontWeight: '500' },
  category: { color: colors.textMuted, fontSize: 14 },
});
