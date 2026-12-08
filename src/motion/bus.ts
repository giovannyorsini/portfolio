import type { Lang } from "@/i18n/locales";
import type { Theme } from "@/theme/boot";

export type Frame = { y: number; vh: number; max: number };

export type BusEvents = {
  frame: Frame;
  layout: undefined;
  lang: Lang;
  theme: Theme;
  motion: boolean;
  swapped: Element;
  ready: undefined;
  played: undefined;
};

type Handler<K extends keyof BusEvents> = (payload: BusEvents[K]) => void;

const handlers = new Map<keyof BusEvents, Set<Handler<never>>>();

export function on<K extends keyof BusEvents>(event: K, fn: Handler<K>): () => void {
  const set = handlers.get(event) ?? new Set();
  set.add(fn as Handler<never>);
  handlers.set(event, set);
  return () => set.delete(fn as Handler<never>);
}

export function emit<K extends keyof BusEvents>(
  event: K,
  ...[payload]: BusEvents[K] extends undefined ? [] : [BusEvents[K]]
): void {
  handlers.get(event)?.forEach((fn) => {
    try {
      (fn as Handler<K>)(payload as BusEvents[K]);
    } catch (err) {
      console.error(err);
    }
  });
}
