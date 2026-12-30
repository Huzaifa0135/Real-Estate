"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function ProfileEditForm({
  initialName,
  initialImage,
}: {
  initialName: string;
  initialImage: string;
}) {
  const router = useRouter();
  const [name, setName] = useState(initialName);
  const [image, setImage] = useState(initialImage);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setMessage(null);
    setError(null);

    const response = await fetch("/api/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, image }),
    });
    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      setError(data.detail || "Profile could not be saved.");
      setLoading(false);
      return;
    }

    setMessage("Profile saved. Header and profile will update after refresh.");
    setLoading(false);
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-4">
      <div>
        <label className="mb-2 block text-sm font-semibold text-foreground" htmlFor="profile-name">
          Full name
        </label>
        <Input id="profile-name" value={name} onChange={(event) => setName(event.target.value)} required minLength={2} maxLength={100} />
      </div>
      <div>
        <label className="mb-2 block text-sm font-semibold text-foreground" htmlFor="profile-image">
          Profile photo URL
        </label>
        <Input
          id="profile-image"
          value={image}
          onChange={(event) => setImage(event.target.value)}
          placeholder="https://example.com/your-photo.jpg"
          inputMode="url"
        />
        <p className="mt-2 text-xs leading-5 text-muted-foreground">
          Paste a photo link for now. Direct photo upload will be added with safe storage in the next stage.
        </p>
      </div>
      {message ? <p className="rounded-xl bg-success/10 px-4 py-3 text-sm font-semibold text-success">{message}</p> : null}
      {error ? <p className="rounded-xl bg-destructive/10 px-4 py-3 text-sm font-semibold text-destructive">{error}</p> : null}
      <Button type="submit" disabled={loading} className="min-h-[44px] w-full sm:w-fit">
        {loading ? "Saving..." : "Save Profile"}
      </Button>
    </form>
  );
}
