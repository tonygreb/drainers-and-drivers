import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import Layout from "../components/Layout";
import { unsubscribe } from "../lib/api";

export default function OptOutPage() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "working" | "done" | "error">("idle");
  const [message, setMessage] = useState("");

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("working");
    try {
      await unsubscribe({ email });
      setStatus("done");
      setMessage("You have been removed from all course emails.");
    } catch (err) {
      setStatus("error");
      setMessage(
        err instanceof Error ? err.message : "Could not complete opt out. Please try again.",
      );
    }
  }

  return (
    <Layout>
      <div className="mx-auto max-w-3xl px-5 py-14">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-blue">Email</p>
        <h1 className="mt-3 font-serif text-5xl">How to Opt Out</h1>
        <div className="mt-8 space-y-5 text-[1.05rem] leading-7 text-muted">
          <p>
            When you enroll, you first receive a confirmation email. After you confirm, you receive
            5 daily course lesson emails, one each day. If you later opt in, you may also receive
            occasional future updates from Tony Grebmeier.
          </p>
          <h2 className="font-serif text-3xl text-ink">Ways to opt out</h2>
          <ol className="list-decimal space-y-3 pl-5">
            <li>Use the one-click unsubscribe link in the footer of every course email.</li>
            <li>
              Use your mail client's one-click unsubscribe option. Course emails support RFC 8058
              List-Unsubscribe headers.
            </li>
            <li>Enter your email below. We will add it to the unsubscribe list immediately.</li>
          </ol>
        </div>

        {status === "done" ? (
          <div className="mt-8 rounded-3xl border hairline bg-sage p-6">
            <p className="text-lg text-ink">{message}</p>
            <Link to="/" className="mt-4 inline-flex text-sm text-blue">
              Return to Drainers and Drivers
            </Link>
          </div>
        ) : (
          <form onSubmit={onSubmit} className="mt-8 rounded-3xl border hairline bg-sage p-6">
            <label className="block text-sm text-ink" htmlFor="opt-out-email">
              Email address
              <input
                id="opt-out-email"
                required
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className="mt-2 w-full rounded-2xl border hairline bg-paper px-4 py-3"
              />
            </label>
            <button
              type="submit"
              disabled={status === "working"}
              className="mt-5 rounded-full bg-blue px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-2 disabled:opacity-70"
            >
              {status === "working" ? "Opting out..." : "Opt out"}
            </button>
            {status === "error" ? <p className="mt-3 text-sm text-blue">{message}</p> : null}
          </form>
        )}
      </div>
    </Layout>
  );
}
