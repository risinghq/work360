export type ActivityChannelView = "call" | "visit";

export type OutcomeView = {
  id: string;
  label: string;
  channel: ActivityChannelView;
  contacted: boolean | null;
  negotiated: boolean | null;
  callback: boolean | null;
};

export type VisitStopView = {
  id: string;
  at: number;
  companyId: string;
  companyName: string;
  latitude: number;
  longitude: number;
  outcomeLabel: string | null;
};

// One user's visits for a day, in time order.
export type VisitRouteView = {
  userId: string;
  userName: string;
  stops: VisitStopView[];
};
