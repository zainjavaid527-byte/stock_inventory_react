import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../api/api";



interface Supplier {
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

interface SupplierState {
    loading: boolean;
    success: boolean;
    error: any;        // << ERROR OBJECT HERE
    data: Supplier[];
}

const initialState: SupplierState = {
    loading: false,
    success: false,
    error: null,
    data: [],
};

    // --- Insert Supplier ---
    export const insertSupplier = createAsyncThunk(
        "supplier/insertSupplier",
        async (data: {id?: number; name: string; cperson: string; contact: string; address: string; reference_no: string; opening_balance?: number | null; paid_recived?: "0" | "1" | null; account_type: string;},
    { rejectWithValue }
    ) => {
            try {
                const res = await api.post("/accounts/store", data);
                return res.data;
            } catch (err: any) {
                return rejectWithValue(err.response?.data || "Error inserting supplier");
            }
        }
    );

    // --- Get Suppliers ---
    export const getSuppliers = createAsyncThunk<Supplier[], void, { rejectValue: any }>(
        "supplier/getSuppliers",
        async (_, { rejectWithValue }) => {
            try {
                const res = await api.get("/accounts/show/supplier");
                return res.data as Supplier[];
            } catch (err: any) {
                return rejectWithValue(err.response?.data || "Error fetching suppliers");
            }
        }
    );




    // --- Update Supplier ---
    export const updateSupplier = createAsyncThunk<
    Supplier, // Return type
    { id: number; name: string; cperson: string; contact: string; address: string; reference_no: string; opening_balance?: number | null; paid_recived?: "0" | "1" | null; account_type: string }, // Payload type
    { rejectValue: any }
    >(
    "supplier/updateSupplier",
    async (data, { rejectWithValue }) => {
        try {
        const res = await api.post(`/accounts/update/${data.id}`, data);
        return res.data as Supplier;
        } catch (err: any) {
        return rejectWithValue(err.response?.data || "Error updating supplier");
        }
    }
    );

    // --- Delete Supplier ---
    export const deleteSupplier = createAsyncThunk<
    number, // return type: deleted supplier id
    number, // payload type: supplier id
    { rejectValue: any }
    >(
    "supplier/deleteSupplier",
    async (id, { rejectWithValue }) => {
        try {
        await api.delete(`/accounts/delete/${id}`);
        return id;
        } catch (err: any) {
        return rejectWithValue(err.response?.data || "Error deleting supplier");
        }
    }
    );


const supplierSlice = createSlice({
    name: "crud3",
    initialState,
    reducers: {
        resetSupplier: (state) => {
            state.loading = false;
            state.success = false;
            state.error = null;
        },
        resetSuppliersData: (state) => {
            state.data = [];
        }
    },
    extraReducers: (builder) => {

        // ---------------- INSERT SUPPLIER ----------------
        builder.addCase(insertSupplier.pending, (state) => {
            state.loading = true;
            state.success = false;
            state.error = null;
        });

        builder.addCase(insertSupplier.fulfilled, (state) => {
            state.loading = false;
            state.success = true;
        });

        builder.addCase(insertSupplier.rejected, (state, action) => {
            state.loading = false;
            const payload = action.payload as any;

            // Laravel Validation Error → ERROR OBJECT
            if (payload?.errors) {
                state.error = payload.errors;  // << YAHAN OBJECT STORE HO RHA
                return;
            }

            // Laravel Custom Message
            if (payload?.message) {
                state.error = { general: payload.message };
                return;
            }

            // String Error
            if (typeof payload === "string") {
                state.error = { general: payload };
                return;
            }

            state.error = { general: "Error inserting supplier" };
        });



        // ---------------- GET SUPPLIERS ----------------
        builder.addCase(getSuppliers.pending, (state) => {
            state.loading = true;
            state.error = null;
        });

        builder.addCase(getSuppliers.fulfilled, (state, action) => {
            state.loading = false;
            state.data = action.payload;
        });

        builder.addCase(getSuppliers.rejected, (state, action) => {
            state.loading = false;

            const payload = action.payload as any;

            if (payload?.message) {
                state.error = { general: payload.message };
            } else if (typeof payload === "string") {
                state.error = { general: payload };
            } else {
                state.error = { general: "Error fetching suppliers" };
            }
        });

    

            // --- UPDATE SUPPLIER ---
        builder.addCase(updateSupplier.pending, (state) => {
        state.loading = true;
        state.success = false;
        state.error = null;
        });
        builder.addCase(updateSupplier.fulfilled, (state, action) => {
        state.loading = false;
        state.success = true;
        // Update the supplier in state.data
        const index = state.data.findIndex((s) => s.id === action.payload.id);
        if (index !== -1) state.data[index] = action.payload;
        });
        builder.addCase(updateSupplier.rejected, (state, action) => {
        state.loading = false;
        const payload = action.payload as any;
        if (payload?.errors) state.error = payload.errors;
        else if (payload?.message) state.error = { general: payload.message };
        else if (typeof payload === "string") state.error = { general: payload };
        else state.error = { general: "Error updating supplier" };
        });


        // --- DELETE SUPPLIER ---
        builder.addCase(deleteSupplier.pending, (state) => {
        state.loading = true;
        state.success = false;
        state.error = null;
        });

        builder.addCase(deleteSupplier.fulfilled, (state, action) => {
        state.loading = false;
        state.success = true;
        // Remove supplier from state.data
        state.data = state.data.filter((s) => s.id !== action.payload);
        });

        builder.addCase(deleteSupplier.rejected, (state, action) => {
        state.loading = false;
        const payload = action.payload as any;
        if (payload?.errors) state.error = payload.errors;
        else if (payload?.message) state.error = { general: payload.message };
        else if (typeof payload === "string") state.error = { general: payload };
        else state.error = { general: "Error deleting supplier" };
        });

    },
});

export const { resetSupplier, resetSuppliersData } = supplierSlice.actions;
export default supplierSlice.reducer;
