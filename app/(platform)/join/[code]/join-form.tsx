"use client";

import { useContext, useState } from "react";
import { useRouter } from "next/navigation";

import { AuthContext } from "@/app/providers";
import Alert from "@/components/alert";
import AuthField from "@/components/auth-field";
import AuthModal from "@/components/auth-modal";
import Button from "@/components/ui/button";
import { updateProfile } from "@/lib/auth";
import { joinClass } from "@/lib/class/actions";
import { useClassAction } from "@/lib/class/use-class-action";
import type { User } from "@/types/proglv";

export default function JoinForm({ code, user }: { code: string; user: User | null }) {
  return (
    <>
      <div className="text-default-700">
        <p>Skolotājs redzēs:</p>
        <ul className="ms-5 list-disc">
          <li>jūsu vārdu, uzvārdu un lietotājvārdu,</li>
          <li>rezultātus uzdotajos uzdevumos,</li>
          <li>jūsu kodu uzdotajos uzdevumos.</li>
        </ul>
        <p className="mt-2">No klases jebkurā brīdī var iziet.</p>
      </div>
      {user ? <NameForm code={code} user={user} /> : <GuestButtons code={code} />}
    </>
  );
}

function GuestButtons({ code }: { code: string }) {
  const [view, setView] = useState<"login" | "register">("login");
  const [isOpen, setIsOpen] = useState(false);
  const open = (next: "login" | "register") => {
    setView(next);
    setIsOpen(true);
  };

  return (
    <div className="flex flex-col gap-3">
      <p className="text-default-700">Lai pievienotos, vajadzīgs programme.lv konts.</p>
      <div className="flex flex-wrap gap-2">
        <Button onClick={() => open("login")}>Pieslēgties</Button>
        <Button variant="success" onClick={() => open("register")}>
          Izveidot kontu
        </Button>
      </div>
      <AuthModal
        key={view}
        type={view}
        isOpen={isOpen}
        onOpenChange={setIsOpen}
        redirect={`/join/${encodeURIComponent(code)}`}
      />
    </div>
  );
}

function NameForm({ code, user }: { code: string; user: User }) {
  const router = useRouter();
  const { setUser } = useContext(AuthContext);
  const [firstname, setFirstname] = useState(user.firstname ?? "");
  const [lastname, setLastname] = useState(user.lastname ?? "");
  const { run, pending, error, clearError } = useClassAction();

  const join = async () => {
    const name = { firstname: firstname.trim(), lastname: lastname.trim() };
    if (name.firstname !== user.firstname || name.lastname !== user.lastname) {
      const saved = await run(() => updateProfile(name));
      if (!saved) return;
      setUser((current) => (current?.uuid === saved.uuid ? { ...current, ...name } : current));
    }
    if (await run(() => joinClass(code))) router.push("/tasks");
  };

  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        void join();
      }}
    >
      <p className="text-default-700">
        Jūs pievienosieties ar kontu <b className="wrap-anywhere">{user.username}</b>.
      </p>
      <div className="flex flex-col gap-4 sm:flex-row sm:gap-3">
        <AuthField
          label="Vārds"
          name="firstname"
          autoComplete="given-name"
          required
          disabled={pending}
          value={firstname}
          onChange={setFirstname}
        />
        <AuthField
          label="Uzvārds"
          name="lastname"
          autoComplete="family-name"
          required
          disabled={pending}
          value={lastname}
          onChange={setLastname}
        />
      </div>
      {error && <Alert message={error} type="error" onClose={clearError} />}
      <Button
        type="submit"
        className="w-fit"
        isLoading={pending}
        isDisabled={firstname.trim() === "" || lastname.trim() === ""}
      >
        Pievienoties
      </Button>
    </form>
  );
}
