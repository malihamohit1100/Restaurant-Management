import {
  createApi,
  fetchBaseQuery,
} from '@reduxjs/toolkit/query/react';

import {
  clearCredentials,
  setCredentials,
} from '../features/auth/authSlice';

const rawBaseQuery = fetchBaseQuery({
  baseUrl:
    import.meta.env.VITE_API_BASE_URL ||
    'http://127.0.0.1:8000/api/',

  prepareHeaders: (headers, { getState }) => {
    const token = getState().auth.access;

    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }

    return headers;
  },
});

const baseQueryWithRefresh = async (
  args,
  api,
  extraOptions
) => {
  let result = await rawBaseQuery(
    args,
    api,
    extraOptions
  );

  if (result.error?.status === 401) {
    const refresh = api.getState().auth.refresh;

    if (refresh) {
      const refreshed = await rawBaseQuery(
        {
          url: 'auth/token/refresh/',
          method: 'POST',
          body: { refresh },
        },
        api,
        extraOptions
      );

      if (refreshed.data?.access) {
        api.dispatch(
          setCredentials({
            access: refreshed.data.access,
            refresh: refreshed.data.refresh || refresh,
            user: api.getState().auth.user,
          })
        );

        result = await rawBaseQuery(
          args,
          api,
          extraOptions
        );
      } else {
        api.dispatch(clearCredentials());
      }
    } else {
      api.dispatch(clearCredentials());
    }
  }

  return result;
};

export const baseApi = createApi({
  reducerPath: 'api',

  baseQuery: baseQueryWithRefresh,

  tagTypes: [
    'Auth',
    'Category',
    'Menu',
    'Cart',
    'Order',
    'Table',
    'Bill',
    'Dashboard',
  ],

  endpoints: (builder) => ({

    // Authentication

    register: builder.mutation({
      query: (body) => ({
        url: 'auth/register/',
        method: 'POST',
        body,
      }),
    }),

    login: builder.mutation({
      query: (body) => ({
        url: 'auth/login/',
        method: 'POST',
        body,
      }),
    }),

    logout: builder.mutation({
      query: (refresh) => ({
        url: 'auth/logout/',
        method: 'POST',
        body: { refresh },
      }),
    }),

    me: builder.query({
      query: () => 'auth/me/',
      providesTags: ['Auth'],
    }),

    // Categories

    getCategories: builder.query({
      query: () => 'categories/',
      transformResponse: (response) =>
        response.results || response,
      providesTags: ['Category'],
    }),

    createCategory: builder.mutation({
      query: (body) => ({
        url: 'categories/',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Category'],
    }),

    updateCategory: builder.mutation({
      query: ({ id, ...body }) => ({
        url: `categories/${id}/`,
        method: 'PATCH',
        body,
      }),
      invalidatesTags: ['Category'],
    }),

    deleteCategory: builder.mutation({
      query: (id) => ({
        url: `categories/${id}/`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Category'],
    }),

    // Menu

    getMenu: builder.query({
      query: (params = {}) => ({
        url: 'menu/',
        params,
      }),
      transformResponse: (response) =>
        response.results || response,
      providesTags: ['Menu'],
    }),

    createFood: builder.mutation({
      query: (body) => ({
        url: 'menu/',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Menu', 'Dashboard'],
    }),

    updateFood: builder.mutation({
      query: ({ id, formData }) => ({
        url: `menu/${id}/`,
        method: 'PATCH',
        body: formData,
      }),
      invalidatesTags: ['Menu', 'Dashboard'],
    }),

    deleteFood: builder.mutation({
      query: (id) => ({
        url: `menu/${id}/`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Menu', 'Dashboard'],
    }),

    // Cart

    getCart: builder.query({
      query: () => 'cart/',
      providesTags: ['Cart'],
    }),

    addCartItem: builder.mutation({
      query: (body) => ({
        url: 'cart/items/add/',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Cart'],
    }),

    updateCartItem: builder.mutation({
      query: ({ id, ...body }) => ({
        url: `cart/items/${id}/`,
        method: 'PATCH',
        body,
      }),
      invalidatesTags: ['Cart'],
    }),

    removeCartItem: builder.mutation({
      query: (id) => ({
        url: `cart/items/${id}/remove/`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Cart'],
    }),

    // Orders

    getOrders: builder.query({
      query: () => 'orders/',
      transformResponse: (response) =>
        response.results || response,
      providesTags: ['Order'],
    }),

    getOrder: builder.query({
      query: (id) => `orders/${id}/`,
      providesTags: ['Order'],
    }),

    placeOrder: builder.mutation({
      query: (body) => ({
        url: 'orders/place/',
        method: 'POST',
        body,
      }),
      invalidatesTags: [
        'Cart',
        'Order',
        'Bill',
        'Dashboard',
        'Table',
      ],
    }),

    updateOrderStatus: builder.mutation({
      query: ({ id, status }) => ({
        url: `orders/${id}/status/`,
        method: 'PATCH',
        body: { status },
      }),
      invalidatesTags: ['Order', 'Dashboard'],
    }),

    // Tables

    getTables: builder.query({
      query: () => 'tables/',
      transformResponse: (response) =>
        response.results || response,
      providesTags: ['Table'],
    }),

    createTable: builder.mutation({
      query: (body) => ({
        url: 'tables/',
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Table'],
    }),

    updateTable: builder.mutation({
      query: ({ id, ...body }) => ({
        url: `tables/${id}/`,
        method: 'PATCH',
        body,
      }),
      invalidatesTags: ['Table'],
    }),

    deleteTable: builder.mutation({
      query: (id) => ({
        url: `tables/${id}/`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Table'],
    }),

    // Billing

    getBills: builder.query({
      query: () => 'billing/',
      transformResponse: (response) =>
        response.results || response,
      providesTags: ['Bill'],
    }),

    recordPayment: builder.mutation({
      query: ({ id, payment_method }) => ({
        url: `billing/${id}/payment/`,
        method: 'POST',
        body: { payment_method },
      }),
      invalidatesTags: ['Bill', 'Dashboard'],
    }),

    // Dashboard

    getDashboard: builder.query({
      query: () => 'dashboard/',
      providesTags: ['Dashboard'],
    }),

    getSalesReport: builder.query({
      query: () => 'dashboard/sales/',
    }),
  }),
});

export const {
  useRegisterMutation,
  useLoginMutation,
  useLogoutMutation,
  useMeQuery,

  useGetCategoriesQuery,
  useCreateCategoryMutation,
  useUpdateCategoryMutation,
  useDeleteCategoryMutation,

  useGetMenuQuery,
  useCreateFoodMutation,
  useUpdateFoodMutation,
  useDeleteFoodMutation,

  useGetCartQuery,
  useAddCartItemMutation,
  useUpdateCartItemMutation,
  useRemoveCartItemMutation,

  useGetOrdersQuery,
  useGetOrderQuery,
  usePlaceOrderMutation,
  useUpdateOrderStatusMutation,

  useGetTablesQuery,
  useCreateTableMutation,
  useUpdateTableMutation,
  useDeleteTableMutation,

  useGetBillsQuery,
  useRecordPaymentMutation,

  useGetDashboardQuery,
  useGetSalesReportQuery,
} = baseApi;