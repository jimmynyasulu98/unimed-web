"use client";

import { useActionState, useState } from "react";
import { ImageIcon, Plus, Save, Trash2 } from "lucide-react";
import {
  updateHomeContentAction,
  type HomeContentFormState
} from "@/app/dashboard/home-content/actions";
import { Button } from "@/components/ui/button";
import {
  defaultHomeContent,
  type HomeDepartment,
  type HomeFaq
} from "@/lib/home-content";

const inputClass =
  "h-11 rounded-md border bg-white px-3 text-sm outline-none transition focus-visible:ring-2 focus-visible:ring-brand-blue";
const textareaClass =
  "min-h-24 rounded-md border bg-white px-3 py-3 text-sm outline-none transition focus-visible:ring-2 focus-visible:ring-brand-blue";
const fileClass =
  "rounded-md border bg-white px-3 py-3 text-sm file:mr-4 file:rounded-md file:border-0 file:bg-brand-blue file:px-3 file:py-2 file:text-sm file:font-bold file:text-white";

export function HomeContentForm({
  initialValues
}: {
  initialValues: HomeContentFormState["values"];
}) {
  const [state, formAction, pending] = useActionState(updateHomeContentAction, {
    values: initialValues
  });
  const values = state.values;
  const [departments, setDepartments] = useState<HomeDepartment[]>(
    values.departments
  );
  const [faqs, setFaqs] = useState<HomeFaq[]>(values.faqs);

  return (
    <form action={formAction} className="grid gap-5">
      {state.error ? (
        <div
          className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700"
          role="alert"
        >
          {state.error}
        </div>
      ) : null}
      {state.success ? (
        <div
          className="rounded-md border border-green-200 bg-green-50 px-4 py-3 text-sm font-semibold text-green-700"
          role="status"
        >
          {state.success}
        </div>
      ) : null}

      <section className="grid gap-4 rounded-md border bg-white p-4">
        <div>
          <p className="text-sm font-black uppercase text-brand-gold">
            Member Universities
          </p>
          <h2 className="mt-1 text-xl font-black">University Icons</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Update the logo shown in the clickable university area on the home page.
          </p>
        </div>
        <input
          name="universityCount"
          type="hidden"
          value={values.universities.length}
        />
        <div className="grid gap-3 md:grid-cols-2">
          {values.universities.map((university, index) => (
            <div className="rounded-md border bg-secondary/30 p-4" key={university.id}>
              <input
                name={`universityId_${index}`}
                type="hidden"
                value={university.id}
              />
              <input
                name={`universityName_${index}`}
                type="hidden"
                value={university.name}
              />
              <input
                name={`universityAbbr_${index}`}
                type="hidden"
                value={university.abbr}
              />
              <input
                name={`existingUniversityLogo_${index}`}
                type="hidden"
                value={university.logo}
              />
              <div className="flex items-center gap-3">
                <ImagePreview alt={`${university.abbr} logo`} src={university.logo} />
                <div>
                  <p className="font-black">{university.abbr}</p>
                  <p className="text-xs leading-5 text-muted-foreground">
                    {university.name}
                  </p>
                </div>
              </div>
              <label className="mt-4 grid gap-2 text-sm font-bold text-brand-ink">
                Logo URL
                <input
                  className={inputClass}
                  defaultValue={university.logo}
                  name={`universityLogo_${index}`}
                  placeholder="/uploads/images/university-logo.png"
                />
              </label>
              <label className="mt-3 grid gap-2 text-sm font-bold text-brand-ink">
                Upload Logo
                <input
                  accept="image/jpeg,image/png,image/gif,image/webp"
                  className={fileClass}
                  name={`universityLogoFile_${index}`}
                  type="file"
                />
              </label>
            </div>
          ))}
        </div>
      </section>

      <section className="grid gap-4 rounded-md border bg-white p-4">
        <div>
          <p className="text-sm font-black uppercase text-brand-gold">
            Director
          </p>
          <h2 className="mt-1 text-xl font-black">Director Remark</h2>
        </div>
        <input
          name="existingDirectorImageUrl"
          type="hidden"
          value={values.directorImageUrl}
        />
        <div className="grid gap-4 lg:grid-cols-[180px_1fr]">
          <div className="grid gap-3">
            <ImagePreview alt="Director portrait" large src={values.directorImageUrl} />
            <label className="grid gap-2 text-sm font-bold text-brand-ink">
              Image URL
              <input
                className={inputClass}
                defaultValue={values.directorImageUrl}
                name="directorImageUrl"
                placeholder="/uploads/images/director.jpg"
              />
            </label>
            <label className="grid gap-2 text-sm font-bold text-brand-ink">
              Upload Image
              <input
                accept="image/jpeg,image/png,image/gif,image/webp"
                className={fileClass}
                name="directorImageFile"
                type="file"
              />
            </label>
          </div>
          <div className="grid gap-4">
            <div className="grid gap-4 md:grid-cols-3">
              <label className="grid gap-2 text-sm font-bold text-brand-ink">
                Section Title
                <input
                  className={inputClass}
                  defaultValue={values.directorTitle}
                  name="directorTitle"
                  required
                />
              </label>
              <label className="grid gap-2 text-sm font-bold text-brand-ink">
                Name
                <input
                  className={inputClass}
                  defaultValue={values.directorName}
                  name="directorName"
                  required
                />
              </label>
              <label className="grid gap-2 text-sm font-bold text-brand-ink">
                Role
                <input
                  className={inputClass}
                  defaultValue={values.directorRole}
                  name="directorRole"
                  required
                />
              </label>
            </div>
            <label className="grid gap-2 text-sm font-bold text-brand-ink">
              Remark
              <textarea
                className="min-h-40 rounded-md border bg-white px-3 py-3 text-sm outline-none transition focus-visible:ring-2 focus-visible:ring-brand-blue"
                defaultValue={values.directorRemark}
                name="directorRemark"
                required
              />
            </label>
          </div>
        </div>
      </section>

      <section className="grid gap-4 rounded-md border bg-white p-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-sm font-black uppercase text-brand-gold">
              Departments
            </p>
            <h2 className="mt-1 text-xl font-black">Photos and Content</h2>
          </div>
          <Button
            onClick={() =>
              setDepartments([
                ...departments,
                {
                  ...defaultHomeContent.departments[0],
                  title: "New Department"
                }
              ])
            }
            type="button"
            variant="outline"
          >
            <Plus className="h-4 w-4" />
            Add Department
          </Button>
        </div>
        <input name="departmentCount" type="hidden" value={departments.length} />
        <div className="grid gap-4">
          {departments.map((department, index) => (
            <div className="rounded-md border bg-secondary/30 p-4" key={index}>
              <input
                name={`existingDepartmentImage_${index}`}
                type="hidden"
                value={department.image}
              />
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <ImagePreview
                    alt={`${department.title} department`}
                    src={department.image}
                  />
                  <div>
                    <p className="font-black">Department {index + 1}</p>
                    <p className="text-xs text-muted-foreground">
                      Edit title, icon, image, email and description.
                    </p>
                  </div>
                </div>
                {departments.length > 1 ? (
                  <Button
                    onClick={() =>
                      setDepartments(
                        departments.filter((_item, itemIndex) => itemIndex !== index)
                      )
                    }
                    type="button"
                    variant="outline"
                  >
                    <Trash2 className="h-4 w-4" />
                    Remove
                  </Button>
                ) : null}
              </div>
              <div className="mt-4 grid gap-4 md:grid-cols-3">
                <label className="grid gap-2 text-sm font-bold text-brand-ink">
                  Title
                  <input
                    className={inputClass}
                    defaultValue={department.title}
                    name={`departmentTitle_${index}`}
                    required
                  />
                </label>
                <label className="grid gap-2 text-sm font-bold text-brand-ink">
                  Icon
                  <select
                    className={inputClass}
                    defaultValue={department.iconKey}
                    name={`departmentIconKey_${index}`}
                  >
                    <option value="medical">Medical</option>
                    <option value="accounts">Accounts</option>
                    <option value="information">Information</option>
                  </select>
                </label>
                <label className="grid gap-2 text-sm font-bold text-brand-ink">
                  Email
                  <input
                    className={inputClass}
                    defaultValue={department.email}
                    name={`departmentEmail_${index}`}
                    required
                    type="email"
                  />
                </label>
              </div>
              <div className="mt-4 grid gap-4 md:grid-cols-2">
                <label className="grid gap-2 text-sm font-bold text-brand-ink">
                  Image URL
                  <input
                    className={inputClass}
                    defaultValue={department.image}
                    name={`departmentImage_${index}`}
                    placeholder="/uploads/images/department.jpg"
                  />
                </label>
                <label className="grid gap-2 text-sm font-bold text-brand-ink">
                  Upload Image
                  <input
                    accept="image/jpeg,image/png,image/gif,image/webp"
                    className={fileClass}
                    name={`departmentImageFile_${index}`}
                    type="file"
                  />
                </label>
              </div>
              <label className="mt-4 grid gap-2 text-sm font-bold text-brand-ink">
                Description
                <textarea
                  className={textareaClass}
                  defaultValue={department.text}
                  name={`departmentText_${index}`}
                  required
                />
              </label>
            </div>
          ))}
        </div>
      </section>

      <section className="grid gap-4 rounded-md border bg-white p-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-sm font-black uppercase text-brand-gold">FAQs</p>
            <h2 className="mt-1 text-xl font-black">Frequently Asked Questions</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Put each answer paragraph on its own line.
            </p>
          </div>
          <Button
            onClick={() =>
              setFaqs([
                ...faqs,
                {
                  content: ["Answer paragraph"],
                  title: "New question?"
                }
              ])
            }
            type="button"
            variant="outline"
          >
            <Plus className="h-4 w-4" />
            Add FAQ
          </Button>
        </div>
        <input name="faqCount" type="hidden" value={faqs.length} />
        <div className="grid gap-4">
          {faqs.map((faq, index) => (
            <div className="rounded-md border bg-secondary/30 p-4" key={index}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="font-black">FAQ {index + 1}</p>
                {faqs.length > 1 ? (
                  <Button
                    onClick={() =>
                      setFaqs(faqs.filter((_item, itemIndex) => itemIndex !== index))
                    }
                    type="button"
                    variant="outline"
                  >
                    <Trash2 className="h-4 w-4" />
                    Remove
                  </Button>
                ) : null}
              </div>
              <label className="mt-4 grid gap-2 text-sm font-bold text-brand-ink">
                Question
                <input
                  className={inputClass}
                  defaultValue={faq.title}
                  name={`faqTitle_${index}`}
                  required
                />
              </label>
              <label className="mt-4 grid gap-2 text-sm font-bold text-brand-ink">
                Answer
                <textarea
                  className="min-h-32 rounded-md border bg-white px-3 py-3 text-sm outline-none transition focus-visible:ring-2 focus-visible:ring-brand-blue"
                  defaultValue={faq.content.join("\n")}
                  name={`faqContent_${index}`}
                  required
                />
              </label>
            </div>
          ))}
        </div>
      </section>

      <div className="sticky bottom-4 z-10 flex justify-end">
        <Button disabled={pending} type="submit" variant="gold">
          <Save className="h-4 w-4" />
          {pending ? "Saving..." : "Save Home Content"}
        </Button>
      </div>
    </form>
  );
}

function ImagePreview({
  alt,
  large = false,
  src
}: {
  alt: string;
  large?: boolean;
  src: string;
}) {
  return (
    <div
      className={`flex shrink-0 items-center justify-center overflow-hidden rounded-md border bg-white ${
        large ? "h-40 w-40" : "h-16 w-16"
      }`}
    >
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img alt={alt} className="h-full w-full object-contain" src={src} />
      ) : (
        <ImageIcon className="h-6 w-6 text-muted-foreground" />
      )}
    </div>
  );
}
