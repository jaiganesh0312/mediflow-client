"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Loader2, UserPlus } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger,
} from "@/components/ui/dialog";
import {
  Form, FormControl, FormField, FormItem, FormLabel, FormMessage,
} from "@/components/ui/form";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import api from "@/lib/api";
import type { Department, RegisterPayload } from "@/lib/types";

// Mirrors the server's RegisterDto rules
const schema = z
  .object({
    name: z.string().trim()
      .min(2, "Name must be at least 2 characters")
      .max(100, "Name must be at most 100 characters")
      .regex(/^[a-zA-Z\s.\-']+$/, "Use letters, spaces, dots, hyphens or apostrophes"),
    role: z.enum(["DOCTOR", "RECEPTIONIST"]),
    email: z.string().email("Enter a valid email"),
    password: z.string()
      .regex(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?`~])[A-Za-z\d!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?`~]{8,}$/,
        "At least 8 characters with uppercase, lowercase, number and symbol, no spaces"
      ),
    confirmPassword: z.string().min(1, "Confirm the password"),
    departmentId: z.string().min(1, "Select a department"),
    specialization: z.string().max(100).optional(),
  })
  .refine((v) => v.password === v.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

type Values = z.infer<typeof schema>;

const defaultValues: Values = {
  name: "", role: "DOCTOR", email: "", password: "",
  confirmPassword: "", departmentId: "", specialization: "",
};

export function AddUserDialog({ onCreated }: { onCreated: () => void }) {
  const [open, setOpen] = useState(false);
  const [departments, setDepartments] = useState<Department[]>([]);
  const form = useForm<Values>({ resolver: zodResolver(schema), defaultValues });
  const role = form.watch("role");

  useEffect(() => {
    if (!open) return;
    api.get<{ data: Department[] }>("/departments", { params: { limit: 100 } })
      .then((res) => setDepartments(res.data.data))
      .catch(() => toast.error("Failed to load departments"));
  }, [open]);

  function handleOpenChange(next: boolean) {
    setOpen(next);
    if (!next) form.reset(defaultValues);
  }

  async function onSubmit({ confirmPassword: _, specialization, ...values }: Values) {
    const payload: RegisterPayload = {
      ...values,
      specialization: values.role === "DOCTOR" ? specialization || undefined : undefined,
    };
    try {
      await api.post("/auth/register", payload);
      toast.success("User added");
      handleOpenChange(false);
      onCreated();
    } catch (error) {
      const message = (error as { response?: { data?: { message?: string | string[] } } })
        .response?.data?.message;
      toast.error(Array.isArray(message) ? message.join(". ") : message ?? "Failed to add user");
    }
  }

  const textField = (name: "name" | "email" | "password" | "confirmPassword" | "specialization", label: string, type = "text") => (
    <FormField control={form.control} name={name} render={({ field }) => (
      <FormItem>
        <FormLabel>{label}</FormLabel>
        <FormControl>
          <Input type={type} autoComplete={type === "password" ? "new-password" : "off"} {...field} />
        </FormControl>
        <FormMessage />
      </FormItem>
    )} />
  );

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button id="add-user-btn">
          <UserPlus className="mr-2 h-4 w-4" /> Add user
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] max-w-lg overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Add user</DialogTitle>
          <DialogDescription>Create an account for a doctor or receptionist.</DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField control={form.control} name="role" render={({ field }) => (
              <FormItem>
                <FormLabel>Role</FormLabel>
                <Select value={field.value} onValueChange={field.onChange}>
                  <FormControl><SelectTrigger className="w-full"><SelectValue /></SelectTrigger></FormControl>
                  <SelectContent>
                    <SelectItem value="DOCTOR">Doctor</SelectItem>
                    <SelectItem value="RECEPTIONIST">Receptionist</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )} />
            {textField("name", "Full name")}
            {textField("email", "Email", "email")}
            {textField("password", "Password", "password")}
            {textField("confirmPassword", "Confirm password", "password")}
            <FormField control={form.control} name="departmentId" render={({ field }) => (
              <FormItem>
                <FormLabel>Department</FormLabel>
                <Select value={field.value} onValueChange={field.onChange}>
                  <FormControl><SelectTrigger className="w-full"><SelectValue placeholder="Select a department" /></SelectTrigger></FormControl>
                  <SelectContent>
                    {departments.map((d) => <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>)}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )} />
            {role === "DOCTOR" && textField("specialization", "Specialization (optional)")}
            <Button type="submit" className="w-full" disabled={form.formState.isSubmitting}>
              {form.formState.isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Add user
            </Button>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
