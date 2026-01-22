// import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
// import api from "../api/api"; // axios instance

// // ==============================
// // TYPES
// // ==============================
// interface SalePayload {
//   customer_name: string;
//   phone: string;
//   sale_type: string;
// }

// interface SaleState {
//   loading: boolean;
//   success: boolean;
//   error: string | null;
//   sale: any;
// }

// // ==============================
// // INITIAL STATE
// // ==============================
// const initialState: SaleState = {
//   loading: false,
//   success: false,
//   error: null,
//   sale: null,
// };

// // ==============================
// // ASYNC THUNK
// // ==============================
// export const saleSend = createAsyncThunk(
//   "sale/saleSend",
//   async (data: SalePayload, { rejectWithValue }) => {
//     try {
//       const response = await api.post("/saleSend", data);
//       return response.data;
//     } catch (error: any) {
//       return rejectWithValue(
//         error.response?.data?.message || "Sale insert failed"
//       );
//     }
//   }
// );

// // ==============================
// // SLICE
// // ==============================
// const saleSlice = createSlice({
//   name: "crud7",
//   initialState,
//   reducers: {
//     resetSale: (state) => {
//       state.loading = false;
//       state.success = false;
//       state.error = null;
//       state.sale = null;
//     },
//   },
//   extraReducers: (builder) => {
//     builder
//       // pending
//       .addCase(saleSend.pending, (state) => {
//         state.loading = true;
//         state.success = false;
//         state.error = null;
//       })
//       // fulfilled
//       .addCase(saleSend.fulfilled, (state, action) => {
//         state.loading = false;
//         state.success = true;
//         state.sale = action.payload.data;
//       })
//       // rejected
//       .addCase(saleSend.rejected, (state, action) => {
//         state.loading = false;
//         state.success = false;
//         state.error = action.payload as string;
//       });
//   },
// });

// export const { resetSale } = saleSlice.actions;
// export default saleSlice.reducer;
