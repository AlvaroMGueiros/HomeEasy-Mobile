import { Order, Proposal } from '../types/api';

export interface ProfessionalDashboardMetrics {
  proposalsSent: number;
  proposalsPending: number;
  proposalsAccepted: number;
  /** Aceitas mais recusadas, retiradas e vencidas: tudo que já teve um desfecho. */
  proposalsDecided: number;
  /** Mesma conta do site: aceitas sobre as respondidas. Nula enquanto ninguém respondeu. */
  conversionRate: number | null;
  activeOrders: number;
  completedOrders: number;
  grossRevenue: number;
}

const activeOrderStatuses = new Set(['accepted', 'scheduled', 'in_progress']);

export function calculateProfessionalDashboard(proposals: Proposal[], orders: Order[]): ProfessionalDashboardMetrics {
  const proposalsAccepted = proposals.reduce((total, proposal) => total + (proposal.status === 'accepted' ? 1 : 0), 0);
  const proposalsPending = proposals.filter(proposal => proposal.status === 'sent').length;
  const proposalsDecided = proposals.length - proposalsPending;
  const activeOrders = orders.reduce((total, order) => total + (activeOrderStatuses.has(order.status) ? 1 : 0), 0);
  const completedOrders = orders.reduce((total, order) => total + (order.status === 'completed' ? 1 : 0), 0);
  const grossRevenue = orders.reduce((total, order) => total + (order.status === 'completed' ? Number(order.agreedPrice) : 0), 0);

  return {
    proposalsSent: proposals.length,
    proposalsPending,
    proposalsAccepted,
    proposalsDecided,
    conversionRate: proposalsDecided ? Math.round((proposalsAccepted / proposalsDecided) * 100) : null,
    activeOrders,
    completedOrders,
    grossRevenue
  };
}

export function findUpcomingOrders(orders: Order[], now = new Date()) {
  return orders
    .filter(order => activeOrderStatuses.has(order.status) && order.scheduledAt && new Date(order.scheduledAt).getTime() >= now.getTime())
    .sort((first, second) => new Date(first.scheduledAt as string).getTime() - new Date(second.scheduledAt as string).getTime())
    .slice(0, 5);
}
