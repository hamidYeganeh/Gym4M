"use client";
import {
  useState,
  createContext,
  useContext,
  useSyncExternalStore,
} from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  ReducedMotionConfig,
  transition,
  spring,
  scale,
  useShouldReduceMotion,
  useTempoTransition,
} from "@animate-ui/react/utils/motion";
import { Press } from "@/components/press";
import { BottomNavigation } from "@/components/bottom-navigation";
import { PageTransition } from "@/components/page-transition";
import Form from "next/form";
import { usePathname, useSearchParams } from "next/navigation";
import { FiHeart, FiSearch, FiArrowLeft, FiSliders, FiX } from "react-icons/fi";
import { Account } from "./account";
import { list } from "./utils";

const key = "gym4me.saved";
function read() {
  try {
    return localStorage.getItem(key) || "[]";
  } catch {
    return "[]";
  }
}
function subscribe(fn: () => void) {
  window.addEventListener("storage", fn);
  return () => window.removeEventListener("storage", fn);
}
const Context = createContext({
  saved: [] as string[],
  open: (() => {}) as (view: string) => void,
  view: "",
});
export const useShell = () => useContext(Context);
export function DiscoveryShell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const favorites = useSearchParams().has("saved");
  const bookings = useSearchParams().has("bookings");
  const [view, open] = useState(bookings ? "رزروهای من" : "");
  const raw = useSyncExternalStore(subscribe, read, () => "[]");
  let saved: string[] = [];
  try {
    const data = JSON.parse(raw);
    if (Array.isArray(data))
      saved = data.filter((id) => typeof id === "string");
  } catch {}
  return (
    <Context.Provider value={{ saved, open, view }}>
      <main>
        <ReducedMotionConfig>
          <PageTransition pageKey={favorites ? list + "?saved=1" : path}>
            {children}
          </PageTransition>
          {!path.startsWith(list + "/") && (
            <BottomNavigation
              current={view || (favorites ? list + "?saved=1" : path)}
              open={open}
            />
          )}
          <AnimatePresence>
            {view && (
              <Sheet title={view} close={() => open("")}>
                {view === "خطا" ? (
                  "ذخیره در مرورگر ممکن نیست."
                ) : (
                  <Account view={view} />
                )}
              </Sheet>
            )}
          </AnimatePresence>
        </ReducedMotionConfig>
      </main>
    </Context.Provider>
  );
}
export function Sheet({
  title,
  close,
  children,
}: {
  title: string;
  close: () => void;
  children: React.ReactNode;
}) {
  const reduced = useShouldReduceMotion(),
    enter = useTempoTransition(spring.dialog),
    leave = useTempoTransition(transition.dismiss),
    fade = useTempoTransition(transition.dialogFade);
  const closed = { scale: reduced ? 1 : scale.dialog, opacity: 0 };
  return (
    <motion.dialog
      initial={closed}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ scale: enter, opacity: fade }}
      exit={{ ...closed, transition: leave }}
      ref={(node) => {
        if (node && !node.open) node.showModal();
      }}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      aria-label={title}
    >
      <header>
        <h2>{title}</h2>
        <button aria-label="بستن" onClick={close}>
          <FiX />
        </button>
      </header>
      {children}
    </motion.dialog>
  );
}
export function Heart({ id }: { id: string }) {
  const { saved, open } = useShell(),
    has = saved.includes(id);
  function toggle() {
    try {
      localStorage.setItem(
        key,
        JSON.stringify(has ? saved.filter((x) => x !== id) : [id, ...saved]),
      );
      window.dispatchEvent(new Event("storage"));
    } catch {
      open("خطا");
    }
  }
  return (
    <Press
      className="bubble"
      aria-label="ذخیره باشگاه"
      aria-pressed={has}
      onClick={toggle}
    >
      <FiHeart fill={has ? "var(--accent)" : "none"} />
    </Press>
  );
}
export function Search({
  value = "",
  filter,
}: {
  value?: string;
  filter?: () => void;
}) {
  return (
    <Form className="search" action={list}>
      <button aria-label="جستجو">
        <FiSearch />
      </button>
      <input
        name="search"
        maxLength={80}
        defaultValue={value}
        placeholder="جستجوی نام باشگاه…"
        aria-label="نام باشگاه"
      />
      {filter ? (
        <button type="button" aria-label="فیلتر" onClick={filter}>
          <FiSliders />
        </button>
      ) : (
        <button className="green" aria-label="مشاهده باشگاه‌ها">
          <FiArrowLeft />
        </button>
      )}
    </Form>
  );
}
export function Failure({ retry }: { retry: () => void }) {
  return (
    <div className="notice" role="alert">
      دریافت اطلاعات ممکن نشد. <button onClick={retry}>تلاش دوباره</button>
    </div>
  );
}
