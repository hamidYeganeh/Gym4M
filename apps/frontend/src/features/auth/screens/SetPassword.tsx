import { AuthHeading } from "../components/AuthHeading";
import { SetPasswordForm } from "../forms/SetPasswordForm/SetPasswordForm";
import { messages } from "../messages";
export default function SetPassword({ role }: { role: "admin" | "business" }) {
  return (
    <section>
      <AuthHeading role={role} title={messages["set-password"]} />
      <SetPasswordForm role={role} />
    </section>
  );
}
