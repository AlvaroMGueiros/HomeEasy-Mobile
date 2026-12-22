import { Proposal, ServiceRequest } from '../types/api';

const openStatuses = new Set(['requested', 'proposal_received']);

/** Só é oportunidade o pedido que ainda aceita proposta. Cancelado, vencido, lotado ou já respondido não entra na lista. */
export function filterOpenOpportunities(requests: ServiceRequest[], sentProposals: Proposal[]) {
  const answeredIds = new Set(sentProposals.map(proposal => proposal.requestId));
  return requests.filter(request => openStatuses.has(request.status)
    && request.proposalCount < request.maximumProposals
    && !request.hasSubmittedProposal
    && !answeredIds.has(request.id));
}
