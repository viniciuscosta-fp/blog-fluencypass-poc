const DAY_MS = 24 * 60 * 60 * 1000;

export interface CampaignLike {
  id: string;
  data: {
    type: string;
    startDate: Date;
    endDate: Date;
    categories: { id: string }[];
    priority: number;
  };
}

export interface CampaignContext {
  now: Date;
  categoryId: string;
  type?: string;
}

/**
 * Datas do YAML viram meia-noite UTC. `endDate: 2026-12-31` vale o dia 31 inteiro,
 * então a campanha fica ativa até antes da meia-noite seguinte.
 */
export function isInPeriod(campaign: CampaignLike, now: Date): boolean {
  const start = campaign.data.startDate.valueOf();
  const endExclusive = campaign.data.endDate.valueOf() + DAY_MS;
  return start <= now.valueOf() && now.valueOf() < endExclusive;
}

/** Sem categorias, vale para todas; senão precisa incluir a do artigo. */
export function matchesCategory(campaign: CampaignLike, categoryId: string): boolean {
  return campaign.data.categories.length === 0 || campaign.data.categories.some((c) => c.id === categoryId);
}

/**
 * Campanha que aparece no artigo. Desempate: maior prioridade, depois a que começou
 * mais recentemente, depois o id (ordem estável entre builds).
 */
export function activeCampaign<T extends CampaignLike>(
  campaigns: readonly T[],
  { now, categoryId, type = 'article-cta' }: CampaignContext,
): T | undefined {
  return campaigns
    .filter((c) => c.data.type === type && isInPeriod(c, now) && matchesCategory(c, categoryId))
    .sort(
      (a, b) =>
        b.data.priority - a.data.priority ||
        b.data.startDate.valueOf() - a.data.startDate.valueOf() ||
        a.id.localeCompare(b.id),
    )[0];
}
