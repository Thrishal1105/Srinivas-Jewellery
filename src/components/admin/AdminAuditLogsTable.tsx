"use client";

import React, { useMemo, useState } from "react";
import { Search } from "lucide-react";
import type { AdminAuditLogEntry } from "@/server/repositories/admin-repository";
import { AdminEmptyState, AdminStatusBadge } from "@/components/admin/AdminSharedUi";

export function AdminAuditLogsTable({ logs }: { logs: AdminAuditLogEntry[] }) {
  const [query, setQuery] = useState("");
  const [entityFilter, setEntityFilter] = useState("");

  const entityTypes = useMemo(
    () => Array.from(new Set(logs.map((l) => l.entityType))).sort(),
    [logs],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return logs.filter((log) => {
      if (entityFilter && log.entityType !== entityFilter) return false;
      if (!q) return true;
      return (
        log.action.toLowerCase().includes(q) ||
        log.entityType.toLowerCase().includes(q) ||
        (log.entityId ?? "").toLowerCase().includes(q) ||
        JSON.stringify(log.metadataJson).toLowerCase().includes(q)
      );
    });
  }, [logs, query, entityFilter]);

  return (
    <div className="space-y-4">
      <div className="grid gap-3 rounded-xl border border-stone-200 bg-white p-4 sm:grid-cols-3">
        <div className="relative sm:col-span-2">
          <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-stone-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by action, entity ID, or metadata..."
            className="h-9 w-full rounded-md border border-stone-300 pr-3 pl-9 text-xs"
          />
        </div>
        <select
          value={entityFilter}
          onChange={(e) => setEntityFilter(e.target.value)}
          aria-label="Filter logs by entity type"
          className="h-9 rounded-md border border-stone-300 bg-white px-2.5 text-xs"
        >
          <option value="">All Entity Types</option>
          {entityTypes.map((type) => (
            <option key={type} value={type}>
              {type}
            </option>
          ))}
        </select>
      </div>

      {filtered.length === 0 ? (
        <AdminEmptyState
          title="No matching audit events"
          description="All admin create, update, publish, archive, restore, rate, and settings changes are logged automatically."
        />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-stone-200 bg-white shadow-xs">
          <table className="w-full min-w-[740px] text-left text-xs">
            <thead>
              <tr className="border-b border-stone-200 bg-stone-50 text-stone-600">
                <th className="px-4 py-3 font-semibold">Action</th>
                <th className="py-3 pr-4 font-semibold">Entity</th>
                <th className="py-3 pr-4 font-semibold">Actor</th>
                <th className="py-3 pr-4 font-semibold">Metadata</th>
                <th className="px-4 py-3 font-semibold">Timestamp (IST)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {filtered.map((log) => (
                <tr key={log.id} className="align-top">
                  <td className="px-4 py-3">
                    <AdminStatusBadge tone="neutral">{log.action}</AdminStatusBadge>
                  </td>
                  <td className="py-3 pr-4 text-stone-700">
                    <p className="font-medium text-stone-900">{log.entityType}</p>
                    {log.entityId && (
                      <p className="font-mono text-[10px] text-stone-500">{log.entityId}</p>
                    )}
                  </td>
                  <td className="py-3 pr-4 text-stone-700">{log.actorName}</td>
                  <td className="py-3 pr-4">
                    <code className="block max-w-sm truncate rounded bg-stone-50 px-2 py-1 text-[11px] text-stone-700">
                      {JSON.stringify(log.metadataJson)}
                    </code>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-stone-500">
                    {new Date(log.createdAt).toLocaleString("en-IN", {
                      timeZone: "Asia/Kolkata",
                      dateStyle: "medium",
                      timeStyle: "short",
                    })}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

