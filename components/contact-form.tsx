"use client";

import { useActionState, useState } from "react";
import type { Dispatch, ReactNode, SetStateAction } from "react";
import { Send } from "lucide-react";
import {
  submitContactMessage,
  type ContactFormState
} from "@/app/contact/actions";
import { Button } from "@/components/ui/button";

const initialState: ContactFormState = {
  status: "idle",
  message: ""
};

type ContactFormValues = {
  firstName: string;
  lastName: string;
  email: string;
  subject: string;
  message: string;
};

type ContactFormField = keyof ContactFormValues;

const emptyValues: ContactFormValues = {
  firstName: "",
  lastName: "",
  email: "",
  subject: "",
  message: ""
};

export function ContactForm() {
  const [state, formAction, pending] = useActionState(
    submitContactMessage,
    initialState
  );
  const [values, setValues] = useState<ContactFormValues>(emptyValues);
  const [clientErrors, setClientErrors] = useState<
    Partial<Record<ContactFormField, string>>
  >({});
  const mergedErrors = {
    ...state.fieldErrors,
    ...clientErrors
  };

  if (state.status === "success") {
    return (
      <div
        className="mt-5 rounded-md border border-green-200 bg-green-50 px-5 py-4 text-sm font-semibold leading-6 text-green-700"
        role="status"
      >
        {state.message}
      </div>
    );
  }

  return (
    <form
      action={formAction}
      className="mt-5 grid gap-4"
      onSubmit={(event) => {
        const nextErrors = validateClientValues(values);
        setClientErrors(nextErrors);

        if (Object.keys(nextErrors).length) {
          event.preventDefault();
        }
      }}
      noValidate
    >
      <input
        autoComplete="organization"
        className="hidden"
        name="company"
        tabIndex={-1}
        type="text"
      />
      <div className="grid gap-4 md:grid-cols-2">
        <FieldError message={mergedErrors.firstName}>
          <input
            autoComplete="given-name"
            className={inputClass(Boolean(mergedErrors.firstName))}
            maxLength={80}
            name="firstName"
            onChange={(event) =>
              updateValue("firstName", event.target.value, setValues)
            }
            placeholder="First Name"
            required
            type="text"
            value={values.firstName}
          />
        </FieldError>
        <FieldError message={mergedErrors.lastName}>
          <input
            autoComplete="family-name"
            className={inputClass(Boolean(mergedErrors.lastName))}
            maxLength={80}
            name="lastName"
            onChange={(event) =>
              updateValue("lastName", event.target.value, setValues)
            }
            placeholder="Last Name"
            required
            type="text"
            value={values.lastName}
          />
        </FieldError>
      </div>
      <FieldError message={mergedErrors.email}>
        <input
          autoComplete="email"
          className={inputClass(Boolean(mergedErrors.email))}
          inputMode="email"
          maxLength={160}
          name="email"
          onChange={(event) =>
            updateValue("email", event.target.value, setValues)
          }
          pattern="^[^\s@]+@[^\s@]+\.[^\s@]{2,}$"
          placeholder="Email Address"
          required
          type="email"
          value={values.email}
        />
      </FieldError>
      <FieldError message={mergedErrors.subject}>
        <input
          className={inputClass(Boolean(mergedErrors.subject))}
          maxLength={160}
          name="subject"
          onChange={(event) =>
            updateValue("subject", event.target.value, setValues)
          }
          placeholder="Subject"
          required
          type="text"
          value={values.subject}
        />
      </FieldError>
      <FieldError message={mergedErrors.message}>
        <textarea
          className={`${inputClass(
            Boolean(mergedErrors.message)
          )} min-h-32 resize-y py-4`}
          maxLength={2000}
          name="message"
          onChange={(event) =>
            updateValue("message", event.target.value, setValues)
          }
          placeholder="Your Message"
          required
          value={values.message}
        />
      </FieldError>
      {state.message ? (
        <p
          className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700"
          role="status"
        >
          {state.message}
        </p>
      ) : null}
      <Button
        className="w-fit"
        disabled={pending}
        type="submit"
      >
        <Send className="h-4 w-4" />
        {pending ? "Sending..." : "Submit Message"}
      </Button>
    </form>
  );
}

function FieldError({
  children,
  message
}: {
  children: ReactNode;
  message?: string;
}) {
  return (
    <label className="grid gap-2">
      {children}
      {message ? (
        <span className="text-xs font-semibold text-red-600">{message}</span>
      ) : null}
    </label>
  );
}

function inputClass(hasError: boolean) {
  return `h-12 w-full rounded-md border px-4 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring ${
    hasError ? "border-red-400" : "border-input"
  }`;
}

function isValidEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim());
}

function updateValue(
  field: ContactFormField,
  value: string,
  setValues: Dispatch<SetStateAction<ContactFormValues>>
) {
  setValues((currentValues) => ({
    ...currentValues,
    [field]: value
  }));
}

function validateClientValues(values: ContactFormValues) {
  const errors: Partial<Record<ContactFormField, string>> = {};

  if (!values.firstName.trim()) {
    errors.firstName = "First name is required.";
  }

  if (!values.lastName.trim()) {
    errors.lastName = "Last name is required.";
  }

  if (!values.email.trim()) {
    errors.email = "Email address is required.";
  } else if (!isValidEmail(values.email)) {
    errors.email = "Enter a valid email address.";
  }

  if (!values.subject.trim()) {
    errors.subject = "Subject is required.";
  } else if (countWords(values.subject) < 2) {
    errors.subject = "Subject must contain at least 2 words.";
  }

  if (!values.message.trim()) {
    errors.message = "Message is required.";
  } else if (countWords(values.message) < 3) {
    errors.message = "Message must contain at least 3 words.";
  }

  return errors;
}

function countWords(value: string) {
  return value.trim().split(/\s+/).filter(Boolean).length;
}
