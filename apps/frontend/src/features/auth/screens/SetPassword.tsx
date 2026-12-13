import { AuthHeading } from "../components/AuthHeading";
import { SetPasswordForm } from "../forms/SetPasswordForm/SetPasswordForm";
import { messages } from "../messages";
export default function SetPassword() {
  return (
    <section>
      <AuthHeading role="business" title={messages["set-password"]} />
      <SetPasswordForm />
    </section>
  );
}
