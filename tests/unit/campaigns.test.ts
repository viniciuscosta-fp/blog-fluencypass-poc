import { describe, expect, it } from 'vitest';
import { activeCampaign, isInPeriod, matchesCategory } from '../../src/lib/campaigns';

const utc = (iso: string) => new Date(`${iso}Z`);

const campaign = (
  id: string,
  start: string,
  end: string,
  extra: { categories?: string[]; priority?: number; type?: string } = {},
) => ({
  id,
  data: {
    type: extra.type ?? 'article-cta',
    startDate: utc(`${start}T00:00:00`),
    endDate: utc(`${end}T00:00:00`),
    categories: (extra.categories ?? []).map((cid) => ({ id: cid })),
    priority: extra.priority ?? 0,
  },
});

describe('período', () => {
  const c = campaign('dezembro', '2026-12-01', '2026-12-31');

  it('começa à meia-noite (UTC) do startDate', () => {
    expect(isInPeriod(c, utc('2026-11-30T23:59:59'))).toBe(false);
    expect(isInPeriod(c, utc('2026-12-01T00:00:00'))).toBe(true);
  });

  it('vale o último dia inteiro', () => {
    expect(isInPeriod(c, utc('2026-12-31T00:00:00'))).toBe(true);
    expect(isInPeriod(c, utc('2026-12-31T23:59:59'))).toBe(true);
    expect(isInPeriod(c, utc('2027-01-01T00:00:00'))).toBe(false);
  });

  it('campanha de um dia só', () => {
    const one = campaign('um-dia', '2026-12-10', '2026-12-10');
    expect(isInPeriod(one, utc('2026-12-10T12:00:00'))).toBe(true);
    expect(isInPeriod(one, utc('2026-12-11T00:00:00'))).toBe(false);
  });
});

describe('categoria', () => {
  it('sem categorias vale para todas', () => {
    expect(matchesCategory(campaign('geral', '2026-01-01', '2026-12-31'), 'carreira')).toBe(true);
  });

  it('com categorias, só nelas', () => {
    const c = campaign('voc', '2026-01-01', '2026-12-31', { categories: ['vocabulario', 'gramatica'] });
    expect(matchesCategory(c, 'gramatica')).toBe(true);
    expect(matchesCategory(c, 'carreira')).toBe(false);
  });
});

describe('activeCampaign', () => {
  const now = utc('2026-12-10T12:00:00');

  it('ignora expiradas e futuras mesmo com prioridade maior', () => {
    const result = activeCampaign(
      [
        campaign('expirada', '2026-11-01', '2026-11-30', { priority: 100 }),
        campaign('futura', '2027-01-01', '2027-01-31', { priority: 100 }),
        campaign('ativa', '2026-12-01', '2026-12-31'),
      ],
      { now, categoryId: 'vocabulario' },
    );
    expect(result?.id).toBe('ativa');
  });

  it('respeita a categoria do artigo', () => {
    const campaigns = [
      campaign('so-carreira', '2026-12-01', '2026-12-31', { categories: ['carreira'], priority: 5 }),
      campaign('geral', '2026-12-01', '2026-12-31'),
    ];
    expect(activeCampaign(campaigns, { now, categoryId: 'carreira' })?.id).toBe('so-carreira');
    expect(activeCampaign(campaigns, { now, categoryId: 'vocabulario' })?.id).toBe('geral');
  });

  it('maior prioridade vence', () => {
    const result = activeCampaign(
      [campaign('baixa', '2026-12-01', '2026-12-31', { priority: 1 }), campaign('alta', '2026-12-01', '2026-12-31', { priority: 9 })],
      { now, categoryId: 'vocabulario' },
    );
    expect(result?.id).toBe('alta');
  });

  it('empate de prioridade: a que começou mais recentemente vence', () => {
    const result = activeCampaign(
      [campaign('antiga', '2026-11-01', '2026-12-31'), campaign('recente', '2026-12-05', '2026-12-31')],
      { now, categoryId: 'vocabulario' },
    );
    expect(result?.id).toBe('recente');
  });

  it('empate total: ordem estável pelo id', () => {
    const a = campaign('a-campanha', '2026-12-01', '2026-12-31');
    const b = campaign('b-campanha', '2026-12-01', '2026-12-31');
    expect(activeCampaign([b, a], { now, categoryId: 'vocabulario' })?.id).toBe('a-campanha');
    expect(activeCampaign([a, b], { now, categoryId: 'vocabulario' })?.id).toBe('a-campanha');
  });

  it('ignora outros tipos de campanha', () => {
    const result = activeCampaign([campaign('outro-tipo', '2026-12-01', '2026-12-31', { type: 'banner' })], {
      now,
      categoryId: 'vocabulario',
    });
    expect(result).toBeUndefined();
  });

  it('sem campanhas, nenhuma faixa', () => {
    expect(activeCampaign([], { now, categoryId: 'vocabulario' })).toBeUndefined();
  });
});
