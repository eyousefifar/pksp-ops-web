export type EnabledFrappeRuntimeConfig = {
  status: "enabled";
  apiVersion: "v1" | "v2";
  baseUrl: string;
  auth:
    | {
        type: "token";
        apiKey: string;
        apiSecret: string;
      }
    | {
        type: "none";
      };
};

export type FrappeFilterOperator =
  | "="
  | "!="
  | ">"
  | "<"
  | ">="
  | "<="
  | "like"
  | "not like"
  | "in"
  | "not in"
  | "between"
  | "is";

export type FrappeFilterValue = string | number | boolean | null | Array<string | number | boolean | null>;

export type FrappeFilter = [field: string, operator: FrappeFilterOperator, value: FrappeFilterValue];

export type FrappeListParams = {
  fields?: string[];
  filters?: FrappeFilter[];
  orFilters?: FrappeFilter[];
  orderBy?: string;
  limitStart?: number;
  limitPageLength?: number;
};

export type FrappeResourceListResponse<T> = {
  data: T[];
};

export type FrappeResourceResponse<T> = {
  data: T;
};

export type FrappeMethodResponse<T> = {
  message: T;
};

export type FrappeLoginResponse = {
  message?: string;
  home_page?: string;
  full_name?: string;
  dashboard_route?: string;
};
