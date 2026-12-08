import { useMemo } from "react";

import { useDepartmentMembers } from "@/features/departments/hooks/useDepartments";
import type { AssigneeOption } from "@/features/tasks/types/assignee.types";
import { useCurrentUser, useUsers } from "@/features/users/hooks/useUsers";

/** The server's max page size; enough to list every user in one request. */
const ALL_USERS_PAGE_SIZE = 1000;

type ReviewerOptions = {
  options: AssigneeOption[];
  isLoading: boolean;
  isError: boolean;
};

/**
 * People the creator can name as a task's reviewer: anyone active (with users:view, e.g. managers),
 * otherwise the creator's own department. The creator (who reviews anyway) and the people doing the
 * task are left out, as the server refuses them.
 *
 * @param excludeIds the task's assignees.
 * @param enabled skip the requests until the picker is needed.
 */
export function useReviewerOptions(excludeIds: readonly string[], enabled = true): ReviewerOptions {
  const { data: me, isLoading: isMeLoading } = useCurrentUser();
  const canListEveryone = Boolean(me?.permissions?.includes("users:view"));

  const everyone = useUsers(
    { active: true, size: ALL_USERS_PAGE_SIZE, sort: "fullName,asc" },
    enabled && canListEveryone,
  );
  const department = useDepartmentMembers(enabled && me && !canListEveryone ? me.department?.id : undefined);

  const excludeKey = excludeIds.join(",");
  const options = useMemo<AssigneeOption[]>(() => {
    const excluded = new Set([...excludeKey.split(","), me?.id]);
    const people: { id: string; fullName: string; avatarUrl: string | null; active?: boolean }[] = canListEveryone
      ? (everyone.data?.content ?? [])
      : (department.data ?? []);
    return people
      .filter((person) => person.active !== false && !excluded.has(person.id))
      .map((person) => ({ id: person.id, name: person.fullName, avatar: person.avatarUrl ?? null }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [canListEveryone, everyone.data, department.data, excludeKey, me?.id]);

  const active = canListEveryone ? everyone : department;
  return {
    options,
    isLoading: enabled && (isMeLoading || active.isLoading),
    isError: enabled && active.isError,
  };
}
