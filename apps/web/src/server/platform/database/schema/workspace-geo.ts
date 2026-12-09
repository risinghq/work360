// A visit records where the seller stood when they logged it, and the first
// visit pins the company. Coordinates are WGS84 degrees; accuracy is the
// browser's radius in metres. A visit has both coordinates or neither.
export const WORKSPACE_VISIT_LOCATION: readonly string[] = [
  `alter table activities add column latitude real check (latitude between -90 and 90)`,
  `alter table activities add column longitude real check (longitude between -180 and 180)`,
  `alter table activities add column location_accuracy_m real check (location_accuracy_m >= 0)`,
  `alter table organizations add column latitude real check (latitude between -90 and 90)`,
  `alter table organizations add column longitude real check (longitude between -180 and 180)`,
  `alter table organizations add column location_source text check (location_source in ('visit', 'geocode', 'district'))`,
  `create index idx_activities_user_visits on activities (user_id, started_at) where latitude is not null`,
  `create index idx_organizations_located on organizations (latitude, longitude) where latitude is not null`,
];
