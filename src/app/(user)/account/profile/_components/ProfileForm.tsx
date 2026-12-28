"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Save, UserRound } from "lucide-react";

type ProfileFormProps = {
    initialName: string;
};

export default function ProfileForm({ initialName }: ProfileFormProps) {
    const router = useRouter();
    const [name, setName] = useState(initialName);
    const [loading, setLoading] = useState(false);
    const [errorMessage, setErrorMessage] = useState("");
    const [successMessage, setSuccessMessage] = useState("");

    async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();

        setLoading(true);
        setErrorMessage("");
        setSuccessMessage("");

        try {
            const response = await fetch("/api/account/profile", {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ name }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || "ذخیره اطلاعات ناموفق بود.");
            }

            setSuccessMessage("اطلاعات حساب با موفقیت ذخیره شد.");
            router.refresh();
        } catch (error) {
            setErrorMessage(
                error instanceof Error
                    ? error.message
                    : "ذخیره اطلاعات ناموفق بود."
            );
        } finally {
            setLoading(false);
        }
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-5">
            <div>
                <label
                    htmlFor="profile-name"
                    className="mb-2 block text-sm font-medium text-[var(--foreground)]"
                >
                    نام و نام خانوادگی
                </label>

                <div className="relative">
                    <UserRound
                        size={18}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--muted-foreground)]"
                    />

                    <input
                        id="profile-name"
                        type="text"
                        value={name}
                        onChange={(event) => setName(event.target.value)}
                        placeholder="نام خود را وارد کنید"
                        required
                        minLength={2}
                        maxLength={100}
                        className="w-full rounded-lg border border-[var(--border)] bg-transparent py-3 pl-3 pr-10 text-sm text-[var(--foreground)] outline-none focus:border-[var(--primary)]"
                    />
                </div>
            </div>

            {errorMessage && (
                <p className="rounded-lg bg-red-500/10 p-3 text-sm text-red-500">
                    {errorMessage}
                </p>
            )}

            {successMessage && (
                <p className="rounded-lg bg-green-500/10 p-3 text-sm text-green-600">
                    {successMessage}
                </p>
            )}

            <button
                type="submit"
                disabled={loading}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-[var(--primary)] px-5 py-3 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
            >
                <Save size={18} />
                {loading ? "در حال ذخیره..." : "ذخیره تغییرات"}
            </button>
        </form>
    );
}
