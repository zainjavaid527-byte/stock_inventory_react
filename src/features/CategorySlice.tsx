import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../api/api"; // axios instance

export interface Category {
    id: number;
    name: string;
}

interface CategoryState {
    data: Category[];
    loading: boolean;
    error: string | null;
}

const initialState: CategoryState = {
    data: [],
    loading: false,
    error: null,
};

// GET categories
export const getCategories = createAsyncThunk<
    Category[],
    void,
    { rejectValue: string }
>("category/getCategories", async (_, { rejectWithValue }) => {
    try {
        const res = await api.get("/categories/show");
        return res.data;
    } catch (err: any) {
        return rejectWithValue("Failed to load categories");
    }
});

const categorySlice = createSlice({
    name: "category",
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(getCategories.pending, (state) => {
                state.loading = true;
            })
            .addCase(getCategories.fulfilled, (state, action) => {
                state.loading = false;
                state.data = action.payload;
            })
            .addCase(getCategories.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload ?? "Error";
            });
    },
});

export default categorySlice.reducer;
