/**
 * The department and position filter shared by the performance ranking and Team analytics. Both are
 * optional; what each means depends on the screen (see the server's ReportScopeResolver).
 */
export type ReportFilter = {
  departmentId?: string;
  positionId?: string;
};
