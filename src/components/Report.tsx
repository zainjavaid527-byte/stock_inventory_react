import { Link } from "react-router-dom";
import "../style/Report.css"; // Import the CSS file

function Report() {
    return (
        <ul className="report-list">
            <li>
                <Link to="/sale-wise-report">Sale Wise Report</Link>
            </li>
            <li>
                <Link to="/customer-wise-report">Customer Wise Report</Link>
            </li>
            <li>
                <Link to="/product-wise-report">Product Wise Report</Link>
            </li>
            <li>
                <Link to="/daily-monthly-report">Daily Monthly Report</Link>
            </li>
            <li>
                <Link to="/overall-report">Overall Report</Link>
            </li>
        </ul>
    );
}

export default Report;
