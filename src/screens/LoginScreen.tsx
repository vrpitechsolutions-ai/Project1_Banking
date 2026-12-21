import InfoPanel from "../components/InfoPanel";
import LoginForm from "../components/LoginForm";

type LoginScreenProps = {
  onSwitchToSignUp: () => void;
  onSocialAuth: (provider: "google" | "apple") => void;
  onOpenResetPassword: (email: string) => void;
};

function LoginScreen({
  onSwitchToSignUp,
  onSocialAuth,
  onOpenResetPassword,
}: LoginScreenProps) {
  return (
    <main className="flex flex-1 items-center justify-center px-4 py-8 sm:px-6 lg:py-10">
      <div className="flex w-full max-w-[800px] flex-col overflow-hidden rounded-[20px] border border-slate-200/80 bg-white shadow-[0_20px_50px_-12px_rgba(9,41,107,0.12)] lg:flex-row">
        <div className="flex w-full shrink-0 bg-[#09296b] lg:w-[44%] [&>*]:w-full [&>*]:h-full [&>*]:rounded-none">
          <InfoPanel />
        </div>

        <div className="flex w-full min-w-0 flex-1 bg-white lg:w-[56%] [&>*]:w-full [&>*]:h-full">
          <LoginForm
            onSwitchToSignUp={onSwitchToSignUp}
            onSocialAuth={onSocialAuth}
            onOpenResetPassword={onOpenResetPassword}
          />
        </div>
      </div>
    </main>
  );
}

export default LoginScreen;