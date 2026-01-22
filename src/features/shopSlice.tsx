import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../api/api";

export interface Shop {
  id?: number;
  name: string;
  cperson: string;
  contact: string;
  address: string;
  reference_no: string;
  opening_balance?: number;
  paid_recived?: "0" | "1";
  account_type: string;
  created_at: string;
  updated_at: string;
}

interface ShopState {
  data: Shop[];
  loading: boolean;
  error: any;
}

const initialState: ShopState = {
  data: [],
  loading: false,
  error: null,
};

// --- Get Shops ---
export const getShop = createAsyncThunk<Shop[], void, { rejectValue: any }>(
  "shops/getShop",
  async (_, { rejectWithValue }) => {
    try {
      const res = await api.get("/accounts/show/shop");
      return res.data as Shop[];
    } catch (err: any) {
      return rejectWithValue(err.response?.data || "Error fetching shops");
    }
  }
);

const shopsSlice = createSlice({
  name: "shops",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(getShop.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getShop.fulfilled, (state, action) => {
        state.loading = false;
        state.data = action.payload;
      })
      .addCase(getShop.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Error fetching shops";
      });
  },
});

export default shopsSlice.reducer;
