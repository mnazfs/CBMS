import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Login from "./components/Login.jsx";
import Select from "./components/Select.jsx";
import StdReg from "./components/StdReg.jsx";
import StfReg from "./components/StfReg.jsx";
import StdDash from "./components/StdDash.jsx";
import StfDash from "./components/StfDash.jsx";
import SecDash from "./components/SecDash.jsx";
import DrvDash from "./components/DrvDash.jsx";
import EPass from "./components/EPass.jsx";
import BusSchedule from "./components/BusSchedule.jsx";
import StdProfile from "./components/StdProfile.jsx";
import TelegramStatus from "./components/TelegramStatus.jsx";
import SecNotifications from "./components/SecNotifications.jsx";
import AllocateBus from "./components/AllocateBus.jsx";
import PassValidity from "./components/PassValidity.jsx";
import StdAbsent from "./components/StdAbsent.jsx";
import BusPassRequests from "./components/BusPassRequests.jsx";
import DrvAllocation from "./components/DrvAllocation.jsx";
import DrvMaintenance from "./components/DrvMaintenance.jsx";
import StfProfile from "./components/StfProfile.jsx";
import DrvProfile from "./components/DrvProfile.jsx";
import QRScanner from "./components/QRScanner.jsx";
import FuelBillEntry from "./components/FuelBillEntry.jsx";
import MaintenanceLogs from "./components/MaintenanceLogs.jsx";
import FuelBills from "./components/FuelBills.jsx";
import ForgotPassword from "./components/ForgotPassword.jsx";
import DailyTicketRequest from "./components/DailyTicketRequest.jsx";
import ManageDailyTickets from "./components/ManageDailyTickets.jsx";

function App() {
    return (
        <Router>
            <Routes>
                <Route path="/" element={<Login />} />
                <Route path="/Select" element={<Select />} />
                <Route path="/StdReg" element={<StdReg />} />
                <Route path="/StfReg" element={<StfReg />} />
                <Route path="/StdDash" element={<StdDash />} />
                <Route path="/StfDash" element={<StfDash />} />
                <Route path="/SecDash" element={<SecDash />} />
                <Route path="/DrvDash" element={<DrvDash />} />
                <Route path="/EPass" element={<EPass />} />
                <Route path="/BusSchedule" element={<BusSchedule />} />
                <Route path="/StdProfile" element={<StdProfile />} />
                <Route path="/TelegramStatus" element={<TelegramStatus />} />
                <Route path="/SecNotifications" element={<SecNotifications />} />
                <Route path="/AllocateBus" element={<AllocateBus />} />
                <Route path="/PassValidity" element={<PassValidity />} />
                <Route path="/StdAbsent" element={<StdAbsent />} /> 
                <Route path="/BusPassRequests" element={<BusPassRequests />} />
                <Route path="/DrvAllocation" element={<DrvAllocation />} />
                <Route path="/DrvMaintenance" element={<DrvMaintenance />} />
                <Route path="/StfProfile" element={<StfProfile />} />
                <Route path="/DrvProfile" element={<DrvProfile />} />
                <Route path="/QRScanner" element={<QRScanner />} />
                <Route path="/FuelBillEntry" element={<FuelBillEntry />} />
                <Route path="/MaintenanceLogs" element={<MaintenanceLogs />} />
                <Route path="/FuelBills" element={<FuelBills />} />
                <Route path="/ForgotPassword" element={<ForgotPassword />} />
                <Route path="/DailyTicketRequest" element={<DailyTicketRequest />} />
                <Route path="/ManageDailyTickets" element={<ManageDailyTickets />} />
            </Routes>
        </Router>
    );
}

export default App;