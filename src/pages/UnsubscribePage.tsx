import { useEffect, useState, type FormEvent } from "react";
import { Link, useSearchParams } from "react-router-dom";
import Layout from "../components/Layout.tsx";
import { unsubscribe } from "../lib/api";

export default function UnsubscribePage() {
  const [params] = useSearchParams();
  const token = params.get("token");
  const emailParam = params.get("email");
  const [email, setEmail] = useState(emailParam ?? "");
  const [status, setStatus] = useState<"idle" | "working" | "done" | "error">(
    token || emailParam ? "working" : "idle",
  );
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!token && !emailParam) return;
    let cancelled = false;

    async function run() {
      try {
        await unsubscribe({ token, email: emailParam });
        if (cancelled) return;
        setStatus("done");
        setMessage("You have been removed from all course emails.");
      } catch (err) {
        if (cancelled) return;
        setStatus("error");
        setMessage(
          err instanceof Error
            ? err.message
            : "Could not complete unsubscribe. Please try again.",
        );
      }
    }

    void run();
    return () => {
      cancelled = true;
    };
  }, [token, emailParam]);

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
        err instanceof Error ? err.message : "Could not complete unsubscribe. Please try again.",
      );
    }
  }

  return (
    <Layout>
      <div className="mx-auto max-w-xl px-5 py-16">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-blue">
          Email preferences
        </p>
        <h1 className="mt-3 font-serif text-5xl">Unsubscribe</h1>

        {status === "working" ? (
          <p className="mt-6 text-muted">Removing you from course emails...</p>
        ) : null}

        {status === "done" ? (
          <div className="mt-6 rounded-3xl border hairline bg-sage p-6">
            <p className="text-lg">{message}</p>
            <Link to="/" className="mt-4 inline-flex text-sm text-blue">
              Return to Drainers and Drivers
            </Link>
            <Link to="/opt-out" className="mt-2 block text-sm text-blue">
              More ways to opt out
            </Link>
          </div>
        ) : null}

        {status === "idle" || status === "error" ? (
          <form onSubmit={onSubmit} className="mt-8 rounded-3xl border hairline bg-sage p-6">
            <p className="text-muted">
              Enter the email address you used for the course. We will remove it from all course
              emails.
            </p>
            <label className="mt-5 block text-sm">
              Email address
              <input
                required
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className="mt-2 w-full rounded-2xl border hairline bg-paper px-4 py-3"
              />
            </label>
            <button
              type="submit"
              className="mt-5 rounded-full bg-blue px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-2"
            >
              Unsubscribe
            </button>
            {status === "error" ? <p className="mt-3 text-sm text-blue">{message}</p> : null}
          </form>
        ) : null}
      </div>
    </Layout>
  );
}
