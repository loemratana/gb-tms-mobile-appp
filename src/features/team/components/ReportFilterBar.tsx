import { Fragment, useMemo, useState } from "react";
import { Pressable, Text, View } from "react-native";

import { Icon } from "@/shared/ui/Icon";
import { colors } from "@/shared/ui/theme";
import { useDepartmentTree } from "@/features/departments/hooks/useDepartments";
import { OptionPickerSheet, type PickerOption } from "@/features/tasks/components/shared/OptionPickerSheet";
import type { ReportFilter } from "@/features/team/types/reportFilter.types";

/** The picker's value for "no filter": option values must be strings. */
const ALL = "all";

type ReportFilterBarProps = {
  value: ReportFilter;
  onChange: (filter: ReportFilter) => void;
  /** Show the department segment. Without it, positions come from `fixedDepartmentId`. */
  showDepartment: boolean;
  /** Offer "All departments" in the department picker. */
  allowAllDepartments?: boolean;
  /** The department whose positions are offered while the department segment is hidden. */
  fixedDepartmentId?: string;
  /** Hide the position segment (e.g. the Direct reports tab). */
  showPosition?: boolean;
  /** Adds a Period segment; the caller owns its picker. */
  period?: { label: string; accessibilityHint?: string; onPress: () => void };
  /** White bar on the grey screen ("surface"), or grey bar on a white sheet ("field"). */
  tone?: "surface" | "field";
};

type Segment = { key: string; caption: string; value: string; isActive: boolean; hint?: string; onPress: () => void };

function FilterSegment({ caption, value, isActive, hint, onPress }: Omit<Segment, "key">) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${caption}: ${value}`}
      accessibilityHint={hint ?? `Choose a ${caption.toLowerCase()}`}
      className="min-w-0 flex-1 px-3 py-2 active:opacity-60"
    >
      <Text className="text-micro font-medium text-fg-faint" numberOfLines={1}>
        {caption}
      </Text>
      <View className="mt-0.5 flex-row items-center gap-1">
        <Text
          className={`shrink text-caption font-semibold ${isActive ? "text-brand-strong" : "text-fg"}`}
          numberOfLines={1}
        >
          {value}
        </Text>
        <Icon name="chevron-down" size={12} color={isActive ? colors.brandStrong : colors.textMuted} />
      </View>
    </Pressable>
  );
}

/**
 * One rounded bar of filters — Department | Position | Period — each segment labelled and opening its
 * picker. Choosing a department clears the position.
 */
export function ReportFilterBar({
  value,
  onChange,
  showDepartment,
  allowAllDepartments = false,
  fixedDepartmentId,
  showPosition = true,
  period,
  tone = "surface",
}: ReportFilterBarProps) {
  const treeQuery = useDepartmentTree();
  const [openPicker, setOpenPicker] = useState<"department" | "position" | null>(null);
  const departments = useMemo(() => treeQuery.data ?? [], [treeQuery.data]);

  const positionDepartmentId = showDepartment ? value.departmentId : fixedDepartmentId;
  const positions = useMemo(
    () =>
      departments
        .filter((department) => !positionDepartmentId || department.id === positionDepartmentId)
        .flatMap((department) =>
          department.positions.map((position) => ({
            ...position,
            // Across every department the same title can repeat; say whose it is.
            label: positionDepartmentId ? position.name : `${position.name} · ${department.name}`,
          })),
        ),
    [departments, positionDepartmentId],
  );

  const departmentOptions: PickerOption<string>[] = [
    ...(allowAllDepartments ? [{ value: ALL, label: "All departments", icon: "layers-outline" as const }] : []),
    ...departments.map((department) => ({ value: department.id, label: department.name })),
  ];
  const positionOptions: PickerOption<string>[] = [
    { value: ALL, label: "All positions", icon: "people-outline" },
    ...positions.map((position) => ({ value: position.id, label: position.label })),
  ];

  const departmentName = departments.find((department) => department.id === value.departmentId)?.name;
  const positionName = positions.find((position) => position.id === value.positionId)?.name;
  const loadError = treeQuery.isError ? "Couldn't load departments." : undefined;

  const segments: Segment[] = [
    ...(showDepartment
      ? [
          {
            key: "department",
            caption: "Department",
            value: departmentName ?? "All",
            isActive: Boolean(value.departmentId) && allowAllDepartments,
            onPress: () => setOpenPicker("department"),
          },
        ]
      : []),
    ...(showPosition
      ? [
          {
            key: "position",
            caption: "Position",
            value: positionName ?? "All",
            isActive: Boolean(value.positionId),
            onPress: () => setOpenPicker("position"),
          },
        ]
      : []),
    ...(period
      ? [
          {
            key: "period",
            caption: "Period",
            value: period.label,
            isActive: false,
            hint: period.accessibilityHint,
            onPress: period.onPress,
          },
        ]
      : []),
  ];

  if (segments.length === 0) return null;

  return (
    <>
      <View
        className={`flex-row items-stretch rounded-full px-2 ${tone === "field" ? "bg-field" : "bg-surface"}`}
      >
        {segments.map(({ key, ...segment }, index) => (
          <Fragment key={key}>
            {index > 0 ? <View className="my-2.5 w-px" style={{ backgroundColor: colors.divider }} /> : null}
            <FilterSegment {...segment} />
          </Fragment>
        ))}
      </View>

      <OptionPickerSheet
        visible={openPicker === "department"}
        title="Department"
        options={departmentOptions}
        value={value.departmentId ?? ALL}
        isLoading={treeQuery.isLoading}
        loadError={loadError}
        onClose={() => setOpenPicker(null)}
        onSelect={(picked) => {
          onChange({ departmentId: picked === ALL ? undefined : picked });
          setOpenPicker(null);
        }}
      />
      <OptionPickerSheet
        visible={openPicker === "position"}
        title="Position"
        options={positionOptions}
        value={value.positionId ?? ALL}
        isLoading={treeQuery.isLoading}
        loadError={loadError}
        emptyText="No positions in this department."
        onClose={() => setOpenPicker(null)}
        onSelect={(picked) => {
          onChange({ ...value, positionId: picked === ALL ? undefined : picked });
          setOpenPicker(null);
        }}
      />
    </>
  );
}
