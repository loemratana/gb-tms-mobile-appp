import type { ReactNode } from "react";

import { ScreenHeader } from "@/shared/ui/layout/ScreenHeader";
import { SearchInput } from "@/shared/ui/SearchInput";

type TeamHeaderProps = {
  /** The department name. */
  title: string;
  /** Wording for the count, e.g. "member" or "direct report". */
  countNoun: "member" | "direct report";
  memberCount: number;
  query: string;
  onChangeQuery: (query: string) => void;
  onBack?: () => void;
  /** Right side of the title row, e.g. the scope button. */
  actions?: ReactNode;
};

/** Department name, member count, and an always-visible search field. */
export function TeamHeader({ title, countNoun, memberCount, query, onChangeQuery, onBack, actions }: TeamHeaderProps) {
  return (
    <ScreenHeader
      title={title}
      subtitle={`${memberCount} ${countNoun}${memberCount === 1 ? "" : "s"}`}
      onBack={onBack}
      actions={actions}
    >
      <SearchInput
        value={query}
        onChangeText={onChangeQuery}
        placeholder="Search name, role or phone"
        accessibilityLabel="Search team"
      />
    </ScreenHeader>
  );
}
