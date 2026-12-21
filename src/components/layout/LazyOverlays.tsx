"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { useStore } from "@/components/providers/StoreProvider";

// Heavy, rarely-needed UI is split out of the main bundle. Each piece mounts the first time
// it is opened (and stays mounted so its enter animation and state work as before).
// After the page is idle we also warm the chunks, so the first click opens instantly.
const loaders = {
  cart: () => import("./CartDrawer").then((m) => m.CartDrawer),
  search: () => import("./SearchOverlay").then((m) => m.SearchOverlay),
  quick: () => import("../ui/QuickViewModal").then((m) => m.QuickViewModal),
  assistant: () => import("../ai/WatchAssistantDrawer").then((m) => m.WatchAssistantDrawer),
  motion: () => import("../motion/MotionProvider").then((m) => m.MotionProvider),
};

const CartDrawer = dynamic(loaders.cart, { ssr: false });
const SearchOverlay = dynamic(loaders.search, { ssr: false });
const QuickViewModal = dynamic(loaders.quick, { ssr: false });
const WatchAssistantDrawer = dynamic(loaders.assistant, { ssr: false });
const MotionProvider = dynamic(loaders.motion, { ssr: false });

function useEverTrue(value: boolean) {
  const [ever, setEver] = useState(value);
  // Derived state: flip once, during render, the first time it becomes true.
  if (value && !ever) setEver(true);
  return ever || value;
}

export function LazyOverlays() {
  const { cartDrawerOpen, searchOpen, quickViewProduct, assistantOpen } = useStore();
  const cart = useEverTrue(cartDrawerOpen);
  const search = useEverTrue(searchOpen);
  const quick = useEverTrue(Boolean(quickViewProduct));
  const assistant = useEverTrue(assistantOpen);
  const [motionReady, setMotionReady] = useState(false);

  useEffect(() => {
    const idle: (cb: () => void) => void =
      typeof window.requestIdleCallback === "function"
        ? (cb) => window.requestIdleCallback(cb, { timeout: 3000 })
        : (cb) => window.setTimeout(cb, 1500);
    idle(() => {
      // scroll animations start once the page is interactive, and never download for reduced-motion visitors
      if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) setMotionReady(true);
      // warm the overlay chunks without rendering them
      void loaders.cart();
      void loaders.search();
      void loaders.quick();
      void loaders.assistant();
    });
  }, []);

  return (
    <>
      {motionReady && <MotionProvider />}
      {cart && <CartDrawer />}
      {search && <SearchOverlay />}
      {quick && <QuickViewModal />}
      {assistant && <WatchAssistantDrawer />}
    </>
  );
}
