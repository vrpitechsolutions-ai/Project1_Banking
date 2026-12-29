import { useRef, useState, type ChangeEvent, type DragEvent, type FormEvent } from "react";
import {
  AlertCircle,
  CheckCircle2,
  CloudUpload,
  FileText,
  Paperclip,
  Send,
  X,
} from "lucide-react";
import {
  formatFileSize,
  ticketCategories,
  type TicketAttachment,
  type TicketPriority,
} from "../../data/profileSupport";

export type TicketSubmission = {
  subject: string;
  bookingReference: string;
  category: string;
  priority: TicketPriority;
  description: string;
  attachments: TicketAttachment[];
};

type SubmitResult = {
  id: string;
  persisted: boolean;
};

type SupportTicketFormProps = {
  onCreate: (ticket: TicketSubmission) => SubmitResult;
  onCancel: () => void;
};

type TicketErrors = Partial<
  Record<"category" | "subject" | "description" | "attachments", string>
>;

const MAX_FILE_SIZE = 10 * 1024 * 1024;
const MAX_DESCRIPTION_LENGTH = 1000;

const initialForm = () => ({
  category: "",
  priority: "Medium" as TicketPriority,
  subject: "",
  bookingReference: "",
  description: "",
  files: [] as File[],
});

function SupportTicketForm({ onCreate, onCancel }: SupportTicketFormProps) {
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState<TicketErrors>({});
  const [fileMessage, setFileMessage] = useState("");
  const [notice, setNotice] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const addFiles = (selectedFiles: FileList | File[]) => {
    const files = Array.from(selectedFiles);
    const accepted: File[] = [];
    const rejected: string[] = [];

    files.forEach((file) => {
      const extension = file.name.split(".").pop()?.toLowerCase();
      const supported =
        file.type === "application/pdf" ||
        file.type === "image/jpeg" ||
        file.type === "image/png" ||
        extension === "pdf" ||
        extension === "jpg" ||
        extension === "jpeg" ||
        extension === "png";

      if (!supported) {
        rejected.push(`${file.name}: use PDF, JPG, or PNG.`);
      } else if (file.size > MAX_FILE_SIZE) {
        rejected.push(`${file.name}: maximum file size is 10 MB.`);
      } else {
        accepted.push(file);
      }
    });

    setForm((current) => {
      const uniqueFiles = accepted.filter(
        (file) =>
          !current.files.some(
            (existing) =>
              existing.name === file.name &&
              existing.size === file.size &&
              existing.lastModified === file.lastModified,
          ),
      );
      return { ...current, files: [...current.files, ...uniqueFiles] };
    });
    setFileMessage(rejected.join(" "));
    setErrors((current) => ({ ...current, attachments: undefined }));
  };

  const handleFileInput = (event: ChangeEvent<HTMLInputElement>) => {
    if (event.target.files) addFiles(event.target.files);
    event.target.value = "";
  };

  const handleDrop = (event: DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    if (event.dataTransfer.files.length) addFiles(event.dataTransfer.files);
  };

  const updateForm = <K extends keyof ReturnType<typeof initialForm>>(
    field: K,
    value: ReturnType<typeof initialForm>[K],
  ) => {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  };

  const resetForm = () => {
    setForm(initialForm());
    setErrors({});
    setFileMessage("");
    setNotice(null);
    onCancel();
  };

  const validate = () => {
    const nextErrors: TicketErrors = {};
    if (!form.category) nextErrors.category = "Choose an issue category.";
    if (!form.subject.trim()) nextErrors.subject = "Enter a subject or reference.";
    if (!form.description.trim()) {
      nextErrors.description = "Describe the issue.";
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setNotice(null);
    if (!validate()) return;

    const result = onCreate({
      category: form.category,
      priority: form.priority,
      subject: form.subject.trim(),
      bookingReference: form.bookingReference.trim(),
      description: form.description.trim(),
      attachments: form.files.map((file) => ({
        name: file.name,
        size: file.size,
        type: file.type,
      })),
    });

    setNotice({
      type: result.persisted ? "success" : "error",
      message: result.persisted
        ? `Locally saved as ${result.id}. This record was not sent to a support backend.`
        : `${result.id} is available only in this page session; browser storage failed, and nothing was sent to a support backend.`,
    });
    setForm(initialForm());
    setErrors({});
    setFileMessage("");
  };

  const fieldClass = (hasError: boolean) =>
    `mt-1 min-h-9 w-full rounded-md border px-2.5 py-2 text-[11px] text-slate-800 outline-none focus:border-[#153579] focus:ring-2 focus:ring-blue-100 ${
      hasError ? "border-red-400 bg-red-50/40" : "border-slate-300 bg-white"
    }`;

  return (
    <section
      id="raise-ticket"
      className="scroll-mt-40 rounded-lg border border-[#d4d8e6] bg-white p-3 sm:p-4"
    >
      <div className="flex flex-wrap items-start justify-between gap-2 border-b border-slate-200 pb-2.5">
        <div className="flex items-start gap-2">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-[#edf0fb] text-[#153579]">
            <FileText className="h-3.5 w-3.5" />
          </span>
          <div>
            <h3 className="text-xs font-bold text-slate-900">
              Raise a Support Ticket
            </h3>
            <p className="mt-0.5 text-[9px] text-slate-500">
              Describe the issue below. Submissions are saved locally only.
            </p>
          </div>
        </div>
        <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2 py-1 text-[9px] font-medium text-emerald-800">
          No live SLA connection
        </span>
      </div>

      {notice && (
        <p
          role={notice.type === "error" ? "alert" : "status"}
          className={`mt-3 flex items-start gap-1.5 rounded-md px-2.5 py-2 text-[10px] ${
            notice.type === "success"
              ? "bg-emerald-50 text-emerald-800"
              : "bg-amber-50 text-amber-900"
          }`}
        >
          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          {notice.message}
        </p>
      )}

      <form className="mt-3 space-y-3" onSubmit={submit} noValidate>
        <div className="grid gap-3 md:grid-cols-2">
          <label className="block text-[10px] font-medium text-slate-700">
            Issue Category *
            <select
              value={form.category}
              onChange={(event) => updateForm("category", event.target.value)}
              className={fieldClass(Boolean(errors.category))}
              aria-invalid={Boolean(errors.category)}
            >
              <option value="">Select issue category</option>
              {ticketCategories.map((category) => (
                <option key={category}>{category}</option>
              ))}
            </select>
            {errors.category && (
              <span className="mt-1 block text-[9px] text-red-700">
                {errors.category}
              </span>
            )}
          </label>

          <fieldset>
            <legend className="text-[10px] font-medium text-slate-700">
              Urgency / Priority *
            </legend>
            <div className="mt-1 grid grid-cols-3 gap-1.5">
              {(
                ["Low", "Medium", "High (Critical)"] as const
              ).map((priority) => (
                <button
                  type="button"
                  key={priority}
                  aria-pressed={form.priority === priority}
                  onClick={() => updateForm("priority", priority)}
                  className={`min-h-9 rounded-md border px-1 text-[9px] font-semibold transition sm:text-[10px] ${
                    form.priority === priority
                      ? priority === "High (Critical)"
                        ? "border-red-500 bg-red-50 text-red-800"
                        : "border-amber-500 bg-amber-50 text-amber-900"
                      : "border-slate-300 text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  {priority}
                </button>
              ))}
            </div>
          </fieldset>
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          <label className="block text-[10px] font-medium text-slate-700 md:col-span-2">
            Subject / Booking Reference *
            <input
              value={form.subject}
              onChange={(event) => updateForm("subject", event.target.value)}
              maxLength={140}
              placeholder="Briefly describe your issue or enter a booking reference"
              className={fieldClass(Boolean(errors.subject))}
              aria-invalid={Boolean(errors.subject)}
            />
            {errors.subject && (
              <span className="mt-1 block text-[9px] text-red-700">
                {errors.subject}
              </span>
            )}
          </label>
          <label className="block text-[10px] font-medium text-slate-700 md:col-span-2">
            Detailed Description *
            <span className="mt-1 flex justify-end text-[9px] text-slate-500">
              {form.description.length} / {MAX_DESCRIPTION_LENGTH} characters
            </span>
            <textarea
              value={form.description}
              onChange={(event) =>
                updateForm(
                  "description",
                  event.target.value.slice(0, MAX_DESCRIPTION_LENGTH),
                )
              }
              rows={4}
              maxLength={MAX_DESCRIPTION_LENGTH}
              placeholder="Provide relevant details to help explain the issue."
              className={`${fieldClass(Boolean(errors.description))} min-h-20 resize-y`}
              aria-invalid={Boolean(errors.description)}
            />
            {errors.description && (
              <span className="mt-1 block text-[9px] text-red-700">
                {errors.description}
              </span>
            )}
          </label>
        </div>

        <div>
          <p className="text-[10px] font-medium text-slate-700">
            Attach Supporting Documents (Receipt, Screenshot, or Product Photo)
          </p>
          <label
            onDragOver={(event) => event.preventDefault()}
            onDrop={handleDrop}
            className="mt-1 flex min-h-20 cursor-pointer flex-col items-center justify-center rounded-md border border-dashed border-[#b8c2de] bg-[#fafbff] px-3 py-3 text-center hover:bg-[#f5f7fd]"
          >
            <input
              ref={inputRef}
              type="file"
              accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
              multiple
              onChange={handleFileInput}
              className="sr-only"
              aria-label="Upload supporting documents"
            />
            <CloudUpload className="h-5 w-5 text-slate-500" />
            <span className="mt-1 text-[10px] font-semibold text-[#153579]">
              Click to upload files or drag and drop here
            </span>
            <span className="mt-0.5 text-[9px] text-slate-500">
              PDF, JPG, PNG up to 10 MB per file. Files are not uploaded.
            </span>
          </label>
          <p className="mt-1 text-[9px] text-slate-500">
            Only filenames and sizes are saved with local ticket records; file
            contents are not sent or persisted.
          </p>
          {fileMessage && (
            <p role="alert" className="mt-1 flex items-start gap-1 text-[9px] text-red-700">
              <AlertCircle className="mt-0.5 h-3 w-3 shrink-0" />
              {fileMessage}
            </p>
          )}
          {errors.attachments && (
            <p role="alert" className="mt-1 text-[9px] text-red-700">
              {errors.attachments}
            </p>
          )}
          {form.files.length > 0 && (
            <ul className="mt-2 flex flex-wrap gap-1.5">
              {form.files.map((file) => (
                <li
                  key={`${file.name}-${file.size}-${file.lastModified}`}
                  className="inline-flex max-w-full items-center gap-1 rounded border border-slate-200 bg-slate-50 px-1.5 py-1 text-[9px] text-slate-700"
                >
                  <Paperclip className="h-3 w-3 shrink-0" />
                  <span className="max-w-48 truncate">{file.name}</span>
                  <span className="shrink-0 text-slate-500">
                    ({formatFileSize(file.size)})
                  </span>
                  <button
                    type="button"
                    aria-label={`Remove ${file.name}`}
                    onClick={() =>
                      setForm((current) => ({
                        ...current,
                        files: current.files.filter(
                          (selected) => selected !== file,
                        ),
                      }))
                    }
                    className="ml-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded hover:bg-slate-200"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="flex flex-wrap justify-end gap-2 border-t border-slate-200 pt-3">
          <button
            type="button"
            onClick={resetForm}
            className="min-h-9 rounded-md border border-slate-300 px-4 text-[10px] font-semibold text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="inline-flex min-h-9 items-center gap-1.5 rounded-md bg-[#102f78] px-4 text-[10px] font-semibold text-white hover:bg-[#173d91]"
          >
            <Send className="h-3 w-3" />
            Save Ticket Locally
          </button>
        </div>
      </form>
    </section>
  );
}

export default SupportTicketForm;
