import { configureStore } from "@reduxjs/toolkit";
import brandReducer from "../features/Slice";
import brandReducer1 from "../features/Slice2";
import brandReducer2 from "../features/Slice3";
import brandReducer3 from "../features/Slice4";
import brandReducer4 from "../features/Slice5";
import brandReducer5 from "../features/Slice6";
import brandReducer6 from "../features/Slice7";
import authReducer from "../features/Slice8";
import brandReducer7 from "../features/SliceCounter";
import brandReducer8 from "../features/CategorySlice";
import brandReducer9 from "../features/SubcategorySlice";
import brandReducer10 from "../features/AccountSlice";
import brandReducer11 from "../features/SliceCustomer";
import brandReducer12 from "../features/SliceSale";
import brandReducer13 from "../features/SliceStock";
import brandReducer14 from "../features/SliceLedgers";
import brandReducer15 from "../features/shopSlice";
import brandReducer16 from "../features/accountsSlice";
// import brandReducer7 from "../features/Slice9";

export const store = configureStore({
    reducer: {
        crud: brandReducer,
        crud1: brandReducer1,
        crud2: brandReducer2,
        crud3: brandReducer3,
        crud4: brandReducer4,
        crud5: brandReducer5,
        // crud6: brandReducer6,
        counter: brandReducer7,
        auth: authReducer,
        category: brandReducer8,
        subCategory: brandReducer9,
        account: brandReducer10,
        customer: brandReducer11,
        sale: brandReducer12,
        stock: brandReducer13,
        ledger: brandReducer14,
        shops: brandReducer15,
        accounts: brandReducer16,
        crud7: brandReducer7,
    },
});

// Types
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

// ✅ Default export for ease
export default store;
