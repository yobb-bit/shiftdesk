"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { TopBar, type DeskView } from "./TopBar";
import { QueuePane, type QueueFilter } from "./QueuePane";
import { ThreadPane } from "./ThreadPane";
import { ContextPane } from "./ContextPane";
import { HandoffsView } from "./HandoffsView";
import { SettingsView } from "./SettingsView";
import { CommandPalette } from "./CommandPalette";
import { useShiftDeskTheme } from "@/components/ThemeControl";
import {
  buildRushHourEventPool,
  createInitialDeskState,
  DEMO_ANCHOR_MS,
} from "@/lib/seed-data";
import { ingestInboundEvent } from "@/lib/stitch";
import type {
  AiDraftResult,
  Conversation,
  DeskState,
  FulfillmentState,
  Macro,
  MessageChannel,
  ShiftHandoff,
  StockTier,
  Workspace,
} from "@/lib/types";

const STORAGE_KEY = "shiftdesk_state_v1";

type MobilePane = "queue" | "thread" | "context";

export function ShiftDeskApp() {
  const { theme, toggleTheme } = useShiftDeskTheme();
  const [state, setState] = useState<DeskState>(() => createInitialDeskState());
  const [hydrated, setHydrated] = useState(false);
  const [activeView, setActiveView] = useState<DeskView>("inbox");
  const [selectedId, setSelectedId] = useState<string>("conv-1");
  const [filter, setFilter] = useState<QueueFilter>("open");
  const [searchQuery, setSearchQuery] = useState("");
  const [composerMode, setComposerMode] = useState<"reply" | "note">("reply");
  const [mobilePane, setMobilePane] = useState<MobilePane>("thread");
  const [commandOpen, setCommandOpen] = useState(false);

  const [simRunning, setSimRunning] = useState(false);
  const [simCursor, setSimCursor] = useState(0);
  const [notice, setNotice] = useState<string | null>(null);

  const [aiDraft, setAiDraft] = useState<AiDraftResult | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [nowMs, setNowMs] = useState<number>(DEMO_ANCHOR_MS);

  const composerRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    const liveNow = Date.now();
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as DeskState;
        if (parsed?.workspace && Array.isArray(parsed.conversations)) {
          setState(parsed);
          if (parsed.conversations[0]) {
            setSelectedId(parsed.conversations[0].id);
          }
        } else {
          setState(createInitialDeskState(liveNow));
        }
      } else {
        setState(createInitialDeskState(liveNow));
      }
    } catch {
      setState(createInitialDeskState(liveNow));
    }

    const params = new URLSearchParams(window.location.search);
    if (params.get("sim") === "1") {
      setSimRunning(true);
      setNotice("Rush-Hour Simulator started. Live traffic incoming.");
    }

    setNowMs(liveNow);
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state, hydrated]);

  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (!notice) return;
    const id = window.setTimeout(() => setNotice(null), 4200);
    return () => window.clearTimeout(id);
  }, [notice]);

  const filteredConversations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return [...state.conversations]
      .filter((conv) => {
        if (filter === "open" && conv.status === "resolved") return false;
        if (
          filter === "urgent" &&
          (conv.status === "resolved" ||
            (conv.priority !== "urgent" && conv.priority !== "high"))
        ) {
          return false;
        }
        if (filter === "resolved" && conv.status !== "resolved") return false;

        if (!q) return true;
        const customer = state.customers.find((c) => c.id === conv.customerId);
        const order = state.orders.find((o) => o.id === conv.linkedOrderId);
        const hasMsgMatch = state.messages.some(
          (m) =>
            m.conversationId === conv.id && m.body.toLowerCase().includes(q)
        );
        return (
          conv.subject.toLowerCase().includes(q) ||
          customer?.displayName.toLowerCase().includes(q) ||
          order?.orderNumber.toLowerCase().includes(q) ||
          hasMsgMatch
        );
      })
      .sort(
        (a, b) =>
          new Date(b.lastMessageAt).getTime() -
          new Date(a.lastMessageAt).getTime()
      );
  }, [
    state.conversations,
    state.customers,
    state.orders,
    state.messages,
    filter,
    searchQuery,
  ]);

  const activeConversation = useMemo(
    () =>
      state.conversations.find((c) => c.id === selectedId) ||
      filteredConversations[0],
    [state.conversations, selectedId, filteredConversations]
  );

  const activeCustomer = useMemo(
    () =>
      state.customers.find((c) => c.id === activeConversation?.customerId),
    [state.customers, activeConversation]
  );

  const activeOrder = useMemo(
    () => state.orders.find((o) => o.id === activeConversation?.linkedOrderId),
    [state.orders, activeConversation]
  );

  const activeMessages = useMemo(
    () =>
      state.messages
        .filter((m) => m.conversationId === activeConversation?.id)
        .sort(
          (a, b) =>
            new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
        ),
    [state.messages, activeConversation]
  );

  const customerConversations = useMemo(
    () =>
      state.conversations.filter((c) => c.customerId === activeCustomer?.id),
    [state.conversations, activeCustomer]
  );

  const openCount = state.conversations.filter(
    (c) => c.status !== "resolved"
  ).length;
  const urgentCount = state.conversations.filter(
    (c) => c.status !== "resolved" && c.priority === "urgent"
  ).length;

  const handleSelectConversation = useCallback((id: string) => {
    setSelectedId(id);
    setAiDraft(null);
    setMobilePane("thread");
    setState((prev) => ({
      ...prev,
      conversations: prev.conversations.map((c) =>
        c.id === id ? { ...c, unread: false } : c
      ),
    }));
  }, []);

  const handleTriggerSimEvent = useCallback(() => {
    const pool = buildRushHourEventPool();
    const item = pool[simCursor % pool.length];
    setSimCursor((n) => n + 1);

    setState((prev) => {
      let nextState = prev;
      if (item.newOrder) {
        const hasCustomer = prev.customers.some(
          (c) => c.id === item.newOrder?.customerId
        );
        const customers = hasCustomer
          ? prev.customers
          : [
              ...prev.customers,
              {
                id: item.newOrder.customerId,
                displayName: item.event.senderName,
                primaryEmail: item.event.email,
                externalHandle: item.event.externalHandle,
                lifetimeValueCents: item.newOrder.totalCents,
                orderCount: 1,
                riskFlag: "none" as const,
                notes: "Created live from Shopify webhook simulator.",
              },
            ];
        nextState = {
          ...prev,
          customers,
          orders: [item.newOrder, ...prev.orders],
        };
      }

      const result = ingestInboundEvent(nextState, item.event);
      setNotice(
        result.stitchedIntoExisting
          ? `Stitched inbound event: ${item.label}`
          : `New inbound ticket: ${item.label}`
      );
      return result.state;
    });
  }, [simCursor]);

  useEffect(() => {
    if (!simRunning) return;
    const id = window.setInterval(() => {
      handleTriggerSimEvent();
    }, 6500);
    return () => window.clearInterval(id);
  }, [simRunning, handleTriggerSimEvent]);

  const handleRequestAiDraft = useCallback(async () => {
    if (!activeConversation || !activeCustomer) return;
    setAiLoading(true);
    try {
      const res = await fetch("/api/ai/draft", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          workspace: state.workspace,
          conversation: activeConversation,
          customer: activeCustomer,
          order: activeOrder,
          messages: activeMessages,
        }),
      });
      if (res.ok) {
        const result = (await res.json()) as AiDraftResult;
        setAiDraft(result);
      }
    } finally {
      setAiLoading(false);
    }
  }, [
    activeConversation,
    activeCustomer,
    activeOrder,
    activeMessages,
    state.workspace,
  ]);

  const handleToggleResolve = useCallback(() => {
    if (!activeConversation) return;
    const nextStatus =
      activeConversation.status === "resolved" ? "open" : "resolved";
    setState((prev) => ({
      ...prev,
      conversations: prev.conversations.map((c) =>
        c.id === activeConversation.id ? { ...c, status: nextStatus } : c
      ),
    }));
    setNotice(
      nextStatus === "resolved"
        ? `Resolved: ${activeConversation.subject}`
        : `Reopened: ${activeConversation.subject}`
    );
  }, [activeConversation]);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCommandOpen((prev) => !prev);
        return;
      }

      const target = e.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable);

      if (e.shiftKey && e.key.toLowerCase() === "a" && activeView === "inbox") {
        e.preventDefault();
        handleRequestAiDraft();
        return;
      }

      if (isTyping || commandOpen || activeView !== "inbox") return;

      if (e.key.toLowerCase() === "j" || e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (filteredConversations.length === 0) return;
        const idx = filteredConversations.findIndex(
          (c) => c.id === activeConversation?.id
        );
        const delta = e.key.toLowerCase() === "j" ? 1 : -1;
        const nextIdx =
          (idx + delta + filteredConversations.length) %
          filteredConversations.length;
        handleSelectConversation(filteredConversations[nextIdx].id);
      } else if (e.key.toLowerCase() === "r") {
        e.preventDefault();
        setComposerMode("reply");
        composerRef.current?.focus();
      } else if (e.key.toLowerCase() === "n") {
        e.preventDefault();
        setComposerMode("note");
        composerRef.current?.focus();
      } else if (e.key.toLowerCase() === "e") {
        e.preventDefault();
        handleToggleResolve();
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    activeView,
    commandOpen,
    filteredConversations,
    activeConversation,
    handleSelectConversation,
    handleRequestAiDraft,
    handleToggleResolve,
  ]);

  function handleSendMessage(payload: {
    body: string;
    channel: MessageChannel;
    direction: "outbound" | "internal";
    aiAssisted?: boolean;
    macroUsedId?: string;
  }) {
    if (!activeConversation) return;
    const nowIso = new Date().toISOString();

    setState((prev) => ({
      ...prev,
      messages: [
        ...prev.messages,
        {
          id: `msg-${Date.now()}`,
          conversationId: activeConversation.id,
          channel: payload.channel,
          direction: payload.direction,
          senderName: "John Kent",
          channelMeta:
            payload.channel === "discord"
              ? "Discord Bridge"
              : payload.channel === "email"
              ? "Outbound Email"
              : payload.channel === "shopify_chat"
              ? "Shopify Inbox"
              : undefined,
          body: payload.body,
          aiAssisted: payload.aiAssisted,
          createdAt: nowIso,
        },
      ],
      conversations: prev.conversations.map((c) => {
        if (c.id !== activeConversation.id) return c;
        const channelsUsed =
          payload.channel !== "internal_note" &&
          !c.channelsUsed.includes(payload.channel)
            ? [...c.channelsUsed, payload.channel]
            : c.channelsUsed;
        return {
          ...c,
          channelsUsed,
          lastMessageAt: nowIso,
          firstRespondedAt:
            payload.direction === "outbound"
              ? c.firstRespondedAt || nowIso
              : c.firstRespondedAt,
          unread: false,
        };
      }),
      macros: payload.macroUsedId
        ? prev.macros.map((m) =>
            m.id === payload.macroUsedId
              ? { ...m, usageCount: m.usageCount + 1 }
              : m
          )
        : prev.macros,
    }));
  }

  function handleUpdateOrderState(
    orderId: string,
    fulfillmentState: FulfillmentState
  ) {
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) =>
        o.id === orderId
          ? { ...o, fulfillmentState, updatedAt: new Date().toISOString() }
          : o
      ),
    }));
    setNotice(`Order fulfillment updated to ${fulfillmentState}`);
  }

  function handleUpdateStockTier(orderId: string, stockTier: StockTier) {
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((o) =>
        o.id === orderId
          ? { ...o, stockTier, updatedAt: new Date().toISOString() }
          : o
      ),
    }));
  }

  function handleUpdateCustomerHandle(customerId: string, handle: string) {
    setState((prev) => ({
      ...prev,
      customers: prev.customers.map((c) =>
        c.id === customerId ? { ...c, externalHandle: handle } : c
      ),
    }));
    setNotice(`Updated verified handle to ${handle}`);
  }

  function handleUpdateCustomerNotes(customerId: string, notes: string) {
    setState((prev) => ({
      ...prev,
      customers: prev.customers.map((c) =>
        c.id === customerId ? { ...c, notes } : c
      ),
    }));
    setNotice("Saved operator note on customer profile");
  }

  function handleEscalateOwner() {
    if (!activeConversation) return;
    const nowIso = new Date().toISOString();
    setState((prev) => ({
      ...prev,
      conversations: prev.conversations.map((c) =>
        c.id === activeConversation.id
          ? { ...c, priority: "urgent", lastMessageAt: nowIso }
          : c
      ),
      messages: [
        ...prev.messages,
        {
          id: `msg-esc-${Date.now()}`,
          conversationId: activeConversation.id,
          channel: "internal_note",
          direction: "internal",
          senderName: "John Kent",
          body: "Escalated to store owner for priority fulfillment and dispute review.",
          createdAt: nowIso,
        },
      ],
    }));
    setNotice("Escalated ticket to store owner and marked Urgent");
  }

  function handleChangePriority(priority: Conversation["priority"]) {
    if (!activeConversation) return;
    setState((prev) => ({
      ...prev,
      conversations: prev.conversations.map((c) =>
        c.id === activeConversation.id ? { ...c, priority } : c
      ),
    }));
  }

  function handleAddHandoff(handoff: ShiftHandoff) {
    setState((prev) => ({
      ...prev,
      handoffs: [handoff, ...prev.handoffs],
    }));
    setNotice(`Created shift handoff: ${handoff.shiftLabel}`);
  }

  function handleUpdateWorkspace(patch: Partial<Workspace>) {
    setState((prev) => ({
      ...prev,
      workspace: { ...prev.workspace, ...patch },
    }));
  }

  function handleAddMacro(macro: Omit<Macro, "id" | "usageCount">) {
    setState((prev) => ({
      ...prev,
      macros: [
        ...prev.macros,
        { ...macro, id: `macro-${Date.now()}`, usageCount: 0 },
      ],
    }));
    setNotice(`Added macro ${macro.shortcut}`);
  }

  function handleDeleteMacro(id: string) {
    setState((prev) => ({
      ...prev,
      macros: prev.macros.filter((m) => m.id !== id),
    }));
  }

  function handleResetDemo() {
    const liveNow = Date.now();
    const fresh = createInitialDeskState(liveNow);
    setState(fresh);
    setNowMs(liveNow);
    setSelectedId(fresh.conversations[0].id);
    setAiDraft(null);
    setSimRunning(false);
    setSimCursor(0);
    window.localStorage.removeItem(STORAGE_KEY);
    setNotice("Reset workspace to clean Rush-Hour demo snapshot");
  }

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-[var(--bg-canvas)] text-[var(--ink-primary)]">
      <TopBar
        workspaceName={state.workspace.name}
        activeView={activeView}
        onChangeView={setActiveView}
        openCount={openCount}
        urgentCount={urgentCount}
        simRunning={simRunning}
        onToggleSim={() => setSimRunning((v) => !v)}
        onTriggerOneEvent={handleTriggerSimEvent}
        onOpenCommandPalette={() => setCommandOpen(true)}
        onResetDemo={handleResetDemo}
        theme={theme}
        onToggleTheme={toggleTheme}
      />

      {activeView === "inbox" && (
        <>
          {/* Mobile Pane Switcher */}
          <div className="flex shrink-0 items-center justify-between gap-2 border-b border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2 lg:hidden">
            <div className="grid flex-1 grid-cols-3 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface-2)] p-0.5">
              {(
                [
                  {
                    id: "queue",
                    label: `Queue (${filteredConversations.length})`,
                  },
                  { id: "thread", label: "Thread" },
                  { id: "context", label: "Order" },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setMobilePane(tab.id)}
                  className={`rounded-md py-1.5 text-[13px] font-semibold transition-colors ${
                    mobilePane === tab.id
                      ? "bg-[var(--bg-surface)] text-[var(--ink-primary)] shadow-xs"
                      : "text-[var(--ink-secondary)]"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={handleTriggerSimEvent}
              className="btn-chunky-primary h-9 shrink-0 rounded-lg px-3 text-[13px] font-bold"
            >
              +1 sim
            </button>
          </div>

          <div className="grid min-h-0 flex-1 grid-cols-1 lg:grid-cols-[316px_minmax(0,1fr)_320px]">
            <div
              className={`min-h-0 ${
                mobilePane === "queue" ? "block" : "hidden lg:block"
              }`}
            >
              <QueuePane
                conversations={filteredConversations}
                allConversations={state.conversations}
                customers={state.customers}
                orders={state.orders}
                messages={state.messages}
                selectedId={activeConversation?.id || ""}
                filter={filter}
                searchQuery={searchQuery}
                nowMs={nowMs}
                onSelect={handleSelectConversation}
                onChangeFilter={setFilter}
                onChangeSearch={setSearchQuery}
              />
            </div>

            <div
              className={`min-h-0 ${
                mobilePane === "thread" ? "block" : "hidden lg:block"
              }`}
            >
              <ThreadPane
                conversation={activeConversation}
                customer={activeCustomer}
                order={activeOrder}
                messages={activeMessages}
                macros={state.macros}
                nowMs={nowMs}
                composerRef={composerRef}
                composerMode={composerMode}
                onChangeComposerMode={setComposerMode}
                aiDraft={aiDraft}
                aiLoading={aiLoading}
                onRequestAiDraft={handleRequestAiDraft}
                onClearAiDraft={() => setAiDraft(null)}
                onSendMessage={handleSendMessage}
                onToggleResolve={handleToggleResolve}
                onChangePriority={handleChangePriority}
              />
            </div>

            <div
              className={`min-h-0 ${
                mobilePane === "context" ? "block" : "hidden lg:block"
              }`}
            >
              <ContextPane
                customer={activeCustomer}
                order={activeOrder}
                customerConversations={customerConversations}
                activeConversationId={activeConversation?.id}
                onUpdateOrderState={handleUpdateOrderState}
                onUpdateStockTier={handleUpdateStockTier}
                onUpdateCustomerHandle={handleUpdateCustomerHandle}
                onUpdateCustomerNotes={handleUpdateCustomerNotes}
                onEscalateOwner={handleEscalateOwner}
                onSelectConversation={handleSelectConversation}
              />
            </div>
          </div>
        </>
      )}

      {activeView === "handoffs" && (
        <HandoffsView state={state} onAddHandoff={handleAddHandoff} />
      )}

      {activeView === "settings" && (
        <SettingsView
          state={state}
          onUpdateWorkspace={handleUpdateWorkspace}
          onAddMacro={handleAddMacro}
          onDeleteMacro={handleDeleteMacro}
        />
      )}

      <CommandPalette
        open={commandOpen}
        conversations={state.conversations}
        customers={state.customers}
        orders={state.orders}
        onClose={() => setCommandOpen(false)}
        onSelectConversation={handleSelectConversation}
        onChangeView={setActiveView}
        onTriggerSimEvent={handleTriggerSimEvent}
        onRequestAiDraft={handleRequestAiDraft}
      />

      {notice && (
        <div
          role="status"
          className="enter-up card-chunky-sm fixed bottom-3 left-3 right-3 z-40 flex items-center justify-between gap-3 rounded-xl px-4 py-2 text-[13px] font-semibold text-[var(--ink-primary)] sm:right-auto sm:max-w-md"
        >
          <span
            className="h-2.5 w-2.5 shrink-0 rounded-full bg-[var(--accent)]"
            aria-hidden="true"
          />
          <span className="truncate">{notice}</span>
          <button
            type="button"
            onClick={() => setNotice(null)}
            className="shrink-0 text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
          >
            Dismiss
          </button>
        </div>
      )}
    </div>
  );
}
