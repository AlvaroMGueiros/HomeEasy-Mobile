import { StyleSheet, View } from 'react-native';

import { colors } from '../../theme/colors';
import { Service } from '../../types/api';
import { HighlightLocation } from '../../types/highlights';
import { AppIcon } from '../ui/AppIcon';
import { AppText } from '../ui/AppText';
import { Pressable } from '../ui/Pressable';
import { SelectField } from '../ui/SelectField';

interface HighlightsFiltersProps {
  location: HighlightLocation | null;
  services: Service[];
  serviceId: string;
  onOpenCity(): void;
  onChangeService(serviceId: string): void;
}

export function HighlightsFilters({ location, services, serviceId, onOpenCity, onChangeService }: HighlightsFiltersProps) {
  const service = services.find(current => current.id === serviceId);
  return <View style={styles.container}>
    <View style={styles.controls}>
      <Pressable accessibilityRole="button" accessibilityLabel={location ? `Cidade: ${location.city}, ${location.state}. Trocar cidade` : 'Escolher cidade'} onPress={onOpenCity} style={styles.trigger}>
        <AppIcon name="map-pin" size={19} color={colors.primary} />
        <AppText numberOfLines={1} style={[styles.region, !location && styles.placeholder]}>{location ? `${location.city}, ${location.state}` : 'Escolha a cidade'}</AppText>
        <AppIcon name="chevron-down" size={16} color={colors.textMuted} />
      </Pressable>
      <SelectField label="Serviço" value={serviceId} onChange={onChangeService} searchable options={[{ value: '', label: 'Todos os serviços' }, ...services.map(current => ({ value: current.id, label: current.name }))]}
        renderTrigger={open => <Pressable accessibilityRole="button" accessibilityLabel={service ? `Serviço: ${service.name}. Trocar serviço` : 'Filtrar por serviço'} onPress={open} style={[styles.service, service && styles.serviceActive]}>
          <AppIcon name="sliders" size={20} color={service ? colors.white : colors.text} />
        </Pressable>} />
    </View>
    {service && <Pressable accessibilityRole="button" accessibilityLabel={`Remover filtro ${service.name}`} onPress={() => onChangeService('')} style={styles.applied}>
      <AppText style={styles.appliedLabel}>{service.name}</AppText><AppIcon name="x" size={14} color={colors.primary} />
    </Pressable>}
  </View>;
}

const styles = StyleSheet.create({
  container: { gap: 12 }, controls: { flexDirection: 'row', gap: 8 },
  trigger: { flex: 1, flexDirection: 'row', gap: 10, alignItems: 'center', paddingHorizontal: 14, minHeight: 50, backgroundColor: colors.surface, borderRadius: 12, borderWidth: 1, borderColor: colors.fieldBorder },
  region: { flex: 1, fontWeight: '500', color: colors.text, fontSize: 15 }, placeholder: { color: colors.textMuted },
  service: { width: 50, height: 50, alignItems: 'center', justifyContent: 'center', borderRadius: 12, borderWidth: 1, borderColor: colors.fieldBorder, backgroundColor: colors.surface },
  serviceActive: { borderColor: colors.primary, backgroundColor: colors.primary },
  applied: { alignSelf: 'flex-start', minHeight: 36, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 12, borderRadius: 18, backgroundColor: colors.primarySoft },
  appliedLabel: { color: colors.primary, fontSize: 13, fontWeight: '500' },
});
