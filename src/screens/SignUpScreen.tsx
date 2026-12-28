
import { useState } from "react";

interface SignUpScreenProps {
  onSwitchToSignIn: () => void;
  onSocialAuth: (provider: "google" | "apple") => void;
}

function SignUpScreen({
  onSwitchToSignIn,
  onSocialAuth,
}: SignUpScreenProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!name || !email || !password) {
      alert("Please fill in all fields");
      return;
    }

    alert("Account created successfully!");
  };

  return (
    <section className="flex min-h-[70vh] items-center justify-center px-4 py-10">

      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-lg">

        <h1 className="mb-2 text-3xl font-bold text-gray-900">
          Create Account
        </h1>

        <p className="mb-6 text-gray-500">
          Join Bharat Commerce & Pay
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">

          <input
            type="text"
            placeholder="Full Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded-lg border border-gray-300 p-3 outline-none focus:border-blue-500"
            required
          />

          <input
            type="email"
            placeholder="Email Address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-lg border border-gray-300 p-3 outline-none focus:border-blue-500"
            required
          />

          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-lg border border-gray-300 p-3 outline-none focus:border-blue-500"
            required
          />

          <button
            type="submit"
            className="w-full rounded-lg bg-blue-600 p-3 font-semibold text-white hover:bg-blue-700"
          >
            Create Account
          </button>

        </form>

        <div className="my-5 text-center text-gray-500">
          Or sign up with
        </div>

        <div className="flex gap-3">

          <button
            type="button"
            onClick={() => onSocialAuth("google")}
            className="flex-1 rounded-lg border p-3 hover:bg-gray-50"
          >
            Google
          </button>

          <button
            type="button"
            onClick={() => onSocialAuth("apple")}
            className="flex-1 rounded-lg border p-3 hover:bg-gray-50"
          >
            Apple
          </button>

        </div>

        <p className="mt-6 text-center text-sm text-gray-600">
          Already have an account?{" "}
          <button
            onClick={onSwitchToSignIn}
            className="font-semibold text-blue-600"
          >
            Sign In
          </button>
        </p>

      </div>

    </section>
  );
}

export default SignUpScreen;
