import { createBrowserRouter } from "react-router-dom";
import ProtectedRoute, { ProtectedLoginRoute } from "../components/ProtectedRoute";
import Brand from '../pages/Brand';
import BrandTable from '../pages/BrandTable';
import Category from '../pages/Category';
import CategoryTable from '../pages/CategoryTable';
import Product from '../pages/Product';
import ProductTable from '../pages/ProductTable';
import Suppliers from '../pages/Suppliers';
import SuppliersForm from '../pages/SuppliersForm';
import Purchase from '../pages/Purchase';
import Sales from '../pages/Sales';
import Stock from '../pages/Stock';
import Dashboard from '../pages/Dashboard';
import Login from '../pages/Login';
import CounterTable from '../pages/CounterTable'; 
import Counter from '../pages/Counter'; 
import Customer from '../pages/Customer'; 
import CustomerTable from '../pages/CustomerTable'; 
import Navbar from "../components/Navbar";
import SuppliersPurchasing from "../pages/SuppliersPurchasing";
import Report from "../components/Report";
import Sale_wise_report from "../reports/Sale_wise_report";
import Customer_wise_report from "../reports/Customer_wise_report";
import Product_wise_report from "../reports/Product_wise_report";
import Daily_monthly_report from "../reports/Daily_monthly_report";
import Overall_report from "../reports/Overall_report";
import ReportNav from "../components/ReportNav";
import AddSale from "../pages/AddSale";
import Payments from "../pages/Payments";

//

import SalesGenerate from "../designs/SalesGenerate";




const router = createBrowserRouter([
    {
        path: '/',
        element: (
            <ProtectedLoginRoute>
                <Login />
            </ProtectedLoginRoute>
        ),
    },
    {
        path: '/dashboard',
        element: (
            <ProtectedRoute>
                <>
                    <Navbar />
                    <Dashboard />
                </>
            </ProtectedRoute>
        ),
    },
    {
        path: '/producttable',
        element: (
            <ProtectedRoute>
                <>
                    <Navbar />
                    <ProductTable />
                </>
            </ProtectedRoute>
        ),
    },
    {
        path: '/productform',
        element: (
            <ProtectedRoute>
                <>
                    <Navbar />
                    <Product />
                </>
            </ProtectedRoute>
        ),
    },

        {
        path: '/productform/:id',
        element: (
            <ProtectedRoute>
                <>
                    <Navbar />
                    <Product />
                </>
            </ProtectedRoute>
        ),
    },
    {
        path: '/brandtable',
        element: (
            <ProtectedRoute>
                <>
                    <Navbar />
                    <BrandTable />
                </>
            </ProtectedRoute>
        ),
    },
    {
        path: '/brandform',
        element: (
            <ProtectedRoute>
                <>
                    <Navbar />
                    <Brand />
                </>
            </ProtectedRoute>
        ),
    },

        {
        path: '/brandform/:id',
        element: (
            <ProtectedRoute>
                <>
                    <Navbar />
                    <Brand />
                </>
            </ProtectedRoute>
        ),
    },
    {
        path: '/categorytable',
        element: (
            <ProtectedRoute>
                <>
                    <Navbar />
                    <CategoryTable />
                </>
            </ProtectedRoute>
        ),
    },
    {
        path: '/categoryform',
        element: (
            <ProtectedRoute>
                <>
                    <Navbar />
                    <Category />
                </>
            </ProtectedRoute>
        ),
    },

    {
    path: '/categoryform/:id', // Update mode
    element: (
        <ProtectedRoute>
        <>
            <Navbar />
            <Category />
        </>
        </ProtectedRoute>
    ),
    },
    {
        path: '/suppliers',
        element: (
            <ProtectedRoute>
                <>
                    <Navbar />
                    <Suppliers />
                </>
            </ProtectedRoute>
        ),
    },
    {
        path: '/supplierspurchasing',
        element: (
            <ProtectedRoute>
                <>
                    {/* <Navbar /> */}
                    <SuppliersPurchasing />
                </>
            </ProtectedRoute>
        ),
    },

    {
        path: '/supplierspurchasing/:id',
        element: (
            <ProtectedRoute>
                <>
                    <Navbar />
                    <SuppliersPurchasing />
                </>
            </ProtectedRoute>
        ),
    },
    {
        path: '/suppliersform/:id',
        element: (
            <ProtectedRoute>
                <>
                    <Navbar />
                    <SuppliersForm />
                </>
            </ProtectedRoute>
        ),
    },

        {
        path: '/suppliersform',
        element: (
            <ProtectedRoute>
                <>
                    <Navbar />
                    <SuppliersForm />
                </>
            </ProtectedRoute>
        ),
    },
    {
        path: '/purchase',
        element: (
            <ProtectedRoute>
                <>
                    <Navbar />
                    <Purchase />
                </>
            </ProtectedRoute>
        ),
    },
    {
        path: '/sales',
        element: (
            <ProtectedRoute>
                <>
                    <Navbar />
                    <Sales />
                </>
            </ProtectedRoute>
        ),
    },
    {
        path: '/stock',
        element: (
            <ProtectedRoute>
                <>
                    <Navbar />
                    <Stock />
                </>
            </ProtectedRoute>
        ),
    },

    // repots routes
    {
        path: '/report',
        element: (
            <ProtectedRoute>
                <>
                    <Navbar />
                    <Report />
                </>
            </ProtectedRoute>
        ),
    },

        {
        path: '/sale-wise-report',
        element: (
            <ProtectedRoute>
                <>
                    {/* <Navbar /> */}
                    <ReportNav />
                    <Sale_wise_report />
                </>
            </ProtectedRoute>
        ),
    },
    
    {
        path: '/customer-wise-report',
        element: (
            <ProtectedRoute>
                <>
                    {/* <Navbar /> */}
                    <ReportNav />
                    <Customer_wise_report />
                </>
            </ProtectedRoute>
        ),
    },

    {
        path: '/product-wise-report',
        element: (
            <ProtectedRoute>
                <>
                    {/* <Navbar /> */}
                    <ReportNav />
                    <Product_wise_report />
                </>
            </ProtectedRoute>
        ),
    },

    {
        path: '/daily-monthly-report',
        element: (
            <ProtectedRoute>
                <>
                    {/* <Navbar /> */}
                    <ReportNav />
                    <Daily_monthly_report />
                </>
            </ProtectedRoute>
        ),
    },

    {
        path: '/overall-report',
        element: (
            <ProtectedRoute>
                <>
                    {/* <Navbar /> */}
                    <ReportNav />
                    <Overall_report />
                </>
            </ProtectedRoute>
        ),
    },

    // crud

    {
        path: '/countertable',
        element: (
            <ProtectedRoute>
                <>
                    <Navbar />
                    <CounterTable />
                </>
            </ProtectedRoute>
        ),
    },
    
    {
        path: '/counter',
        element: (
            <ProtectedRoute>
                <>
                    <Navbar />
                    <Counter />
                </>
            </ProtectedRoute>
        ),
    },

    {
        path: '/counter/:id',
        element: (
            <ProtectedRoute>
                <>
                    <Navbar />
                    <Counter />
                </>
            </ProtectedRoute>
        ),
    },

    {
        path: '/customer',
        element: (
            <ProtectedRoute>
                <>
                    <Navbar />
                    <Customer />
                </>
            </ProtectedRoute>
        ),
    },

    {
        path: '/customer/:id',
        element: (
            <ProtectedRoute>
                <>
                    <Navbar />
                    <Customer />
                </>
            </ProtectedRoute>
        ),
    },    
    
    {
        path: '/customertable',
        element: (
            <ProtectedRoute>
                <>
                    <Navbar />
                    <CustomerTable />
                </>
            </ProtectedRoute>
        ),
    },    

    {
        path: '/addsale',
        element: (
            <ProtectedRoute>
                <>
                    <Navbar />
                    <AddSale />
                </>
            </ProtectedRoute>
        ),
    },  

    // {
    //     path: '/addsale/:id',
    //     element: (
    //         <ProtectedRoute>
    //             <>
    //                 <Navbar />
    //                 <AddSale />
    //             </>
    //         </ProtectedRoute>
    //     ),
    // },  

    {
        path: '/payments',
        element: (
            <ProtectedRoute>
                <>
                    {/* <Navbar /> */}
                    <Payments />
                </>
            </ProtectedRoute>
        ),
    },  
    
    {
        path: '/salesgenerate',
        element: (
            <ProtectedRoute>
                <>
                    {/* <Navbar /> */}
                    <SalesGenerate />
                </>
            </ProtectedRoute>
        ),
    },  

    {
        path: '/salesgenerate/:id',
        element: (
            <ProtectedRoute>
                <>
                    {/* <Navbar /> */}
                    <SalesGenerate />
                </>
            </ProtectedRoute>
        ),
    }, 
]);

export default router;
