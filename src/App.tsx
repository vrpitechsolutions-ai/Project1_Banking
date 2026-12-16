import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import LoginScreen from "./screens/LoginScreen";

function App() {
  return (
    <div className="flex min-h-screen flex-col bg-[#F8F8FC]">

      {/* NAVBAR */}
      <Navbar />

      {/* LOGIN SCREEN */}
      <LoginScreen />

      {/* FOOTER */}
      <Footer />

    </div>
  );
}

export default App;