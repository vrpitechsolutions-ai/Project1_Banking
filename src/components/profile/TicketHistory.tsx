import { useMemo, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  CircleHelp,
  Clock3,
  FileText,
} from "lucide-react";
import {
  formatFileSize,
  formatTicketDate,
  type SupportTicket,
  type TicketFilter,
  type TicketStatus,
} from "../../data/profileSupport";
import HomeModal from "../home/HomeModal";

type TicketHistoryProps = {
  tickets: SupportTicket[];
  searchQuery: string;
};

const filters: TicketFilter[] = ["All", "Open", "In Progress", "Resolved"];
const pageSize = 5;

const statusClass: Record<TicketStatus, string> = {
  Open: "border-amber-200 bg-amber-50 text-amber-900",
  "In Progress": "border-blue-200 bg-blue-50 text-blue-900",
  Resolved: "border-emerald-200 bg-emerald-50 text-emerald-900",
};

function TicketHistory({ tickets, searchQuery }: TicketHistoryProps) {
  const [filter, setFilter] = useState<TicketFilter>("All");
  const [page, setPage] = useState(0);
  const [selectedTicket, setSelectedTicket] = useState<SupportTicket | null>(
    null,
  );
  const normalizedQuery = searchQuery.trim().toLocaleLowerCase();

  const matchingTickets = useMemo(
    () =>
      tickets.filter((ticket) => {
        const matchesFilter = filter === "All" || ticket.status === filter;
        const searchable =
          `${ticket.id} ${ticket.subject} ${ticket.bookingReference} ${ticket.category}`.toLocaleLowerCase();
        return (
          matchesFilter &&
          (!normalizedQuery || searchable.includes(normalizedQuery))
        );
      }),
    [filter, normalizedQuery, tickets],
  );
  const pageCount = Math.max(1, Math.ceil(matchingTickets.length / pageSize));
  const visibleTickets = matchingTickets.slice(
    page * pageSize,
    page * pageSize + pageSize,
  );

  const countFor = (status: TicketFilter) =>
    tickets.filter((ticket) => status === "All" || ticket.status === status)
      .length;

  return (
    <section
      id="ticket-history"
      className="scroll-mt-40 rounded-lg border border-[#d4d8e6] bg-white p-4"
    >
      <div className="flex flex-col gap-3 border-b border-slate-200 pb-3 min-[600px]:flex-row min-[600px]:items-start min-[600px]:justify-between">
        <div>
          <h2 className="text-xs font-bold text-slate-900 sm:text-sm">
            Follow Up / My Tickets History
          </h2>
          <p className="mt-0.5 text-[9px] text-slate-500 sm:text-[10px]">
            Local frontend demo records only; no official support system is
            connected.
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap gap-1">
          {filters.map((item) => (
            <button
              type="button"
              key={item}
              onClick={() => {
                setFilter(item);
                setPage(0);
              }}
              aria-pressed={filter === item}
              className={`min-h-5 rounded-full border px-2 text-[8px] font-semibold transition ${
                filter === item
                  ? "border-[#153579] bg-[#153579] text-white"
                  : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
              }`}
            >
              {item} ({countFor(item)})
            </button>
          ))}
        </div>
      </div>

      {normalizedQuery && (
        <p className="mt-2 text-[10px] text-slate-600">
          Search results for <strong>&ldquo;{searchQuery}&rdquo;</strong>
        </p>
      )}

      {visibleTickets.length === 0 ? (
        <div className="flex flex-col items-center px-4 py-9 text-center">
          <CircleHelp className="h-7 w-7 text-slate-400" />
          <h3 className="mt-2 text-xs font-semibold text-slate-800">
            No tickets match this view
          </h3>
          <p className="mt-1 text-[10px] text-slate-500">
            Try another filter or submit a ticket to add a local record.
          </p>
        </div>
      ) : (
        <div className="mt-1 overflow-x-auto">
          <table className="w-full min-w-[600px] table-fixed border-collapse text-left">
            <colgroup>
              <col style={{ width: "17%" }} />
              <col style={{ width: "29%" }} />
              <col style={{ width: "10%" }} />
              <col style={{ width: "11%" }} />
              <col style={{ width: "13%" }} />
              <col style={{ width: "20%" }} />
            </colgroup>
            <thead>
              <tr className="bg-[#f5f6fb] text-[8px] font-bold uppercase tracking-wide text-slate-500">
                <th scope="col" className="px-2 py-2">
                  Ticket ID
                </th>
                <th scope="col" className="px-2 py-2">
                  Issue / Subject
                </th>
                <th scope="col" className="px-2 py-2">
                  Category
                </th>
                <th scope="col" className="px-2 py-2">
                  Created Date
                </th>
                <th scope="col" className="px-2 py-2">
                  Status
                </th>
                <th scope="col" className="px-2 py-2">
                  Last Update / SLA
                </th>
              </tr>
            </thead>
            <tbody>
              {visibleTickets.map((ticket) => (
                <tr
                  key={ticket.id}
                  className="border-b border-slate-200 text-[9px] text-slate-700 last:border-0"
                >
                  <td className="whitespace-nowrap px-2 py-1 align-top">
                    <button
                      type="button"
                      onClick={() => setSelectedTicket(ticket)}
                      className="whitespace-nowrap font-bold text-[#153579] hover:underline"
                      aria-label={`View ticket ${ticket.id}`}
                    >
                      {ticket.id}
                    </button>
                  </td>
                  <td className="max-w-56 px-2 py-1 align-top">
                    <button
                      type="button"
                      onClick={() => setSelectedTicket(ticket)}
                      className="text-left font-medium text-slate-800 hover:text-[#153579] hover:underline"
                    >
                      {ticket.subject}
                    </button>
                    {ticket.bookingReference && (
                      <p className="mt-0.5 text-[8px] text-slate-500">
                        {ticket.bookingReference}
                      </p>
                    )}
                  </td>
                  <td className="px-2 py-1 align-top">{ticket.category}</td>
                  <td className="whitespace-nowrap px-2 py-1 align-top">
                    {formatTicketDate(ticket.createdAt)}
                  </td>
                  <td className="px-2 py-1 align-top">
                    <span
                      className={`inline-flex whitespace-nowrap rounded-full border px-2 py-1 text-[8px] font-semibold ${statusClass[ticket.status]}`}
                    >
                      <span className="mr-1 mt-0.5 h-1.5 w-1.5 rounded-full bg-current" />
                      {ticket.status}
                    </span>
                  </td>
                  <td className="px-2 py-1 align-top">
                    <span className="block font-medium text-slate-800">
                      {ticket.lastUpdate}
                    </span>
                    <span className="mt-0.5 inline-flex items-center gap-1 text-[8px] text-slate-500">
                      <Clock3 className="h-2.5 w-2.5" />
                      {ticket.sla}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2">
        <p className="text-[9px] text-slate-500">
          Showing {visibleTickets.length} of {matchingTickets.length} locally
          stored ticket{matchingTickets.length === 1 ? "" : "s"}
        </p>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setPage((current) => Math.max(0, current - 1))}
            disabled={page === 0}
            className="inline-flex min-h-5 items-center gap-1 rounded border border-slate-300 px-2 text-[8px] font-medium text-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <ChevronLeft className="h-3 w-3" />
            Previous
          </button>
          <button
            type="button"
            onClick={() =>
              setPage((current) => Math.min(pageCount - 1, current + 1))
            }
            disabled={page >= pageCount - 1}
            className="inline-flex min-h-5 items-center gap-1 rounded border border-slate-300 px-2 text-[8px] font-medium text-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Next
            <ChevronRight className="h-3 w-3" />
          </button>
        </div>
      </div>

      {selectedTicket && (
        <HomeModal
          title={`Ticket ${selectedTicket.id}`}
          onClose={() => setSelectedTicket(null)}
        >
          <div className="space-y-3 p-4 sm:p-5">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  {selectedTicket.subject}
                </h3>
                <p className="mt-1 text-[10px] text-slate-500">
                  {selectedTicket.category} · {selectedTicket.priority}
                </p>
              </div>
              <span
                className={`rounded-full border px-2 py-1 text-[9px] font-semibold ${statusClass[selectedTicket.status]}`}
              >
                {selectedTicket.status}
              </span>
            </div>
            <dl className="grid gap-2 rounded-md bg-slate-50 p-3 text-[10px] sm:grid-cols-2">
              <div>
                <dt className="text-slate-500">Created</dt>
                <dd className="font-medium text-slate-800">
                  {formatTicketDate(selectedTicket.createdAt)}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">Reference</dt>
                <dd className="font-medium text-slate-800">
                  {selectedTicket.bookingReference || "Not provided"}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">Last update</dt>
                <dd className="font-medium text-slate-800">
                  {selectedTicket.lastUpdate}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500">SLA</dt>
                <dd className="font-medium text-slate-800">
                  {selectedTicket.sla}
                </dd>
              </div>
            </dl>
            <div>
              <h4 className="text-[10px] font-bold text-slate-700">
                Description
              </h4>
              <p className="mt-1 whitespace-pre-wrap text-xs leading-relaxed text-slate-600">
                {selectedTicket.description}
              </p>
            </div>
            {selectedTicket.attachments.length > 0 && (
              <div>
                <h4 className="text-[10px] font-bold text-slate-700">
                  Attachment details (metadata only)
                </h4>
                <ul className="mt-1 space-y-1">
                  {selectedTicket.attachments.map((file) => (
                    <li
                      key={`${file.name}-${file.size}`}
                      className="flex items-center gap-1.5 text-[10px] text-slate-600"
                    >
                      <FileText className="h-3 w-3" />
                      {file.name} ({formatFileSize(file.size)})
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <p className="rounded-md border border-amber-200 bg-amber-50 p-2 text-[9px] text-amber-900">
              This is a local frontend record, not an official support ticket.
            </p>
          </div>
        </HomeModal>
      )}
    </section>
  );
}

export default TicketHistory;
