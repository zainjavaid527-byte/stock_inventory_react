import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../api/api";

export interface SubCategory {
    id: number;
    name: string;
    category_id: number;
}

interface SubCategoryState {
    data: SubCategory[];
    loading: boolean;
    error: string | null;
}

const initialState: SubCategoryState = {
    data: [],
    loading: false,
    error: null,
};

// GET sub categories
export const getSubCategories = createAsyncThunk<
    SubCategory[],
    void,
    { rejectValue: string }
>("subCategory/getSubCategories", async (_, { rejectWithValue }) => {
    try {
        const res = await api.get("/sub_categories/show");
        return res.data;
    } catch (err: any) {
        return rejectWithValue("Failed to load sub categories");
    }
});

const subCategorySlice = createSlice({
    name: "subCategory",
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(getSubCategories.pending, (state) => {
                state.loading = true;
            })
            .addCase(getSubCategories.fulfilled, (state, action) => {
                state.loading = false;
                state.data = action.payload;
            })
            .addCase(getSubCategories.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload ?? "Error";
            });
    },
});

export default subCategorySlice.reducer;
