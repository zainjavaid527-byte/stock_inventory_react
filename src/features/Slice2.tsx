import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../api/api";

interface CategoryState {
    loading: boolean;
    success: boolean;
    error: null | string | Record<string, string[]>; // Laravel validation errors
    data: Array<{ id: number; name: string;  }>;
}

interface CategoryPayload {
    id?: number; // For update
    name: string;

}

const initialState: CategoryState = {
    loading: false,
    success: false,
    error: null,
    data: [],
};

// --- Insert Category ---
export const insertCategory = createAsyncThunk(
    "category/insertCategory",
    async (data: CategoryPayload, { rejectWithValue }) => {
        try {
            const res = await api.post("/categories/store", data);
            return res.data;
        } catch (err: any) {
            // Laravel validation error
            if (err.response && err.response.status === 422) {
                return rejectWithValue(err.response.data.errors);
            }
            return rejectWithValue(err.message || "Error occurred");
        }
    }
);

// --- Get Category ---
export const getCategory = createAsyncThunk(
    "category/fetchCategory",
    async (_, { rejectWithValue }) => {
        try {
            const res = await api.get("/categories/show");
            return res.data;
        } catch (err: any) {
            return rejectWithValue(err.response?.data?.message || "Error occurred");
        }
    }
);

// --- Update Category ---
export const updateCategory = createAsyncThunk(
    "category/updateCategory",
    async (data: CategoryPayload, { rejectWithValue }) => {
        try {
            if (!data.id) throw new Error("ID is required for update");
            const res = await api.post(`/categories/update/${data.id}`, { name: data.name });
            return res.data;
        } catch (err: any) {
            if (err.response && err.response.status === 422) {
                return rejectWithValue(err.response.data.errors);
            }
            return rejectWithValue(err.message || "Error updating category");
        }
    }
);

// --- Delete Category ---
export const deleteCategory = createAsyncThunk<
  number, // return deleted category id
  number, // payload is category id
  { rejectValue: any }
>(
  "category/deleteCategory",
  async (id, { rejectWithValue }) => {
    try {
      await api.delete(`/categories/delete/${id}`);
      return id;
    } catch (err: any) {
      return rejectWithValue(err.response?.data || "Error deleting category");
    }
  }
);


const categorySlice = createSlice({
    name: "category",
    initialState,
    reducers: {
        resetCategory: (state) => {
            state.loading = false;
            state.success = false;
            state.error = null;
        },
    },
    extraReducers: (builder) => {

        // INSERT
        builder.addCase(insertCategory.pending, (state) => {
            state.loading = true;
            state.success = false;
            state.error = null;
        });

        builder.addCase(insertCategory.fulfilled, (state) => {
            state.loading = false;
            state.success = true;
            state.error = null;
        });

        builder.addCase(insertCategory.rejected, (state, action) => {
            state.loading = false;
            state.success = false;

            // Validation errors or general error
            state.error =
                (action.payload as Record<string, string[]>) ||
                action.error.message ||
                "Error occurred";
        });

        // GET
        builder.addCase(getCategory.pending, (state) => {
            state.loading = true;
            state.error = null;
        });

        builder.addCase(getCategory.fulfilled, (state, action) => {
            state.loading = false;
            state.data = action.payload;
        });

        builder.addCase(getCategory.rejected, (state, action) => {
            state.loading = false;
            state.error =
                (action.payload as string) ||
                action.error.message ||
                "Error occurred";
        });

          // --- UPDATE ---
        builder.addCase(updateCategory.pending, (state) => {
            state.loading = true;
            state.success = false;
            state.error = null;
        });
        builder.addCase(updateCategory.fulfilled, (state, action) => {
            state.loading = false;
            state.success = true;
            state.error = null;
            // Update category in data array
            const index = state.data.findIndex((c) => c.id === action.payload.id);
            if (index !== -1) state.data[index] = action.payload;
        });
        builder.addCase(updateCategory.rejected, (state, action) => {
            state.loading = false;
            state.success = false;
            state.error =
                (action.payload as Record<string, string[]>) ||
                action.error.message ||
                "Error updating category";
        });

            // --- DELETE ---
        builder.addCase(deleteCategory.pending, (state) => {
        state.loading = true;
        state.error = null;
        });

        builder.addCase(deleteCategory.fulfilled, (state, action) => {
        state.loading = false;
        state.data = state.data.filter(c => c.id !== action.payload);
        });

        builder.addCase(deleteCategory.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || "Error deleting category";
        });

    },
});

export const { resetCategory } = categorySlice.actions;
export default categorySlice.reducer;
