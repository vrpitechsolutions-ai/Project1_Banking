import InfoPanel from "../components/InfoPanel";
import LoginForm from "../components/LoginForm";

function LoginScreen() {
  return (
    <main className="flex w-full flex-1 justify-center px-4 py-6">

      {/* MAIN LOGIN CONTAINER */}
      <div
        className="
          flex
          w-full
          max-w-[802px]
          flex-col
          self-start
          rounded-xl
          border
          border-gray-200
          bg-white
          shadow-lg
          lg:flex-row
        "
      >

        {/* LEFT INFORMATION PANEL */}
        <InfoPanel />

        {/* RIGHT LOGIN FORM */}
        <LoginForm />

      </div>

    </main>
  );
}

// IMPORTANT: Default export
export default LoginScreen;