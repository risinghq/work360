import type { Accessor } from "solid-js";

import type { MapPin } from "~/components/ui/map/map-view";
import type {
  ViewFilterView,
  ViewObject,
  ViewSortView,
} from "~/contracts/views/views";
import type { DataGridReorderConfig } from "~/features/data-grid/dnd/types";
import type { DataGridSource } from "~/features/data-grid/model/source";
import type {
  DataGridColumn,
  DataGridIcon,
  DataGridLoadMore,
  DataGridRowOpenIndicator,
} from "~/features/data-grid/model/types";
import type { KanbanConfig } from "~/features/record-index/components/kanban";
import type { TileColor } from "~/shared/ui/tile-color";

import type {
  RecordIndexFilterCatalog,
  RecordIndexSortCatalog,
  RecordIndexViews,
} from "./catalog";

export type RecordIndexControl<TValue> = {
  value: Accessor<TValue>;
  set: (value: TValue) => void;
};

export type RecordIndexSearchControl = RecordIndexControl<string> & {
  placeholder: string;
};

export type RecordIndexCreateAction = {
  label: string;
  emptyLabel?: string;
  inlineLabel?: string;
  icon?: DataGridIcon;
  onClick: () => void;
};

export type RecordIndexAction = {
  label: string;
  onClick: () => void | Promise<void>;
};

export type RecordIndexEmptyState = {
  icon?: DataGridIcon;
  title: string;
  description?: string;
};

export type RecordIndexPresentationDefinition = {
  id: string;
  title: Accessor<string>;
  class?: string;
  pickerIcon?: DataGridIcon;
  object: {
    label: string;
    icon: DataGridIcon;
    color: TileColor;
  };
  columns: ReadonlyArray<
    Pick<DataGridColumn<never>, "key" | "label" | "icon" | "sticky">
  >;
  emptyState: RecordIndexEmptyState;
  createAction?: RecordIndexCreateAction;
  actions?: ReadonlyArray<RecordIndexAction>;
  filter?: { catalog: RecordIndexFilterCatalog };
  sort?: { catalog: RecordIndexSortCatalog };
  views?: { catalog: RecordIndexViews };
};

export type RecordIndexDefinition<T extends { id: string }> = Omit<
  RecordIndexPresentationDefinition,
  "columns" | "filter" | "sort" | "views"
> & {
  ariaLabel: string;
  columns: ReadonlyArray<DataGridColumn<T>>;
  source: Accessor<DataGridSource<T>>;
  reorder?: DataGridReorderConfig<T>;
  onRowOpen?: (row: T) => void;
  // Lets the list show as a month or week calendar on the row's start time.
  calendar?: {
    start: (row: T) => number;
    label: (row: T) => string;
    // Dropping a card on another day moves the row there, keeping its time.
    move?: {
      allowed: (row: T) => boolean;
      to: (row: T, start: number) => void;
    };
    // A day's "+" button makes a new row starting at that day, nine o'clock.
    create?: (start: number) => void;
  };
  // Lets the list show as a board of columns, one per value of a field. Cards
  // open the row; moving a card is left out where a change needs a form.
  kanban?: KanbanConfig<T>;
  // Lets the list show as a map. The pins are their own list, since a map
  // wants every located record and the table pages through them.
  map?: {
    pins: () => Promise<ReadonlyArray<MapPin>>;
    onOpen: (id: string) => void;
  };
  onRowIntent?: (rowId: string) => void;
  rowOpenIndicator?: DataGridRowOpenIndicator;
  loadMore?: Accessor<DataGridLoadMore>;
  filter?: {
    catalog: RecordIndexFilterCatalog;
    control: RecordIndexControl<string | undefined>;
  };
  sort?: {
    catalog: RecordIndexSortCatalog;
    control: RecordIndexControl<string | undefined>;
  };
  views?: {
    catalog: RecordIndexViews;
    control: RecordIndexControl<string>;
  };
  search?: RecordIndexSearchControl;
  // The workspace's saved view of this object. Without it the columns keep
  // their defaults and changes last for the page. A sort or filter codec
  // lets the view bar compare the list with the view and save it.
  savedView?: {
    object: ViewObject;
    canSave: boolean;
    sort?: ViewValueCodec<ViewSortView>;
    filter?: ViewValueCodec<ViewFilterView>;
  };
};

// Maps a sort or filter control value to the saved view and back.
export type ViewValueCodec<TView> = {
  read: (view: TView | null) => string;
  write: (value: string) => TView | null;
};
