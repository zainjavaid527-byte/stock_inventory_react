import { Link } from "react-router-dom";
import "../style/ReportNav.css"; // Import the CSS file
import { FaArrowLeft } from "react-icons/fa"; // Font Awesome back arrow

function ReportNav() {
    return (
        <div className="navi">
            <nav className="navbar">

                <ul className="navbar-menu">
                    <li><Link to="/report"> <FaArrowLeft size={20} /></Link></li>
                    <li><Link to="/sale-wise-report">Sale Wise Report</Link></li>
                    <li><Link to="/customer-wise-report">Customer Wise Report</Link></li>
                    <li><Link to="/product-wise-report">Product Wise Report</Link></li>
                    <li><Link to="/daily-monthly-report">Daily / Monthly Report</Link></li>
                    <li><Link to="/overall-report">Overall Report</Link></li>
                </ul>
            </nav>
        </div>
        );
}

export default ReportNav;
