type PastRecipientGroup = {
  year: string;
  entries: string[];
};

export const MAX_PDF_PAST_RECIPIENTS = 6;

export const trimPastRecipientGroups = (
  groups: PastRecipientGroup[] | undefined,
  maxRecipients: number = MAX_PDF_PAST_RECIPIENTS,
): PastRecipientGroup[] => {
  if (!Array.isArray(groups) || maxRecipients <= 0) {
    return [];
  }

  let total = 0;

  return groups
    .map((group) => {
      const safeEntries = Array.isArray(group?.entries) ? group.entries : [];
      const remainingSlots = maxRecipients - total;

      if (remainingSlots <= 0) {
        return { ...group, entries: [] };
      }

      const trimmedEntries = safeEntries.slice(0, remainingSlots);
      total += trimmedEntries.length;

      return {
        ...group,
        entries: trimmedEntries,
      };
    })
    .filter((group) => group.entries.length > 0);
};