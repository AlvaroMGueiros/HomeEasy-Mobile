import { Image, StyleSheet, View, type ImageSourcePropType, type StyleProp, type ViewStyle } from 'react-native';

import { colors } from '../../theme/colors';
import { resolveServiceObject, type ServiceObject } from '../../utils/service-object';

const objects: Record<ServiceObject, ImageSourcePropType> = {
  airConditioning: require('../../../assets/servicos/airConditioning.webp'),
  animalCare: require('../../../assets/servicos/animalCare.webp'),
  appliances: require('../../../assets/servicos/appliances.webp'),
  architecture: require('../../../assets/servicos/architecture.webp'),
  babysitting: require('../../../assets/servicos/babysitting.webp'),
  cameras: require('../../../assets/servicos/cameras.webp'),
  carpentry: require('../../../assets/servicos/carpentry.webp'),
  cleaning: require('../../../assets/servicos/cleaning.webp'),
  cooking: require('../../../assets/servicos/cooking.webp'),
  domestic: require('../../../assets/servicos/domestic.webp'),
  driving: require('../../../assets/servicos/driving.webp'),
  drywall: require('../../../assets/servicos/drywall.webp'),
  elderlyCare: require('../../../assets/servicos/elderlyCare.webp'),
  electrical: require('../../../assets/servicos/electrical.webp'),
  furnitureAssembly: require('../../../assets/servicos/furnitureAssembly.webp'),
  garden: require('../../../assets/servicos/garden.webp'),
  glazing: require('../../../assets/servicos/glazing.webp'),
  laundry: require('../../../assets/servicos/laundry.webp'),
  locksmith: require('../../../assets/servicos/locksmith.webp'),
  masonry: require('../../../assets/servicos/masonry.webp'),
  moving: require('../../../assets/servicos/moving.webp'),
  painting: require('../../../assets/servicos/painting.webp'),
  pestControl: require('../../../assets/servicos/pestControl.webp'),
  plumbing: require('../../../assets/servicos/plumbing.webp'),
  postConstruction: require('../../../assets/servicos/postConstruction.webp'),
  renovation: require('../../../assets/servicos/renovation.webp'),
  roofing: require('../../../assets/servicos/roofing.webp'),
  security: require('../../../assets/servicos/security.webp'),
  solar: require('../../../assets/servicos/solar.webp'),
  tools: require('../../../assets/servicos/tools.webp'),
};

/** Objeto 3D do serviço, o mesmo do site. É decorativo: o nome do serviço sempre vem escrito ao lado. */
export function ServiceIcon({ serviceName, size = 52, style }: { serviceName: string; size?: number; style?: StyleProp<ViewStyle> }) {
  return <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={[styles.frame, { width: size, height: size, borderRadius: size * 0.26 }, style]}>
    <Image source={objects[resolveServiceObject(serviceName)]} style={{ width: size, height: size }} resizeMode="cover" fadeDuration={0} />
  </View>;
}

const styles = StyleSheet.create({ frame: { overflow: 'hidden', backgroundColor: colors.objectBackground } });
