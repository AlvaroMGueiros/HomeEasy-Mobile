import { NavigationProp, useFocusEffect, useNavigation } from '@react-navigation/native';
import { useCallback, useState } from 'react';

import { apiRequest } from '../api/api-client';
import { OpportunityMatch } from '../components/professional/OpportunityMatch';
import { Screen } from '../components/ui/Screen';
import { SectionHeader } from '../components/ui/SectionHeader';
import { ServiceActivityCard } from '../components/ui/ServiceActivityCard';
import { StateView } from '../components/ui/StateView';
import { RootStackParamList } from '../navigation/types';
import { Proposal, ServiceRequest } from '../types/api';
import { filterOpenOpportunities } from '../utils/opportunity';

export function OpportunitiesScreen() {
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const [opportunities, setOpportunities] = useState<ServiceRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useFocusEffect(
    useCallback(() => {
      setLoading(true);
      setError('');
      Promise.all([
        apiRequest<ServiceRequest[]>('/marketplace/opportunities'),
        apiRequest<Proposal[]>('/marketplace/proposals/me').catch(() => [])
      ])
        .then(([requests, proposals]) => setOpportunities(filterOpenOpportunities(requests, proposals)))
        .catch(currentError => setError(currentError.message))
        .finally(() => setLoading(false));
    }, [])
  );

  return (
    <Screen>
      <SectionHeader
        title="Trabalhos disponíveis"
      />
      {loading && <StateView loading message="Buscando oportunidades..." />}
      {Boolean(error) && <StateView icon="alert-circle" title="Oportunidades indisponíveis" message={error} />}
      {!loading && !error && !opportunities.length && <StateView art="lupa" title="Nenhuma oportunidade agora" message="Pedidos da sua região para os serviços que você oferece aparecem aqui." />}
      {opportunities.map(opportunity => (
        <ServiceActivityCard key={opportunity.id} title={opportunity.service?.name || 'Serviço'} status={opportunity.status} statusLabel={opportunity.preferredProfessionalId ? 'Pedido direto para você' : null} description={opportunity.description} location={`${opportunity.city}, ${opportunity.state}`} summary={`${opportunity.proposalCount} de ${opportunity.maximumProposals} propostas`} actionLabel="Ver oportunidade" onPress={() => navigation.navigate('RequestDetail', { requestId: opportunity.id })}><OpportunityMatch score={opportunity.matchScore} reasons={opportunity.matchReasons} /></ServiceActivityCard>
      ))}
    </Screen>
  );
}
