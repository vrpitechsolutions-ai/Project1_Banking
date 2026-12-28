
import { useState } from "react";

interface SocialAuthScreenProps {
  provider: "google" | "apple";
  onBack: () => void;
  onSuccess: (email: string) => void;
}

function SocialAuthScreen({
  provider,
  onBack,
  onSuccess,
}: SocialAuthScreenProps) {
  const [email, setEmail] = useState("");

  const providerName =
    provider === "google" ? "Google" : "Apple";

  const handleContinue = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!email.trim()) {
      alert("Please enter your email address");
      return;
    }

    onSuccess(email);
  };

  return (
    <section className="flex min-h-[70vh] items-center justify-center bg-[#F8F8FC] px-4 py-10">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-lg">

        <div className="mb-6 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-blue-50 text-3xl font-bold text-blue-600">
            {provider === "google" ? "G" : "A"}
          </div>

          <h1 className="text-2xl font-bold text-gray-900">
            Continue with {providerName}
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Enter your email to continue.
          </p>
        </div>

        <form onSubmit={handleContinue} className="space-y-4">

          <input
            type="email"
            placeholder="Enter your email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="w-full rounded-lg border border-gray-300 p-3 outline-none focus:border-blue-500"
          />

          <button
            type="submit"
            className="w-full rounded-lg bg-blue-600 p-3 font-semibold text-white hover:bg-blue-700"
          >
            Continue
          </button>

        </form>

        <button
          type="button"
          onClick={onBack}
          className="mt-5 w-full text-center text-sm font-semibold text-blue-600"
        >
          Back to Login
        </button>

      </div>
    </section>
  );
}

export default SocialAuthScreen;
