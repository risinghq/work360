import type {
  ViewFieldView,
  ViewFilterView,
  ViewLayout,
  ViewObject,
  ViewSortView,
} from "~/contracts/views/views";

export interface SavedViewsTable {
  object: ViewObject;
  view_columns: ViewFieldView[];
  view_sort: ViewSortView | null;
  view_filter: ViewFilterView | null;
  view_layout: ViewLayout;
  view_group_by: string | null;
}
