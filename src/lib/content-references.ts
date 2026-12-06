export interface ReferenceToCheck {
  field: string;
  collection: string;
  id: string;
}

export interface EntryWithReferences {
  collection: string;
  id: string;
  refs: ReferenceToCheck[];
}

/**
 * Lista as referências que apontam para entradas inexistentes.
 * O Astro só registra esse erro no log sem falhar o build; quem chama decide falhar.
 */
export function findBrokenReferences(
  entries: EntryWithReferences[],
  available: Record<string, ReadonlySet<string>>,
): string[] {
  const problems: string[] = [];
  for (const entry of entries) {
    for (const ref of entry.refs) {
      if (!available[ref.collection]?.has(ref.id)) {
        problems.push(
          `${entry.collection}/${entry.id}: o campo "${ref.field}" aponta para "${ref.id}", que não existe em src/content/${ref.collection}/`,
        );
      }
    }
  }
  return problems;
}
