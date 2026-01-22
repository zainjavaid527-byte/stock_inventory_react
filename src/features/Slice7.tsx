import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../api/api";

export interface Stock {
    id: number;
    product: string;
    sale_qty: number;
    purchase_qty: number;
    total_qty: number;
    threshold: number;
}

interface StockState {
    data: Stock[];
    loading: boolean;
    error: string | null;
}

const initialState: StockState = {
    data: [],
    loading: false,
    error: null,
};

// ====== GET STOCK API CALL ======
export const fetchStocks = createAsyncThunk("stocks/fetchStocks", async () => {
    const response = await api.get("/StockGet");
    return response.data as Stock[];
});

const stockSlice = createSlice({
    name: "crud6",
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(fetchStocks.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchStocks.fulfilled, (state, action) => {
                state.loading = false;
                state.data = action.payload;
            })
            .addCase(fetchStocks.rejected, (state, action) => {
                state.loading = false;
                state.error = action.error.message || "Failed to load stock";
            });
    },
});

export default stockSlice.reducer;
