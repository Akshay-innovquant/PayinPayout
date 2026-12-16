export type HttpMethod = "GET" | "POST";

export type ApiEndpoint = {
  id: string;
  group: "Payin" | "Payout" | "Auth";
  method: HttpMethod;
  path: string;
  title: string;
  description: string;
  authRequired: boolean;
  outcomes?: { value: string; http: number; note: string }[];
  sampleBody?: Record<string, unknown>;
  sampleResponse?: Record<string, unknown>;
  sampleStatus?: number;
};

export const STATUS_GUIDE = [
  {
    code: 200,
    label: "OK",
    when: 'Valid Bearer token + outCome: "success"',
  },
  {
    code: 400,
    label: "Bad Request",
    when: 'outCome: "failed" / "bad_request", or missing fields',
  },
  {
    code: 401,
    label: "Unauthorized",
    when: "Missing or invalid Authorization: Bearer token",
  },
  {
    code: 404,
    label: "Not Found",
    when: 'outCome: "not_found" or "expire" (payin), or unknown id',
  },
  {
    code: 500,
    label: "Server Error",
    when: 'outCome: "server_error"',
  },
] as const;

export const ENDPOINTS: ApiEndpoint[] = [
  {
    id: "payin-create",
    group: "Payin",
    method: "POST",
    path: "/api/payin",
    title: "Create payin",
    description:
      "Initiate a payin. Response HTTP status is controlled by outCome.",
    authRequired: true,
    outcomes: [
      { value: "success", http: 200, note: "UTR + paymentLink returned" },
      { value: "failed", http: 400, note: "Empty paymentLink" },
      { value: "bad_request", http: 400, note: "Simulated validation error" },
      { value: "expire", http: 404, note: "Expired payin" },
      { value: "not_found", http: 404, note: "Not found simulation" },
      { value: "server_error", http: 500, note: "Internal error simulation" },
    ],
    sampleBody: {
      orderId: "ORDTEST7092122118991",
      amount: 400,
      customerName: "Test User 91",
      customerPhone: "9676543239",
      customerEmail: "test2@gmail.com",
      outCome: "success",
    },
    sampleStatus: 200,
    sampleResponse: {
      success: true,
      message: "payin initiated successfully",
      data: {
        orderId: "ORDTEST7092122118991",
        amount: 400,
        status: "INR",
        paymentMethod: "UPI",
        utr: "634818519475",
        paymentLink: "http://127.0.0.1:3000/pay/<id>",
        ip: "127.0.0.1",
      },
    },
  },
  {
    id: "payin-list",
    group: "Payin",
    method: "GET",
    path: "/api/payin",
    title: "List payins",
    description: "Returns the latest payin records from MongoDB.",
    authRequired: true,
  },
  {
    id: "payin-get",
    group: "Payin",
    method: "GET",
    path: "/api/payin/{id}",
    title: "Get payin by id",
    description: "Fetch a single payin. Unknown id returns 404.",
    authRequired: true,
  },
  {
    id: "payout-create",
    group: "Payout",
    method: "POST",
    path: "/api/payout",
    title: "Create payout",
    description:
      "Initiate a payout. Use outCome to force success/failed and other HTTP codes.",
    authRequired: true,
    outcomes: [
      { value: "success", http: 200, note: "status: pending" },
      { value: "failed", http: 400, note: "Payout initiated failed" },
      { value: "bad_request", http: 400, note: "Simulated validation error" },
      { value: "not_found", http: 404, note: "Not found simulation" },
      { value: "server_error", http: 500, note: "Internal error simulation" },
    ],
    sampleBody: {
      orderId: "ORD1764566755",
      amount: 200,
      mode: "IMPS",
      beneficiaryName: "Akshay kumravat",
      beneficiaryAccount: "110029748710",
      beneficiaryIfsc: "CNRB0000325",
      beneficiaryBank: "canara Bank",
      beneficiaryPhone: "8839003067",
      beneficiaryEmail: "akshaykumravat0701@gmail.com",
      outCome: "success",
    },
    sampleStatus: 200,
    sampleResponse: {
      success: true,
      message: "Payout initiated successfully",
      data: {
        orderId: "ORD1764566755",
        amount: 200,
        mode: "IMPS",
        status: "pending",
      },
    },
  },
  {
    id: "payout-list",
    group: "Payout",
    method: "GET",
    path: "/api/payout",
    title: "List payouts",
    description: "Returns the latest payout records from MongoDB.",
    authRequired: true,
  },
  {
    id: "callbacks-settings",
    group: "Auth",
    method: "GET",
    path: "/api/callbacks/settings",
    title: "Get callback URLs",
    description: "Read saved payin, payout, and generic callback URLs.",
    authRequired: true,
  },
  {
    id: "callbacks-trigger",
    group: "Auth",
    method: "POST",
    path: "/api/callbacks/trigger",
    title: "Trigger callback",
    description:
      "Manually fire payin/payout callback events for an orderId.",
    authRequired: true,
    sampleBody: {
      event: "payin.success",
      orderId: "ORDTEST7092122118991",
    },
    sampleStatus: 200,
    sampleResponse: {
      success: true,
      message: "Triggered payin.success",
      data: {
        event: "payin.success",
        orderId: "ORDTEST7092122118991",
        deliveries: [],
      },
    },
  },
];

export const NAV_GROUPS = [
  {
    title: "Getting started",
    items: [
      { id: "overview", href: "/", label: "Overview", hint: "Intro" },
      {
        id: "authentication",
        href: "/authentication",
        label: "Authentication",
        hint: "Bearer",
      },
      {
        id: "status-codes",
        href: "/status-codes",
        label: "Status codes",
        hint: "HTTP",
      },
      {
        id: "callbacks",
        href: "/callbacks",
        label: "Callbacks",
        hint: "Webhooks",
      },
    ],
  },
  {
    title: "Payin",
    items: [
      {
        id: "payin-create",
        href: "/payin/create",
        label: "Create payin",
        hint: "POST",
      },
      {
        id: "payin-list",
        href: "/payin/list",
        label: "List payins",
        hint: "GET",
      },
      {
        id: "payin-get",
        href: "/payin/get",
        label: "Get payin",
        hint: "GET",
      },
    ],
  },
  {
    title: "Payout",
    items: [
      {
        id: "payout-create",
        href: "/payout/create",
        label: "Create payout",
        hint: "POST",
      },
      {
        id: "payout-list",
        href: "/payout/list",
        label: "List payouts",
        hint: "GET",
      },
    ],
  },
] as const;

export function getEndpoint(id: string) {
  return ENDPOINTS.find((endpoint) => endpoint.id === id);
}
