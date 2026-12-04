import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { QUALITY_CONTROL_API } from "../../Api";
import secureLocalStorage from "react-secure-storage";

const BASE_URL = process.env.REACT_APP_SERVER_URL;

const QualityControlApi = createApi({
  reducerPath: "qualityControl",
  baseQuery: fetchBaseQuery({
    baseUrl: BASE_URL,
  }),
  tagTypes: ["QualityControl"],
  endpoints: (builder) => ({
    getQuality: builder.query({
      query: () => {
        const selectedBranch = secureLocalStorage.getItem("selectedBranchCode");
        return {
          url: QUALITY_CONTROL_API,
          method: "GET",
          params: { branch: selectedBranch },
          headers: {
            "Content-type": "application/json; charset=UTF-8",
          },
        };
      },
      providesTags: ["QualityControl"],
    }),
    updateQuality: builder.mutation({
      query: (payload) => {
        const { id, ...body } = payload;
        return {
          url: `${QUALITY_CONTROL_API}`,
          method: "PUT",
          body,
        };
      },
      invalidatesTags: ["QualityControl"],
    }),
    getDocId: builder.query({
      query: ({ companyName }) => {
        return {
          url: `${QUALITY_CONTROL_API}/${companyName}/getDocId`,
          method: "GET",
          headers: {
            "Content-type": "application/json; charset=UTF-8",
          },
        };
      },
      providesTags: ["QualityControl"],
    }),
  }),
});

export const {
  useGetQualityQuery,
  useUpdateQualityMutation,
  useGetDocIdQuery,
} = QualityControlApi;

export default QualityControlApi;
