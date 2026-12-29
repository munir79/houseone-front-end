"use client";

import { useState } from "react";
import { AlertTriangle, CheckCircle2, FlaskConical, KeyRound, Power, ShieldCheck, XCircle } from "lucide-react";
import { toast } from "sonner";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Modal from "@/components/ui/Modal";
import Skeleton from "@/components/ui/Skeleton";
import { cn } from "@/lib/cn";
import { getErrorMessage } from "@/lib/getErrorMessage";
import { dateText } from "@/lib/staffBilling";
import { useFinishBillingSwitchMutation, useGetBillingSwitchQuery, useStartBillingSwitchMutation } from "@/redux/api/staffApi";

// ok — সবুজ ✓; test — sandbox (ভুল নয়, শুধু জানানো); না হলে লাল
const Fact = ({ ok, test = false, children }) => (
  <li className="flex items-center gap-2 text-sm">
    {ok ? <CheckCircle2 className="h-4 w-4 shrink-0 text-success" aria-hidden="true" /> : test ? <FlaskConical className="h-4 w-4 shrink-0 text-info" aria-hidden="true" /> : <XCircle className="h-4 w-4 shrink-0 text-danger" aria-hidden="true" />}
    {children}
  </li>
);

// Payment switch — চালু/বন্ধ; শব্দ লিখে, তারপর email কোড
const SwitchPanel = () => {
  const { data, isLoading } = useGetBillingSwitchQuery();
  const [startSwitch, { isLoading: isSending }] = useStartBillingSwitchMutation();
  const [finishSwitch, { isLoading: isSaving }] = useFinishBillingSwitchMutation();
  const [step, setStep] = useState(null);
  const [confirm, setConfirm] = useState("");
  const [otp, setOtp] = useState("");
  const view = data?.data;

  if (isLoading || !view) return <Skeleton className="h-72 w-full rounded-2xl" />;
  const action = view.live ? "off" : "on";
  const word = view.words[action];
  const blocked = action === "on" && !view.keysReady;

  const close = () => {
    setStep(null);
    setConfirm("");
    setOtp("");
  };
  const sendCode = async () => {
    try {
      const result = await startSwitch({ action, confirm }).unwrap();
      setStep({ email: result.data.email });
      toast.success("Code sent to your email");
    } catch (err) {
      toast.error(getErrorMessage(err, "Couldn't send the code"));
    }
  };
  const finish = async () => {
    try {
      await finishSwitch({ action, confirm, otp }).unwrap();
      toast.success(action === "on" ? "Payments are ON" : "Payments are OFF — everyone is free again");
      close();
    } catch (err) {
      toast.error(getErrorMessage(err, "Couldn't change the switch"));
    }
  };

  return (
    <div data-billing-switch className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_340px]">
      <section className="flex flex-col gap-5 rounded-2xl bg-surface p-5 shadow-card ring-1 ring-border sm:p-6">
        <div className="flex items-center gap-4">
          <span className={cn("flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl", view.live ? "bg-success-soft text-success-foreground" : "bg-warning-soft text-warning-foreground")}>
            <Power className="h-7 w-7" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p data-switch-state className="text-xl font-bold">
              {view.live ? "Payments are ON" : "Payments are OFF"}
            </p>
            <p className="text-sm text-muted">{view.live ? `Since ${dateText(view.liveAt)}. Trials and packages are counting.` : "Everyone has every feature for free (Launch)."}</p>
          </div>
        </div>

        {view.live ? (
          <p className="flex items-start gap-2 rounded-xl bg-warning-soft px-4 py-3 text-sm text-warning-foreground">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            Turning off gives everyone every feature again. Paid time is kept. If you turn it on later, trials start again from that day.
          </p>
        ) : (
          <div className="flex flex-col gap-2 rounded-xl bg-canvas px-4 py-3 text-sm">
            <p className="font-semibold">When you turn it on, from today:</p>
            <ul data-switch-preview className="flex flex-col gap-1 text-muted">
              <li>
                <span className="font-bold text-foreground tabular-nums">{view.preview?.owners ?? 0}</span> House and Market owners start their 80-day trial
              </li>
              <li>
                <span className="font-bold text-foreground tabular-nums">{view.preview?.providers ?? 0}</span> mistri, vehicle and engineer profiles start their 30-day trial
              </li>
              <li>New users start their trial the day they first use Grihox.</li>
            </ul>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-3">
          <Button variant={view.live ? "danger" : "primary"} data-switch-open disabled={blocked} onClick={() => setStep({})}>
            <Power className="h-4 w-4" aria-hidden="true" />
            {view.live ? "Turn payments off" : "Turn payments on"}
          </Button>
          {blocked && <p className="text-sm text-danger">Set the bKash keys on the server first.</p>}
        </div>
      </section>

      <section className="flex flex-col gap-4 rounded-2xl bg-surface p-5 shadow-card ring-1 ring-border">
        <h2 className="flex items-center gap-2 text-base font-bold">
          <KeyRound className="h-4 w-4 text-primary" aria-hidden="true" />
          bKash
        </h2>
        <ul className="flex flex-col gap-2.5">
          <Fact ok={view.mode === "live"} test>
            Mode: <span data-bkash-mode className="font-semibold">{view.mode === "live" ? "Live (real money)" : "Sandbox (test money)"}</span>
          </Fact>
          <Fact ok={view.keysReady}>{view.keysReady ? "Keys are set on the server" : "Keys are missing on the server"}</Fact>
        </ul>
        <p className="flex items-start gap-2 text-xs text-muted">
          <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" aria-hidden="true" />
          Keys are never shown here. Live mode needs the production server and BKASH_MODE=live.
        </p>
      </section>

      {step && (
        <Modal title={view.live ? "Turn payments off" : "Turn payments on"} onClose={close}>
          <div className="flex flex-col gap-4">
            {!step.email ? (
              <>
                <p className="text-sm text-muted">
                  This changes what every user pays. Type <span className="font-mono font-bold text-foreground">{word}</span> to continue. We will email you a code.
                </p>
                <Input id="switchWord" label="Confirm" value={confirm} onChange={(e) => setConfirm(e.target.value)} autoComplete="off" />
                <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                  <Button variant="secondary" onClick={close}>
                    Cancel
                  </Button>
                  <Button data-switch-send disabled={confirm.trim().toUpperCase() !== word} isLoading={isSending} onClick={sendCode}>
                    Email me a code
                  </Button>
                </div>
              </>
            ) : (
              <>
                <p className="text-sm text-muted">We sent a 6-digit code to {step.email}.</p>
                <Input id="switchCode" label="Code" inputMode="numeric" maxLength={6} value={otp} onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))} autoComplete="one-time-code" />
                <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                  <Button variant="secondary" onClick={close}>
                    Cancel
                  </Button>
                  <Button variant={view.live ? "danger" : "primary"} data-switch-finish disabled={otp.length !== 6} isLoading={isSaving} onClick={finish}>
                    {view.live ? "Turn off" : "Turn on"}
                  </Button>
                </div>
              </>
            )}
          </div>
        </Modal>
      )}
    </div>
  );
};

export default SwitchPanel;
