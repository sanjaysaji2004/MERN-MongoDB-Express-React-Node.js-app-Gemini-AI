import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Login from "./components/Login";
import Signup from "./components/Signup";
import Dashboard from "./components/Dashboard";
import AddDocument from "./pages/AddDocument";
import EditDocument from "./pages/EditDocument";

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/add-document" element={<AddDocument />} />
        <Route path="/edit-document/:id" element={<EditDocument />} />

      </Routes>
    </Router>
  );
}

export default App;
