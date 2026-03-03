"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { spaceService } from "@/features/spaces/services/spaceService";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectTrigger,
  SelectContent,
  SelectItem,
  SelectValue,
} from "@/components/ui/select";
import { isAxiosError } from "axios";

export default function CreateSpacePage() {
  const router = useRouter();
  const [form, setForm] = useState({
    name: "",
    description: "",
    tags: "",
    visibility: "public",
  });
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [loading, setLoading] = useState(false);

  // Simple form validation
  const validateForm = () => {
    const newErrors: { [key: string]: string } = {};
    if (!form.name.trim()) newErrors.name = "Name is required";
    if (!form.description.trim())
      newErrors.description = "Description is required";
    if (!form.visibility) newErrors.visibility = "Visibility is required";
    return newErrors;
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleVisibilityChange = (value: string) => {
    setForm({ ...form, visibility: value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors = validateForm();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setLoading(true);
    try {
      const tagsArray = form.tags
        .split(",")
        .map((t) => t.trim())
        .filter((t) => t);

      const { data } = await spaceService.createSpace({
        name: form.name,
        description: form.description,
        tags: tagsArray,
        visibility: form.visibility as "public" | "private",
      });

      toast.success("Space created successfully");
      router.push(`/spaces/${data.spaceId}`);
    } catch (err: unknown) {
      let message = "Failed to create space";
      if (isAxiosError(err) && err.response?.data.message) {
        message = err.response.data.message;
      } else if (err instanceof Error) {
        message = err.message;
      }

      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto p-4">
      {/* Go Back Button */}
      <div className="mb-6">
        <Button
          variant="ghost"
          onClick={() => router.back()}
          className="flex items-center gap-2"
        >
          ← Go Back
        </Button>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Create a New Space</CardTitle>
          <CardDescription>
            Set up a new group with name, description, tags, and visibility.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div>
              <label className="block mb-1 font-semibold">Name</label>
              <Input
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Space name"
              />
              {errors.name && (
                <p className="text-red-500 text-sm mt-1">{errors.name}</p>
              )}
            </div>

            <div>
              <label className="block mb-1 font-semibold">Description</label>
              <Textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder="Describe your space"
              />
              {errors.description && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.description}
                </p>
              )}
            </div>

            <div>
              <label className="block mb-1 font-semibold">Tags</label>
              <Input
                name="tags"
                value={form.tags}
                onChange={handleChange}
                placeholder="Comma separated, e.g., tech, gaming"
              />
            </div>

            <div>
              <label className="block mb-1 font-semibold">Visibility</label>
              <Select
                value={form.visibility}
                onValueChange={handleVisibilityChange}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select visibility" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="public">Public</SelectItem>
                  <SelectItem value="private">Private</SelectItem>
                </SelectContent>
              </Select>
              {errors.visibility && (
                <p className="text-red-500 text-sm mt-1">{errors.visibility}</p>
              )}
            </div>

            <Button type="submit" className="mt-4" disabled={loading}>
              {loading ? "Creating..." : "Create Space"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
